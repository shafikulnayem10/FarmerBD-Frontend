"use client";

import Link from "next/link";
import { LuPackage } from "react-icons/lu";
import type { FarmerOrder, OrderStatus } from "@/features/farmer/orderTypes";
import { UNITS } from "@/features/farmer/ProductCard";
import { useLanguage } from "@/lib/language";

const WAITING = "bg-warning-soft text-warning";
const MOVING = "bg-info-soft text-info";
const DONE = "bg-primary-soft text-primary";
const STOPPED = "bg-danger-soft text-danger";

export const ORDER_STATUS: Record<OrderStatus, { en: string; bn: string; style: string }> = {
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", style: WAITING },
  ACCEPTED: { en: "ACCEPTED", bn: "গৃহীত", style: MOVING },
  PREPARING: { en: "PREPARING", bn: "প্রস্তুত হচ্ছে", style: MOVING },
  READY_FOR_PICKUP: { en: "READY", bn: "পিকআপের জন্য তৈরি", style: MOVING },
  IN_TRANSIT: { en: "IN TRANSIT", bn: "পথে আছে", style: MOVING },
  DELIVERED: { en: "DELIVERED", bn: "পৌঁছেছে", style: DONE },
  COMPLETED: { en: "COMPLETED", bn: "সম্পন্ন", style: DONE },
  CANCELLED: { en: "CANCELLED", bn: "বাতিল", style: STOPPED },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", style: STOPPED },
};

export function OrderCard({ order }: Readonly<{ order: FarmerOrder }>) {
  const { t } = useLanguage();
  const status = ORDER_STATUS[order.status];
  const [first, ...others] = order.items;

  return (
    <Link
      href={`/farmer/orders/${order.id}`}
      className="flex items-center gap-3 rounded-card border border-border bg-white p-3"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
        <LuPackage className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{order.shipping.recipientName}</span>
        <span className="block truncate text-xs text-muted">{order.orderNumber}</span>
        <span className="block text-xs text-muted">
          {first && `${first.productName} ${first.quantity} ${t(UNITS[first.unit].en, UNITS[first.unit].bn)}`}
          {others.length > 0 && ` +${others.length}`} · ৳ {order.subtotal.toFixed(2)}
          {order.paymentMethod === "CASH_ON_DELIVERY" && ` · ${t("COD", "ক্যাশ অন ডেলিভারি")}`}
        </span>
      </span>
      <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${status.style}`}>
        {t(status.en, status.bn)}
      </span>
    </Link>
  );
}