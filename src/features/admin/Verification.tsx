"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LuSearchX } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Textarea } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import type { VerificationStatus } from "@/features/admin/accountTypes";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { useSave } from "@/features/admin/useSave";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface VerificationProps {
  kind: "farmers" | "transporters";
  subject: { id: string; verificationStatus: VerificationStatus };
  onDone: () => void;
}

const decide = ({ kind, subject }: VerificationProps, status: "VERIFIED" | "REJECTED", reason?: string) =>
  api.patch(`/admin/${kind}/${subject.id}/verification`, { status, reason: reason || undefined });

/** Approve and Reject in a list row. */
export function VerificationActions(props: Readonly<VerificationProps>) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  if (props.subject.verificationStatus !== "PENDING") return "—";

  async function approve() {
    setBusy(true);
    try {
      await decide(props, "VERIFIED");
      showToast({ title: t("Approved", "অনুমোদন হয়েছে") });
      props.onDone();
    } catch (reason) {
      showToast({ kind: "error", title: (reason as ApiError).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex gap-1.5">
      <Button size="small" loading={busy} onClick={approve}>{t("Approve", "অনুমোদন")}</Button>
      <Button size="small" variant="secondary" disabled={busy} onClick={() => setRejecting(true)}>{t("Reject", "প্রত্যাখ্যান")}</Button>
      {rejecting && (
        <ReasonDialog
          done={t("Rejected", "প্রত্যাখ্যাত")}
          change={(reason) => decide(props, "REJECTED", reason)}
          onDone={props.onDone}
          onClose={() => setRejecting(false)}
        />
      )}
    </div>
  );
}

/** The note with Approve and Reject on a detail page. */
function DecisionForm({ noteLabel, notePlaceholder, ...props }: Readonly<VerificationProps & { noteLabel: string; notePlaceholder: string }>) {
  const { t } = useLanguage();
  const { busy, error, setError, save } = useSave();
  const [note, setNote] = useState("");
  const status = props.subject.verificationStatus;

  async function submit(next: "VERIFIED" | "REJECTED", done: string) {
    const reason = note.trim();
    if (next === "REJECTED" && !reason) return setError(t("Write a reason.", "কারণ লিখুন।"));
    if (await save(() => decide(props, next, reason), done)) {
      setNote("");
      props.onDone();
    }
  }

  return (
    <>
      <Textarea
        label={noteLabel}
        placeholder={notePlaceholder}
        maxLength={500}
        value={note}
        error={error}
        onChange={(event) => setNote(event.target.value)}
      />
      <div className="flex gap-2">
        {status !== "VERIFIED" && (
          <Button size="small" disabled={busy} onClick={() => submit("VERIFIED", t("Approved", "অনুমোদন হয়েছে"))}>
            {t("Approve", "অনুমোদন")}
          </Button>
        )}
        {status !== "REJECTED" && (
          <Button size="small" variant="danger" disabled={busy} onClick={() => submit("REJECTED", t("Rejected", "প্রত্যাখ্যাত"))}>
            {t("Reject", "প্রত্যাখ্যান")}
          </Button>
        )}
      </div>
    </>
  );
}

interface VerificationDetailProps {
  kind: VerificationProps["kind"];
  result: { record?: VerificationProps["subject"]; loading: boolean; error: string; reload: () => void };
  backHref: string;
  backLabel: string;
  name?: string;
  rows: [label: string, value: ReactNode][];
  noteLabel: string;
  notePlaceholder: string;
}

/** The detail card shared by farmers and transporters. */
export function VerificationDetail({ kind, result, backHref, backLabel, name, rows, ...note }: Readonly<VerificationDetailProps>) {
  const { t } = useLanguage();
  const { record, loading, error, reload } = result;

  return (
    <>
      <div>
        <Link href={backHref} className={buttonClass({ variant: "ghost", size: "small" })}>← {backLabel}</Link>
      </div>
      {error && <ErrorState message={error} onRetry={reload} />}
      {loading && (
        <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
          <Skeleton className="h-80" />
        </SkeletonGroup>
      )}
      {!loading && !error && !record && (
        <EmptyState
          size="small"
          icon={<LuSearchX aria-hidden />}
          title={t("Not found", "পাওয়া যায়নি")}
          message={t("This profile does not exist.", "এই প্রোফাইলটি নেই।")}
        />
      )}
      {record && (
        <section className="flex flex-col gap-3 rounded-card border border-border bg-white p-6">
          <div className="flex items-center gap-2">
            <h2 className="min-w-0 flex-1 text-2xl font-bold [overflow-wrap:anywhere] md:text-[28px]">{name}</h2>
            <CodeBadge status={record.verificationStatus} />
          </div>
          <dl className="flex flex-col gap-3 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="flex-1 text-muted">{label}</dt>
                <dd className="max-w-[65%] text-right font-medium [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
          <DecisionForm kind={kind} subject={record} onDone={reload} {...note} />
        </section>
      )}
    </>
  );
}
