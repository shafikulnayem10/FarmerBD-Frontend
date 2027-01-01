"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, buttonClass } from "@/components/Button";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import { PAYMENT_PURPOSES } from "@/features/admin/labels";
import { PaymentDialogs, type PaymentDialog } from "@/features/admin/PaymentDialogs";
import { paymentCode, shortSession, type PaymentRecord } from "@/features/admin/paymentTypes";
import { PillTabs } from "@/features/admin/PillTabs";
import { useAdminList } from "@/features/admin/useAdminList";
import { useLanguage } from "@/lib/language";

const PATH = "/admin/payments";
const TABS = [
  { key: "attention", href: PATH, en: "Needs attention", bn: "নজর দরকার" },
  { key: "all", href: `${PATH}?tab=all`, en: "All", bn: "সব" },
];

export default function AdminPaymentsPage() {
  return (
    <Suspense>
      <Payments />
    </Suspense>
  );
}

function Payments() {
  const { t } = useLanguage();
  const { money } = useFormat();
  const tab = useSearchParams().get("tab") === "all" ? "all" : "attention";
  const list = useAdminList<PaymentRecord>(PATH, { attention: tab === "attention" ? "true" : "" });
  const [dialog, setDialog] = useState<PaymentDialog | null>(null);

  return (
    <>
      <PillTabs tabs={TABS} current={tab} />
      <DataTable
        list={list}
        emptyTitle={tab === "attention" ? t("Nothing needs attention", "এখন নজর দেওয়ার কিছু নেই") : t("No payments yet", "এখনো কোনো পেমেন্ট নেই")}
        columns={[
          {
            label: t("Transaction", "লেনদেন"),
            width: "w-[22%]",
            cell: (payment) => (
              <Link href={`${PATH}/${payment.id}`} className="hover:text-primary hover:underline">
                {[payment.tranId, payment.valId && shortSession(payment.valId)].filter(Boolean).join(" · ")}
              </Link>
            ),
          },
          {
            label: t("Purpose", "উদ্দেশ্য"),
            width: "w-[20%]",
            keepWords: true,
            cell: ({ purpose }) => {
              const name = PAYMENT_PURPOSES[purpose];
              return name ? t(name.en, name.bn) : purpose;
            },
          },
          {
            label: t("Amount", "পরিমাণ"),
            width: "w-[14%]",
            cell: (payment) => <span className="whitespace-nowrap">{money(payment.amount)}</span>,
          },
          { label: t("Status", "অবস্থা"), width: "w-[14%]", cell: (payment) => <CodeBadge status={paymentCode(payment)} /> },
          {
            label: t("Action", "করণীয়"),
            width: "w-[30%]",
            cell: (payment) => {
              const code = paymentCode(payment);
              if (code === "ON_HOLD") {
                return (
                  <div className="flex flex-wrap gap-1.5">
                    {/* The amounts to compare and the release note are on the detail page. */}
                    <Link href={`${PATH}/${payment.id}`} className={buttonClass({ size: "small" })}>{t("Release", "ছাড় দিন")}</Link>
                    <Button size="small" variant="danger" onClick={() => setDialog({ kind: "reject", id: payment.id })}>
                      {t("Reject hold", "আটকানো বাতিল")}
                    </Button>
                  </div>
                );
              }
              if (code !== "REFUND") return "—";
              return (
                <Button size="small" variant="secondary" onClick={() => setDialog({ kind: "refund", id: payment.id })}>
                  {t("Mark refunded", "রিফান্ড হয়েছে")}
                </Button>
              );
            },
          },
        ]}
      />
      {dialog && <PaymentDialogs dialog={dialog} onDone={list.reload} onClose={() => setDialog(null)} />}
    </>
  );
}
