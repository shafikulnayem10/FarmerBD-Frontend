"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import type { AdminOrder, AdminPayment, ProductReport } from "@/features/admin/dashboardTypes";
import { useFormat } from "@/features/admin/format";
import { AssignTransporterDialog, RecordRefundDialog } from "@/features/admin/OrderDialogs";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const WARNING = "bg-warning-soft text-warning";
const BADGES = {
  hold: { en: "ON HOLD", bn: "আটকে আছে", style: WARNING },
  refund: { en: "REFUND", bn: "রিফান্ড", style: WARNING },
  pending: { en: "PENDING", bn: "অপেক্ষমাণ", style: WARNING },
  failed: { en: "FAILED", bn: "ব্যর্থ", style: "bg-danger-soft text-danger" },
};

const REASONS: Record<string, { en: string; bn: string }> = {
  INCORRECT_INFO: { en: "incorrect information", bn: "ভুল তথ্য" },
  MISLEADING_PRICE: { en: "misleading price", bn: "বিভ্রান্তিকর দাম" },
  FAKE_OR_DUPLICATE: { en: "fake or duplicate", bn: "ভুয়া বা ডুপ্লিকেট" },
  SUSPICIOUS_SELLER: { en: "suspicious seller", bn: "সন্দেহজনক বিক্রেতা" },
  INAPPROPRIATE_CONTENT: { en: "inappropriate content", bn: "অনুপযুক্ত বিষয়বস্তু" },
  QUALITY_CONCERN: { en: "quality concern", bn: "মান নিয়ে অভিযোগ" },
  OTHER: { en: "other", bn: "অন্যান্য" },
};

interface Row {
  key: string;
  item: string;
  detail: string;
  badge: keyof typeof BADGES;
  action: React.ReactNode;
}

export function NeedsAttention() {
  const { t } = useLanguage();
  const { money } = useFormat();
  const payments = useApi<AdminPayment[]>("/admin/payments?attention=true&limit=10");
  const refunds = useApi<AdminOrder[]>("/admin/orders?paymentStatus=REFUND_PENDING&limit=10");
  const reports = useApi<ProductReport[]>("/admin/product-reports?status=PENDING&limit=10");
  const waiting = useApi<AdminOrder[]>("/admin/orders?status=READY_FOR_PICKUP&limit=50");
  const [refunding, setRefunding] = useState<AdminOrder | null>(null);
  const [assigning, setAssigning] = useState<AdminOrder | null>(null);

  const sources = [payments, refunds, reports, waiting];
  const error = sources.find((source) => source.error)?.error;
  const small = buttonClass({ variant: "secondary", size: "small" });

  let content;
  if (error) {
    content = <ErrorState message={error} onRetry={() => sources.forEach((source) => source.error && source.reload())} />;
  } else if (!payments.data || !refunds.data || !reports.data || !waiting.data) {
    content = (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </SkeletonGroup>
    );
  } else {
    const rows: Row[] = [
      ...payments.data.map((payment): Row => {
        const mismatch = payment.validatedAmount !== null && Number(payment.validatedAmount) !== Number(payment.amount);
        return {
          key: payment.id,
          item: payment.onHold ? t("Payment on hold", "পেমেন্ট আটকে আছে") : t("Refund pending", "রিফান্ড বাকি"),
          detail: `${payment.tranId} · ${money(payment.amount)}${mismatch ? ` · ${t("amount mismatch", "টাকার অঙ্ক মেলেনি")}` : ""}`,
          badge: payment.onHold ? "hold" : "refund",
          action: <Link href={`/admin/payments/${payment.id}`} className={small}>{t("View", "দেখুন")}</Link>,
        };
      }),
      ...refunds.data.map((order): Row => ({
        key: `refund-${order.id}`,
        item: t("Refund pending", "রিফান্ড বাকি"),
        detail: `${order.orderNumber} · ${money(order.totalAmount)}`,
        badge: "refund",
        action: <Button size="small" variant="secondary" onClick={() => setRefunding(order)}>{t("Record", "নথিভুক্ত করুন")}</Button>,
      })),
      ...reports.data.map((report): Row => {
        const reason = REASONS[report.reason] ?? REASONS.OTHER;
        return {
          key: report.id,
          item: t("Product report", "পণ্য অভিযোগ"),
          detail: `${report.product?.name ?? "—"} · ${t(reason.en, reason.bn)}`,
          badge: "pending",
          action: <Link href={`/admin/product-reports/${report.id}`} className={small}>{t("Review", "রিভিউ দিন")}</Link>,
        };
      }),
      // A failed delivery sends its order back to "ready for pickup", to be assigned again.
      ...waiting.data
        .filter((order) => order.delivery?.status === "FAILED")
        .map((order): Row => ({
          key: `failed-${order.id}`,
          item: t("Failed delivery", "ব্যর্থ ডেলিভারি"),
          detail: [order.orderNumber, order.delivery?.failureReason].filter(Boolean).join(" · "),
          badge: "failed",
          action: <Button size="small" variant="secondary" onClick={() => setAssigning(order)}>{t("Assign", "বরাদ্দ দিন")}</Button>,
        })),
    ];
    content =
      rows.length === 0 ? (
        <p className="rounded-card border border-border bg-white p-4 text-sm text-muted">
          {t("Nothing needs attention.", "এখন নজর দেওয়ার কিছু নেই।")}
        </p>
      ) : (
        <AttentionTable rows={rows} />
      );
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{t("Needs attention", "নজর দরকার")}</h2>
      {content}
      {refunding && <RecordRefundDialog order={refunding} onClose={() => setRefunding(null)} onDone={refunds.reload} />}
      {assigning && <AssignTransporterDialog order={assigning} onClose={() => setAssigning(null)} onDone={waiting.reload} />}
    </section>
  );
}

const WIDTHS = ["w-[35%]", "w-[35%]", "w-[17%]", "w-[13%]"]; // from the design
const CELL = "block px-0 py-0 md:table-cell md:px-3 md:py-2.5";

/** A table on larger screens, one card for each row on phones. */
function AttentionTable({ rows }: Readonly<{ rows: Row[] }>) {
  const { t } = useLanguage();
  const labels = [t("Item", "বিষয়"), t("Detail", "বিবরণ"), t("Type", "ধরন"), t("Action", "করণীয়")];
  const label = (index: number) => <span className="mb-1 block text-[11px] text-muted md:hidden">{labels[index]}</span>;

  return (
    <div className="md:overflow-hidden md:rounded-card md:border md:border-border md:bg-white">
      <table className="block w-full text-left text-sm md:table">
        <thead className="hidden bg-muted-soft md:table-header-group">
          <tr>
            {labels.map((text, index) => (
              <th key={text} scope="col" className={`px-3 py-2.5 text-xs font-semibold text-muted ${WIDTHS[index]}`}>{text}</th>
            ))}
          </tr>
        </thead>
        <tbody className="flex flex-col gap-2.5 md:table-row-group">
          {rows.map((row) => {
            const badge = BADGES[row.badge];
            return (
              <tr
                key={row.key}
                className="flex flex-col gap-1 rounded-card border border-border bg-white p-3.5 md:table-row md:rounded-none md:border-0 md:border-t"
              >
                <td className={CELL}>{row.item}</td>
                <td className={`${CELL} break-words`}>{label(1)}{row.detail}</td>
                <td className={CELL}>
                  {label(2)}
                  <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.style}`}>
                    {t(badge.en, badge.bn)}
                  </span>
                </td>
                <td className={CELL}>{label(3)}{row.action}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
