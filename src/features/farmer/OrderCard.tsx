"use client";

import Link from "next/link";
import { LuPackage } from "react-icons/lu";
import { StatusBadge, type BadgeTone } from "@/components/StatusBadge";
import type { FarmerOrder, OrderStatus } from "@/features/farmer/orderTypes";
import { UNITS } from "@/features/farmer/ProductCard";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";

export const ORDER_STATUS: Record<OrderStatus, { en: string; bn: string; tone: BadgeTone }> = {
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  ACCEPTED: { en: "ACCEPTED", bn: "গৃহীত", tone: "info" },
  PREPARING: { en: "PREPARING", bn: "প্রস্তুত হচ্ছে", tone: "info" },
  READY_FOR_PICKUP: { en: "READY", bn: "পিকআপের জন্য তৈরি", tone: "info" },
  IN_TRANSIT: { en: "IN TRANSIT", bn: "পথে আছে", tone: "info" },
  DELIVERED: { en: "DELIVERED", bn: "পৌঁছেছে", tone: "primary" },
  COMPLETED: { en: "COMPLETED", bn: "সম্পন্ন", tone: "primary" },
  CANCELLED: { en: "CANCELLED", bn: "বাতিল", tone: "danger" },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", tone: "danger" },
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
          {others.length > 0 && ` +${others.length}`} · {formatMoney(order.subtotal)}
          {order.paymentMethod === "CASH_ON_DELIVERY" && ` · ${t("COD", "ক্যাশ অন ডেলিভারি")}`}
        </span>
      </span>
      <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
    </Link>
  );
}