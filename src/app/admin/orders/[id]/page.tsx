"use client";

import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { CodeBadge, PaymentBadge } from "@/features/admin/CodeBadge";
import { useFormat } from "@/features/admin/format";
import { AssignTransporterDialog, RecordRefundDialog } from "@/features/admin/OrderDialogs";
import { OrderTimeline } from "@/features/admin/OrderTimeline";
import type { OrderDetail } from "@/features/admin/orderTypes";
import { usePageTitle } from "@/features/admin/pageTitle";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { UNIT_LABELS } from "@/features/buyer/format";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const CANCELLABLE = ["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP"];

export default function AdminOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { data: order, error, reload } = useApi<OrderDetail>(`/admin/orders/${id}`);
  const title = t("Order", "অর্ডার");
  usePageTitle(order ? `${title} ${order.orderNumber}` : title);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!order) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
        <Skeleton className="h-8" />
        <Skeleton className="h-64" />
      </SkeletonGroup>
    );
  }
  return (
    <>
      <OrderActions order={order} onDone={reload} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <OrderSummary order={order} />
        <OrderTimeline status={order.status} events={order.timeline} />
      </div>
    </>
  );
}

function OrderActions({ order, onDone }: Readonly<{ order: OrderDetail; onDone: () => void }>) {
  const { t } = useLanguage();
  const [open, setOpen] = useState<"assign" | "refund" | "cancel" | null>(null);
  const close = () => setOpen(null);
  // After pickup the backend refuses a new driver and a cancel, also while the order still says "ready for pickup".
  const pickedUp = order.delivery?.status === "PICKED_UP";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <CodeBadge status={order.status} />
      <PaymentBadge order={order} />
      <span className="hidden flex-1 md:block" />
      {order.status === "READY_FOR_PICKUP" && !pickedUp && (
        <Button size="small" onClick={() => setOpen("assign")}>{t("Assign transporter", "পরিবহনকারী বরাদ্দ")}</Button>
      )}
      {order.paymentStatus === "REFUND_PENDING" && (
        <Button size="small" variant="secondary" onClick={() => setOpen("refund")}>{t("Record refund", "রিফান্ড নথিভুক্ত")}</Button>
      )}
      {CANCELLABLE.includes(order.status) && !pickedUp && (
        <Button size="small" variant="danger" onClick={() => setOpen("cancel")}>{t("Cancel order", "অর্ডার বাতিল করুন")}</Button>
      )}
      {open === "assign" && <AssignTransporterDialog order={order} onClose={close} onDone={onDone} />}
      {open === "refund" && <RecordRefundDialog order={order} onClose={close} onDone={onDone} />}
      {open === "cancel" && (
        <ReasonDialog
          done={t("Order cancelled", "অর্ডার বাতিল হয়েছে")}
          change={(reason) => api.patch(`/admin/orders/${order.id}/cancel`, { reason })}
          onDone={onDone}
          onClose={close}
        />
      )}
    </div>
  );
}

function OrderSummary({ order }: Readonly<{ order: OrderDetail }>) {
  const { t } = useLanguage();
  const { number, money } = useFormat();
  const driver = order.delivery?.status === "FAILED" ? null : order.delivery?.transporterName;

  return (
    <section className="flex flex-col gap-2 rounded-card border border-border bg-white p-3 text-sm">
      <h2 className="font-bold">
        {t("Order", "অর্ডার")}
        {/* The phone header has no room for the whole number. */}
        <span className="md:hidden"> {order.orderNumber}</span>
      </h2>
      <dl className="flex flex-col gap-2">
        <Row label={t("Buyer", "ক্রেতা")}>{order.shipping.recipientName}</Row>
        <Row label={t("Farm", "খামার")}>{order.farmName || "—"}</Row>
        {driver && <Row label={t("Transporter", "পরিবহনকারী")}>{driver}</Row>}
        {order.items.map((item) => (
          <Row key={item.id} label={item.productName}>
            {number(item.quantity)} {t(UNIT_LABELS[item.unit].en, UNIT_LABELS[item.unit].bn)} × {money(item.unitPrice)}
          </Row>
        ))}
        <Row label={t("Delivery fee", "ডেলিভারি ফি")}>{money(order.deliveryFee)}</Row>
        <div className="flex gap-2 text-base">
          <dt className="flex-1 font-semibold">{t("Total", "মোট")}</dt>
          <dd className="font-bold">{money(order.totalAmount)}</dd>
        </div>
      </dl>
    </section>
  );
}

function Row({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="flex gap-2">
      <dt className="min-w-0 flex-1 text-muted [overflow-wrap:anywhere]">{label}</dt>
      <dd className="max-w-[65%] text-right font-medium [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}
