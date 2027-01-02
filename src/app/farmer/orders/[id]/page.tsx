"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/features/farmer/ConfirmDialog";
import { ORDER_STATUS } from "@/features/farmer/OrderCard";
import { OrderTimeline, type TimelineEvent } from "@/features/farmer/OrderTimeline";
import type { FarmerOrder, OrderStatus } from "@/features/farmer/orderTypes";
import { UNITS } from "@/features/farmer/ProductCard";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";


const NEXT_ACTION: Partial<Record<OrderStatus, { en: string; bn: string; path: string; body?: object }>> = {
  PENDING: { en: "Accept order", bn: "অর্ডার নিন", path: "accept" },
  ACCEPTED: { en: "Start preparing", bn: "প্রস্তুতি শুরু করুন", path: "status", body: { status: "PREPARING" } },
  PREPARING: { en: "Mark ready for pickup", bn: "পিকআপের জন্য তৈরি", path: "status", body: { status: "READY_FOR_PICKUP" } },
};


const CODES: Record<string, { en: string; bn: string }> = {
  UNPAID: { en: "Unpaid", bn: "বাকি" },
  PENDING: { en: "Payment pending", bn: "পেমেন্ট অপেক্ষমাণ" },
  PAID: { en: "Paid", bn: "পরিশোধিত" },
  FAILED: { en: "Failed", bn: "ব্যর্থ" },
  REFUND_PENDING: { en: "Refund pending", bn: "রিফান্ড অপেক্ষমাণ" },
  REFUNDED: { en: "Refunded", bn: "রিফান্ড হয়েছে" },
  ASSIGNED: { en: "Assigned", bn: "দায়িত্ব পেয়েছেন" },
  PICKED_UP: { en: "Picked up", bn: "পণ্য তুলেছেন" },
  IN_TRANSIT: { en: "In transit", bn: "পথে আছে" },
  DELIVERED: { en: "Delivered", bn: "পৌঁছে দিয়েছেন" },
};

const CARD = "rounded-card border border-border bg-white p-4";

export default function FarmerOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const order = useApi<FarmerOrder>(`/orders/${id}`);
  const timeline = useApi<{ events: TimelineEvent[] }>(`/orders/${id}/timeline`);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  function reload() {
    order.reload();
    timeline.reload();
  }

  async function change(path: string, body?: object) {
    setBusy(true);
    setActionError("");
    setReasonError("");
    try {
      await api.patch(`/orders/${id}/${path}`, body);
      setRejecting(false);
      setReason("");
      reload();
    } catch (caught) {
      const problem = caught as ApiError;

      if (problem.status === 409) {
        setRejecting(false);
        setActionError(problem.message);
        reload();
      } else if (path === "reject") {
        setReasonError(problem.message);
      } else {
        setActionError(problem.message);
      }
    }
    setBusy(false);
  }

  function reject() {
    if (!reason.trim()) {
      setReasonError(t("Write a reason.", "কারণ লিখুন।"));
      return;
    }
    void change("reject", { reason: reason.trim() });
  }

  const loadError = order.error || timeline.error;
  if (loadError) {
    return (
      <ErrorState message={loadError} onRetry={reload}>
        <Link href="/farmer/orders" className="flex min-h-11 items-center font-semibold text-primary">
          {t("Back to orders", "অর্ডারের তালিকায় ফিরুন")}
        </Link>
      </ErrorState>
    );
  }

  const item = order.data;
  if (!item || item.id !== id || !timeline.data) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")} className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-24" />
        <Skeleton className="h-40" />
        <Skeleton className="h-28" />
      </SkeletonGroup>
    );
  }

  const status = ORDER_STATUS[item.status];
  const action = NEXT_ACTION[item.status];
  const waiting = busy || order.loading;
  const { shipping, delivery } = item;
  const word = (code: string) => (CODES[code] ? t(CODES[code].en, CODES[code].bn) : code);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-11rem)] w-full max-w-2xl flex-col gap-3 md:min-h-[calc(100dvh-8rem)]">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="w-full text-lg font-bold">{item.orderNumber}</h2>
        <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
        <StatusBadge tone="warning">
          {item.paymentMethod === "CASH_ON_DELIVERY" ? t("COD", "ক্যাশ অন ডেলিভারি") : t("Online", "অনলাইন")} ·{" "}
          {word(item.paymentStatus)}
        </StatusBadge>
      </div>

      {actionError && (
        <p role="alert" className="rounded-control bg-danger-soft px-4 py-3 text-sm text-danger">{actionError}</p>
      )}

      <section className={CARD}>
        <p className="text-xs text-muted">{t("Buyer", "ক্রেতা")}</p>
        <p className="font-semibold">{shipping.recipientName}</p>
        <p className="text-sm text-muted">
          {shipping.upazila}, {t(shipping.district, placeBn(shipping.district))}, {t(shipping.division, placeBn(shipping.division))}
        </p>
        {item.note && <p className="mt-2 text-sm">{t("Note", "নোট")}: {item.note}</p>}
      </section>

      <section className={`${CARD} flex flex-col gap-2`}>
        {item.items.map((line) => (
          <p key={line.id} className="flex justify-between gap-3 text-sm">
            <span className="text-muted">
              {line.productName} · {line.quantity} {t(UNITS[line.unit].en, UNITS[line.unit].bn)} × {formatMoney(line.unitPrice)}
            </span>
            <span className="shrink-0">{formatMoney(line.lineTotal)}</span>
          </p>
        ))}
        <p className="flex justify-between border-t border-border pt-2 font-bold">
          <span>{t("Your subtotal", "আপনার মোট")}</span>
          <span>{formatMoney(item.subtotal)}</span>
        </p>
      </section>

      {delivery && (
        <p className="rounded-control bg-info-soft px-4 py-3 text-sm text-info">
          {t("Transporter", "পরিবহনকারী")}: {delivery.transporterName ?? "—"} · {word(delivery.status)}
          {delivery.failureReason && ` (${delivery.failureReason})`}
        </p>
      )}
      {(item.rejectionReason || item.cancellationReason) && (
        <p className="rounded-control bg-warning-soft px-4 py-3 text-sm text-warning">
          {t("Reason", "কারণ")}: {item.rejectionReason ?? item.cancellationReason}
        </p>
      )}

      <OrderTimeline status={item.status} events={timeline.data.events} />

     
      {action && (
        <div className="sticky bottom-16 -mx-4 mt-auto flex gap-2 border-t border-border bg-white p-3 md:bottom-4 md:mx-0 md:rounded-card md:border">
          {item.status === "PENDING" && (
            <button
              type="button"
              disabled={waiting}
              onClick={() => {
                setActionError("");
                setRejecting(true);
              }}
              className="min-h-11 flex-1 rounded-control border border-danger font-semibold text-danger disabled:opacity-60"
            >
              {t("Reject", "প্রত্যাখ্যান")}
            </button>
          )}
          <button
            type="button"
            disabled={waiting}
            onClick={() => void change(action.path, action.body)}
            className="min-h-11 flex-1 rounded-control bg-primary font-semibold text-white hover:bg-primary-deep disabled:opacity-60"
          >
            {waiting ? t("Please wait...", "অপেক্ষা করুন...") : t(action.en, action.bn)}
          </button>
        </div>
      )}

      <ConfirmDialog
        open={rejecting}
        title={t("Reject this order?", "অর্ডারটি প্রত্যাখ্যান করবেন?")}
        message={t("The buyer will be notified with your reason.", "আপনার কারণটি ক্রেতাকে জানানো হবে।")}
        confirmLabel={t("Reject order", "প্রত্যাখ্যান করুন")}
        danger
        busy={busy}
        error={reasonError}
        onConfirm={reject}
        onCancel={() => {
          setRejecting(false);
          setReasonError("");
        }}
      >
        <label className="mt-3 flex flex-col gap-1 text-sm">
          {t("Reason (required)", "কারণ (আবশ্যক)")}
          <textarea
            value={reason}
            maxLength={500}
            rows={3}
            onChange={(event) => setReason(event.target.value)}
            className="rounded-control border border-border p-3 text-base"
          />
        </label>
      </ConfirmDialog>
    </div>
  );
}