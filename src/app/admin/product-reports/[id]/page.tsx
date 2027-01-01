"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Select, Textarea } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { BackLink } from "@/features/admin/BackLink";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DetailRow } from "@/features/admin/DetailRow";
import { useFormat } from "@/features/admin/format";
import { REPORT_REASONS } from "@/features/admin/labels";
import type { AdminReportDetail } from "@/features/admin/moderationTypes";
import { usePageTitle } from "@/features/admin/pageTitle";
import { useSave } from "@/features/admin/useSave";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const CARD = "flex flex-col gap-3 rounded-card border border-border bg-white p-4 text-sm";

export default function AdminProductReportPage() {
  return (
    <Suspense>
      <Report />
    </Suspense>
  );
}

function Report() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { day } = useFormat();
  const { data: report, error, reload } = useApi<AdminReportDetail>(`/admin/product-reports/${id}`);
  const title = t("Report", "অভিযোগ");
  usePageTitle(report?.product ? `${title} · ${report.product.name}` : title);
  const reason = REPORT_REASONS[report?.reason ?? ""] ?? REPORT_REASONS.OTHER;
  const isOpen = report?.status === "PENDING" || report?.status === "UNDER_REVIEW";

  return (
    <section className="flex w-full flex-col gap-4 md:mx-auto md:max-w-[600px] md:rounded-panel md:border md:border-border md:bg-white md:p-7">
      <BackLink href="/admin/product-reports" />
      {error && <ErrorState message={error} onRetry={reload} />}
      {!report && !error && (
        <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
          <Skeleton className="h-64" />
        </SkeletonGroup>
      )}
      {report && (
        <div className="grid items-start gap-4 md:grid-cols-2">
          <div className={CARD}>
            <h2 className="font-bold">{title}</h2>
            <dl className="flex flex-col gap-2">
              <DetailRow label={t("Reason", "কারণ")}>{t(reason.en, reason.bn)}</DetailRow>
              <DetailRow label={t("Reporter", "অভিযোগকারী")}>{report.reporter.fullName ?? "—"}</DetailRow>
              <DetailRow label={t("Date", "তারিখ")}>{day(report.createdAt)}</DetailRow>
            </dl>
            {report.description && <p className="text-muted [overflow-wrap:anywhere]">&quot;{report.description}&quot;</p>}
          </div>
          {isOpen ? <DecisionForm key={report.status} report={report} onDone={reload} /> : <Decision report={report} />}
        </div>
      )}
    </section>
  );
}

/** What was decided, for a report that is closed. */
function Decision({ report }: Readonly<{ report: AdminReportDetail }>) {
  const { t } = useLanguage();
  return (
    <div className={CARD}>
      <dl className="flex flex-col gap-2">
        <DetailRow label={t("Status", "অবস্থা")}><CodeBadge status={report.status} /></DetailRow>
        <DetailRow label={t("Action", "করণীয়")}>
          {report.actionTaken === "PRODUCT_BLOCKED" ? t("Product blocked", "পণ্য ব্লক করা হয়েছে") : t("No action", "কোনো পদক্ষেপ নয়")}
        </DetailRow>
        <DetailRow label={t("Admin note", "অ্যাডমিন নোট")}>{report.adminNote || "—"}</DetailRow>
      </dl>
    </div>
  );
}

function DecisionForm({ report, onDone }: Readonly<{ report: AdminReportDetail; onDone: () => void }>) {
  const { t } = useLanguage();
  const { busy, error, save } = useSave();
  const wantsBlock = useSearchParams().get("decision") === "block"; // from the buttons in the list
  const [status, setStatus] = useState("RESOLVED");
  const [action, setAction] = useState(wantsBlock ? "BLOCK_PRODUCT" : "NONE");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const adminNote = note.trim();
    if (!adminNote) return setNoteError(t("Write a note.", "নোট লিখুন।"));
    setNoteError("");
    const change = () => api.patch(`/admin/product-reports/${report.id}/status`, { status, action, adminNote });
    if (await save(change, t("Report updated", "অভিযোগ হালনাগাদ হয়েছে"))) onDone();
  }

  return (
    <form onSubmit={submit} noValidate className={CARD}>
      <Select
        label={t("Status", "অবস্থা")}
        value={status}
        onChange={(event) => {
          setStatus(event.target.value);
          if (event.target.value !== "RESOLVED") setAction("NONE");
        }}
      >
        {report.status === "PENDING" && <option value="UNDER_REVIEW">{t("Under review", "পর্যালোচনাধীন")}</option>}
        <option value="RESOLVED">{t("Resolved", "নিষ্পন্ন")}</option>
        <option value="REJECTED">{t("Rejected", "প্রত্যাখ্যাত")}</option>
      </Select>
      <Select label={t("Action", "করণীয়")} value={action} onChange={(event) => setAction(event.target.value)}>
        <option value="NONE">{t("No action", "কোনো পদক্ষেপ নয়")}</option>
        {/* The backend blocks a product only when the report is resolved. */}
        {status === "RESOLVED" && <option value="BLOCK_PRODUCT">{t("Block product", "পণ্য ব্লক করুন")}</option>}
      </Select>
      <Textarea
        label={t("Admin note (required)", "অ্যাডমিন নোট (আবশ্যক)")}
        placeholder={t("What did you decide?", "কী সিদ্ধান্ত নিলেন?")}
        maxLength={1000}
        value={note}
        error={noteError}
        onChange={(event) => setNote(event.target.value)}
      />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" className="w-[180px] self-center" loading={busy}>{t("Save", "সংরক্ষণ")}</Button>
    </form>
  );
}
