"use client";

import Link from "next/link";
import { LuPackage } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatDate, formatMoney, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import { listBadge } from "@/features/buyer/orderStatus";
import { Pagination } from "@/features/buyer/Pagination";
import type { BuyerOrder } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

/** The backend filters by one status at a time. "" shows every order. */
const ORDER_TABS = [
  { status: "", en: "All", bn: "সব" },
  { status: "PENDING", en: "Pending", bn: "অপেক্ষমাণ" },
  { status: "IN_TRANSIT", en: "In transit", bn: "পথে আছে" },
  { status: "DELIVERED", en: "Delivered", bn: "পৌঁছেছে" },
  { status: "COMPLETED", en: "Completed", bn: "সম্পন্ন" },
  { status: "CANCELLED", en: "Cancelled", bn: "বাতিল" },
];

function ordersLink(status: string, page = 1) {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return query.size > 0 ? `/orders?${query}` : "/orders";
}

function OrderCard({ order }: Readonly<{ order: BuyerOrder }>) {
  const { t, lang } = useLanguage();
  const badge = listBadge(order);
  const [first, ...others] = order.items;

  return (
    <Link
      href={`/orders/${order.id}`}
      className="flex items-center gap-3 rounded-card border border-border bg-white p-3 hover:border-primary"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
        <LuPackage className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold break-words">
          {order.orderNumber} · {order.farmName ?? t("Farm", "খামার")}
        </span>
        <span className="block text-xs break-words text-muted">
          {first &&
            `${first.productName} ${formatQuantity(first.quantity)} ${t(UNIT_LABELS[first.unit].en, UNIT_LABELS[first.unit].bn)}`}
          {others.length > 0 && t(` + ${others.length} more`, ` + আরও ${others.length}টি`)}
          {` · ${formatMoney(order.totalAmount)} · ${formatDate(order.createdAt, lang)}`}
        </span>
      </span>
      <StatusBadge tone={badge.tone}>{t(badge.en, badge.bn)}</StatusBadge>
    </Link>
  );
}

export function OrderList({ status, page }: Readonly<{ status: string; page: number }>) {
  const { t } = useLanguage();
  const path = `/buyers/me/orders?limit=10&page=${page}${status && `&status=${status}`}`;
  const { data: orders, meta, loading, error, reload } = useApi<BuyerOrder[]>(path);

  function content() {
    if (loading) {
      return (
        <SkeletonGroup label={t("Loading orders...", "অর্ডার লোড হচ্ছে...")}>
          {[1, 2, 3, 4].map((box) => (
            <Skeleton key={box} className="h-[85px] md:h-[66px]" />
          ))}
        </SkeletonGroup>
      );
    }
    if (error || !orders) return <ErrorState message={error} onRetry={reload} />;

    if (orders.length === 0) {
      const filtered = status !== "" || page > 1;
      return (
        <EmptyState
          size="small"
          icon={<LuPackage aria-hidden />}
          title={filtered ? t("No orders here", "এখানে কোনো অর্ডার নেই") : t("No orders yet", "এখনো কোনো অর্ডার নেই")}
          action={
            <Link href={filtered ? "/orders" : "/marketplace"} className={buttonClass()}>
              {filtered ? t("See all orders", "সব অর্ডার দেখুন") : t("Browse marketplace", "মার্কেটপ্লেস দেখুন")}
            </Link>
          }
        />
      );
    }

    return (
      <>
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
        {meta && meta.totalPages > 1 && <Pagination meta={meta} link={(number) => ordersLink(status, number)} />}
      </>
    );
  }

  return (
    <BuyerShell title={{ en: "My orders", bn: "আমার অর্ডার" }} tabPage greenBar>
      <div className="flex max-w-[770px] flex-col gap-3">
        <nav aria-label={t("Order status", "অর্ডারের অবস্থা")} className="flex flex-wrap gap-2">
          {ORDER_TABS.map((tab) => (
            <Link
              key={tab.status}
              href={ordersLink(tab.status)}
              aria-current={tab.status === status ? "page" : undefined}
              className={`relative flex h-[34px] items-center rounded-full border px-3 text-sm font-medium after:absolute after:inset-x-0 after:-inset-y-1 ${
                tab.status === status
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-white hover:bg-primary-soft!"
              }`}
            >
              {t(tab.en, tab.bn)}
            </Link>
          ))}
        </nav>
        {content()}
      </div>
    </BuyerShell>
  );
}
