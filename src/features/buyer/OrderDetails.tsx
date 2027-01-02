"use client";

import Link from "next/link";
import { LuLeaf, LuTriangleAlert, LuTruck } from "react-icons/lu";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatDateTime, formatMoney, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import { MoneyLine } from "@/features/buyer/MoneyLine";
import { OrderActions } from "@/features/buyer/OrderActions";
import { ORDER_STATUS, paymentBadge } from "@/features/buyer/orderStatus";
import { OrderTimeline } from "@/features/buyer/OrderTimeline";
import type { BuyerOrder, OrderEvent } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const CARD = "rounded-card border border-border bg-white p-3";

const VEHICLES: Record<string, { en: string; bn: string }> = {
  PICKUP: { en: "Pickup", bn: "পিকআপ" },
  TRUCK: { en: "Truck", bn: "ট্রাক" },
  COVERED_VAN: { en: "Covered van", bn: "কাভার্ড ভ্যান" },
};

const NOTICE = {
  info: { box: "bg-info-soft", icon: "text-info" },
  warning: { box: "bg-warning-soft", icon: "text-warning" },
  danger: { box: "bg-danger-soft", icon: "text-danger" },
};

/** One sentence about the order status. Not every status has one. */
function Notice({ order }: Readonly<{ order: BuyerOrder }>) {
  const { t } = useLanguage();
  let tone: keyof typeof NOTICE = "info";
  let text = "";

  if (order.status === "PAYMENT_PENDING") {
    tone = "warning";
    text = t("Pay within 30 minutes or the order is cancelled.", "৩০ মিনিটের মধ্যে পে না করলে অর্ডার বাতিল হবে।");
  } else if (order.status === "PREPARING") {
    text = t("The farmer is preparing your order.", "কৃষক আপনার অর্ডার প্রস্তুত করছেন।");
  } else if (order.status === "DELIVERED") {
    text = t("Auto-completes 72 hours after delivery.", "পৌঁছানোর ৭২ ঘণ্টা পর স্বয়ংক্রিয়ভাবে সম্পন্ন হয়।");
  } else if (order.status === "REJECTED") {
    tone = "danger";
    const reason = order.rejectionReason ?? "—";
    text = t(`Farmer rejected this order: “${reason}”.`, `কৃষক অর্ডারটি প্রত্যাখ্যান করেছেন: “${reason}”।`);
  } else if (order.status === "CANCELLED") {
    tone = "warning";
    text =
      order.paymentStatus === "REFUND_PENDING"
        ? t(
            "Cancelled. Your refund is pending — admin will record it.",
            "বাতিল হয়েছে। রিফান্ড বাকি — অ্যাডমিন নথিভুক্ত করবেন।",
          )
        : order.cancellationReason?.startsWith("PAYMENT_") // the system writes a code here, not a sentence
          ? t("Cancelled because the payment was not completed.", "পেমেন্ট সম্পন্ন না হওয়ায় বাতিল হয়েছে।")
          : t(`Cancelled: “${order.cancellationReason ?? "—"}”.`, `বাতিল হয়েছে: “${order.cancellationReason ?? "—"}”।`);
  }
  if (!text) return null;

  return (
    <p className={`flex gap-2 rounded-control p-3 text-sm font-medium ${NOTICE[tone].box}`}>
      <LuTriangleAlert className={`mt-px h-[18px] w-[18px] shrink-0 ${NOTICE[tone].icon}`} aria-hidden />
      <span className="min-w-0 break-words">{text}</span>
    </p>
  );
}

function Transporter({ delivery }: Readonly<{ delivery: NonNullable<BuyerOrder["delivery"]> }>) {
  const { t, lang } = useLanguage();
  const vehicle = delivery.vehicleType ? VEHICLES[delivery.vehicleType] : undefined;
  const time = (value: string) => formatDateTime(value, lang);

  let step = t(`assigned ${time(delivery.assignedAt)}`, `দায়িত্ব নিয়েছেন ${time(delivery.assignedAt)}`);
  if (delivery.pickedUpAt) step = t(`picked up ${time(delivery.pickedUpAt)}`, `পণ্য তুলেছেন ${time(delivery.pickedUpAt)}`);
  if (delivery.deliveredAt) step = t(`delivered ${time(delivery.deliveredAt)}`, `পৌঁছেছে ${time(delivery.deliveredAt)}`);

  return (
    <section className={`${CARD} flex items-center gap-3`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
        <LuTruck className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold break-words">
          {t("Transporter", "পরিবহনকারী")}: {delivery.transporterName ?? "—"}
        </h2>
        <p className="text-xs text-muted">
          {vehicle && `${t(vehicle.en, vehicle.bn)} · `}
          {step}
        </p>
      </div>
    </section>
  );
}

export function OrderDetails({ orderId }: Readonly<{ orderId: string }>) {
  const { t } = useLanguage();
  const { data: order, error, reload } = useApi<BuyerOrder>(`/orders/${orderId}`);
  const timeline = useApi<{ events: OrderEvent[] }>(`/orders/${orderId}/timeline`);

  function reloadAll() {
    reload();
    timeline.reload();
  }

  function content() {
    if (error) return <ErrorState message={error} onRetry={reloadAll} />;
    if (!order) {
      return (
        <SkeletonGroup label={t("Loading order...", "অর্ডার লোড হচ্ছে...")}>
          <Skeleton className="h-[21px] w-48" />
          <Skeleton className="h-[133px]" />
          <Skeleton className="h-[259px]" />
        </SkeletonGroup>
      );
    }

    const status = ORDER_STATUS[order.status];
    const payment = paymentBadge(order);
    const km = order.deliveryDistanceKm;

    return (
      <>
        <p className="font-semibold md:hidden">{order.orderNumber}</p>
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
          {payment && <StatusBadge tone={payment.tone}>{t(payment.en, payment.bn)}</StatusBadge>}
        </div>

        {order.status !== "DELIVERED" && <Notice order={order} />}
        {/* After a failed delivery the order waits for a new transporter. */}
        {order.delivery && order.delivery.status !== "FAILED" && <Transporter delivery={order.delivery} />}

        <section className={`${CARD} flex flex-col gap-2`}>
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-2.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <LuLeaf className="h-[22px] w-[22px]" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm font-semibold break-words hover:underline"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-muted">
                    {formatQuantity(item.quantity)} {t(UNIT_LABELS[item.unit].en, UNIT_LABELS[item.unit].bn)} ×{" "}
                    {formatMoney(item.unitPrice)}
                  </p>
                </div>
                <p className="text-sm font-bold">{formatMoney(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <MoneyLine
            label={
              km === null
                ? t("Delivery fee", "ডেলিভারি ফি")
                : t(`Delivery fee (${km} km)`, `ডেলিভারি ফি (${km} কিমি)`)
            }
            amount={order.deliveryFee}
          />
          <MoneyLine label={t("Total", "মোট")} amount={order.totalAmount} strong />
        </section>

        <h2 className="text-lg font-semibold">{t("Timeline", "অর্ডারের ধাপ")}</h2>
        {timeline.error ? (
          <p role="alert" className="text-sm text-danger">
            {t("Could not load the timeline.", "অর্ডারের ধাপ আনা যায়নি।")}{" "}
            <button type="button" onClick={timeline.reload} className="min-h-11 font-semibold underline">
              {t("Retry", "আবার চেষ্টা করুন")}
            </button>
          </p>
        ) : timeline.data ? (
          <OrderTimeline status={order.status} events={timeline.data.events} />
        ) : (
          <Skeleton className="h-[259px] animate-pulse" />
        )}

        {order.status === "DELIVERED" && <Notice order={order} />}
        <OrderActions order={order} onChanged={reloadAll} />
      </>
    );
  }

  const number = order?.orderNumber ?? "";
  return (
    <BuyerShell
      title={{ en: `Order ${number}`, bn: `অর্ডার ${number}` }}
      phoneTitle={{ en: "Order", bn: "অর্ডার" }}
      backHref="/orders"
    >
      <div className="flex max-w-[770px] flex-col gap-3">{content()}</div>
    </BuyerShell>
  );
}
