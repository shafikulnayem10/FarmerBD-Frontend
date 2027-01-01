"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { buttonClass } from "@/components/Button";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { REPORT_REASONS } from "@/features/admin/labels";
import type { AdminReport, AdminReportDetail } from "@/features/admin/moderationTypes";
import { PillTabs } from "@/features/admin/PillTabs";
import { useAdminList } from "@/features/admin/useAdminList";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const PATH = "/admin/product-reports";
const TABS = [
  { key: "PENDING", href: `${PATH}?status=PENDING`, en: "Pending", bn: "অপেক্ষমাণ" },
  { key: "UNDER_REVIEW", href: `${PATH}?status=UNDER_REVIEW`, en: "Under review", bn: "পর্যালোচনাধীন" },
  { key: "RESOLVED", href: `${PATH}?status=RESOLVED`, en: "Resolved", bn: "নিষ্পন্ন" },
  { key: "REJECTED", href: `${PATH}?status=REJECTED`, en: "Rejected", bn: "প্রত্যাখ্যাত" },
  { key: "", href: PATH, en: "All", bn: "সব" },
];

export default function AdminProductReportsPage() {
  return (
    <Suspense>
      <ProductReports />
    </Suspense>
  );
}

function ProductReports() {
  const { t } = useLanguage();
  const wanted = useSearchParams().get("status") ?? "";
  const status = TABS.some((tab) => tab.key === wanted) ? wanted : "";
  // Every row asks for its reporter, so short pages keep the admin below the backend's request limit.
  const list = useAdminList<AdminReport>(PATH, { status }, 10);

  return (
    <>
      <PillTabs tabs={TABS} current={status} />
      <DataTable
        list={list}
        emptyTitle={t("No reports here", "এখানে কোনো অভিযোগ নেই")}
        columns={[
          {
            label: t("Product", "পণ্য"),
            width: "w-[20%]",
            keepWords: true,
            cell: (report) => (
              <Link href={`${PATH}/${report.id}`} className="hover:text-primary hover:underline">{report.product?.name ?? "—"}</Link>
            ),
          },
          {
            label: t("Reason", "কারণ"),
            width: "w-[20%]",
            keepWords: true,
            cell: (report) => {
              const reason = REPORT_REASONS[report.reason] ?? REPORT_REASONS.OTHER;
              return t(reason.en, reason.bn);
            },
          },
          { label: t("Reporter", "অভিযোগকারী"), width: "w-[20%]", keepWords: true, cell: (report) => <Reporter id={report.id} /> },
          { label: t("Status", "অবস্থা"), width: "w-[14%]", cell: (report) => <CodeBadge status={report.status} /> },
          {
            label: t("Action", "করণীয়"),
            width: "w-[26%]",
            cell: (report) =>
              report.status === "PENDING" || report.status === "UNDER_REVIEW" ? (
                <div className="flex flex-wrap gap-1.5">
                  <Link href={`${PATH}/${report.id}?decision=resolve`} className={buttonClass({ size: "small" })}>
                    {t("Resolve", "নিষ্পত্তি করুন")}
                  </Link>
                  <Link
                    href={`${PATH}/${report.id}?decision=block`}
                    className={buttonClass({ size: "small", variant: "danger", className: "whitespace-nowrap" })}
                  >
                    {t("Block product", "পণ্য ব্লক করুন")}
                  </Link>
                </div>
              ) : "—",
          },
        ]}
      />
    </>
  );
}

/** The list does not say who reported, only the detail does. */
function Reporter({ id }: Readonly<{ id: string }>) {
  const { data, error } = useApi<AdminReportDetail>(`/admin/product-reports/${id}`);
  if (!data && !error) return "…";
  return data?.reporter.fullName ?? "—";
}
