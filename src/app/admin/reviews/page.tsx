"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Select } from "@/components/FormFields";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import type { AdminReview } from "@/features/admin/moderationTypes";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { useAdminList } from "@/features/admin/useAdminList";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

export default function AdminReviewsPage() {
  const { t } = useLanguage();
  const { number } = useFormat();
  const [status, setStatus] = useState("VISIBLE"); // as in the design
  const [changing, setChanging] = useState<AdminReview | null>(null);
  const list = useAdminList<AdminReview>("/admin/reviews", { status });
  const hiding = changing?.status === "VISIBLE";

  return (
    <>
      <div className="md:max-w-[325px]">
        <Select label={t("Status", "অবস্থা")} value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">{t("All statuses", "সব অবস্থা")}</option>
          <option value="VISIBLE">{t("Visible", "দৃশ্যমান")}</option>
          <option value="HIDDEN">{t("Hidden", "লুকানো")}</option>
        </Select>
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No reviews found", "কোনো রিভিউ পাওয়া যায়নি")}
        emptyMessage={status ? t("Try another filter.", "ফিল্টার বদলে দেখুন।") : undefined}
        columns={[
          { label: t("Product", "পণ্য"), width: "w-[31%]", keepWords: true, cell: (review) => review.productName ?? "—" },
          { label: t("Review", "রিভিউ"), width: "w-[32%]", keepWords: true, cell: (review) => review.comment || "—" },
          {
            label: t("Rating", "রেটিং"),
            width: "w-[11%]",
            cell: (review) => <span className="whitespace-nowrap">★ {number(review.rating)}</span>,
          },
          { label: t("Visibility", "দৃশ্যমানতা"), width: "w-[13%]", cell: (review) => <CodeBadge status={review.status} /> },
          {
            label: t("Action", "করণীয়"),
            width: "w-[13%]",
            cell: (review) => (
              <Button size="small" variant="secondary" onClick={() => setChanging(review)}>
                {review.status === "VISIBLE" ? t("Hide", "লুকান") : t("Show", "দেখান")}
              </Button>
            ),
          },
        ]}
      />
      {changing && (
        <ReasonDialog
          done={hiding ? t("Review hidden", "রিভিউ লুকানো হয়েছে") : t("Review is visible again", "রিভিউ আবার দৃশ্যমান হয়েছে")}
          change={(reason) =>
            api.patch(`/admin/reviews/${changing.id}/visibility`, { status: hiding ? "HIDDEN" : "VISIBLE", reason })
          }
          onDone={list.reload}
          onClose={() => setChanging(null)}
        />
      )}
    </>
  );
}
