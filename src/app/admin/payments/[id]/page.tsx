"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Textarea } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { BackLink } from "@/features/admin/BackLink";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DetailRow } from "@/features/admin/DetailRow";
import { useFormat } from "@/features/admin/format";
import { PAYMENT_PURPOSES } from "@/features/admin/labels";
import { PaymentDialogs, type PaymentDialog } from "@/features/admin/PaymentDialogs";
import { paymentCode, shortSession, type PaymentRecord } from "@/features/admin/paymentTypes";
import { usePageTitle } from "@/features/admin/pageTitle";
import { useSave } from "@/features/admin/useSave";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function AdminPaymentPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { data: payment, error, reload } = useApi<PaymentRecord>(`/admin/payments/${id}`);
  const title = t("Payment", "পেমেন্ট");
  usePageTitle(payment ? `${title} · ${payment.tranId}` : title);

  return (
    <>
      <BackLink href="/admin/payments" />
      {error && <ErrorState message={error} onRetry={reload} />}
      {!payment && !error && (
        <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
          <Skeleton className="h-64" />
        </SkeletonGroup>
      )}
      {payment && <PaymentCard payment={payment} onDone={reload} />}
    </>
  );
}

function PaymentCard({ payment, onDone }: Readonly<{ payment: PaymentRecord; onDone: () => void }>) {
  const { t } = useLanguage();
  const { money } = useFormat();
  const { busy, error, save } = useSave();
  const [note, setNote] = useState("");
  const [dialog, setDialog] = useState<PaymentDialog | null>(null);
  const code = paymentCode(payment);
  const purpose = PAYMENT_PURPOSES[payment.purpose];

  async function release() {
    const released = await save(
      () => api.post<PaymentRecord>(`/admin/payments/${payment.id}/release`, { note: note.trim() || undefined }),
      // The order may be cancelled by now. Then the backend asks for a refund instead.
      ({ data }) =>
        data.requiresRefund
          ? t("Released, but it must be refunded", "ছাড় দেওয়া হয়েছে, তবে রিফান্ড করতে হবে")
          : t("Payment released", "পেমেন্ট ছাড় দেওয়া হয়েছে"),
    );
    if (released) onDone();
  }

  return (
    <section className="flex flex-col gap-3 rounded-card border border-border bg-white p-4 text-sm md:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <CodeBadge status={code} />
        <span className="flex-1" />
        {code === "ON_HOLD" && (
          <>
            <Button size="small" loading={busy} onClick={release}>{t("Release", "ছাড় দিন")}</Button>
            <Button size="small" variant="danger" disabled={busy} onClick={() => setDialog({ kind: "reject", id: payment.id })}>
              {t("Reject hold", "আটকানো বাতিল")}
            </Button>
          </>
        )}
        {code === "REFUND" && (
          <Button size="small" variant="secondary" onClick={() => setDialog({ kind: "refund", id: payment.id })}>
            {t("Mark refunded", "রিফান্ড হয়েছে")}
          </Button>
        )}
      </div>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <dl className="flex flex-col gap-3">
        <DetailRow label={t("Transaction", "লেনদেন")}>{payment.tranId}</DetailRow>
        <DetailRow label={t("Purpose", "উদ্দেশ্য")}>{purpose ? t(purpose.en, purpose.bn) : payment.purpose}</DetailRow>
        <DetailRow label={t("Expected amount", "প্রত্যাশিত অঙ্ক")}>{money(payment.amount)}</DetailRow>
        <DetailRow label={t("Gateway amount", "গেটওয়ের অঙ্ক")}>
          {payment.validatedAmount === null ? "—" : money(payment.validatedAmount)}
        </DetailRow>
        <DetailRow label={t("Gateway session", "গেটওয়ে সেশন")}>{payment.valId ? shortSession(payment.valId) : "—"}</DetailRow>
        {payment.failureReason && (
          <DetailRow label={t("Reason", "কারণ")}>{payment.failureReason.replace("REJECTED_BY_ADMIN: ", "")}</DetailRow>
        )}
        {payment.refundRefId && (
          <DetailRow label={t("Gateway refund reference", "গেটওয়ে রিফান্ড রেফারেন্স")}>{payment.refundRefId}</DetailRow>
        )}
      </dl>
      {code === "ON_HOLD" && (
        <Textarea
          label={t("Release note (optional)", "ছাড়ের নোট (ঐচ্ছিক)")}
          placeholder={t("Why it is safe to release", "ছাড় দেওয়া কেন নিরাপদ")}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      )}
      {dialog && <PaymentDialogs dialog={dialog} onDone={onDone} onClose={() => setDialog(null)} />}
    </section>
  );
}
