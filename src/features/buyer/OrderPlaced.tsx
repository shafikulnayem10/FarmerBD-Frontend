"use client";

import Link from "next/link";
import { LuCheck } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatMoney } from "@/features/buyer/format";
import { ORDER_STATUS } from "@/features/buyer/orderStatus";
import type { CheckoutResult } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function OrderPlaced({ groupId }: Readonly<{ groupId: string }>) {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useApi<CheckoutResult>(`/checkout-groups/${groupId}`);

  function content() {
    if (loading) {
      return (
        <SkeletonGroup label={t("Loading your order...", "আপনার অর্ডার লোড হচ্ছে...")} className="flex w-full flex-col gap-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-[65px]" />
        </SkeletonGroup>
      );
    }
    if (error || !data) return <ErrorState message={error} onRetry={reload} />;

    const { checkoutGroup, orders } = data;
    const number = checkoutGroup.groupNumber;
    return (
      <>
        <span className="my-2 flex h-20 w-20 items-center justify-center rounded-full bg-primary-soft text-primary">
          <LuCheck className="h-10 w-10" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold md:text-[28px]">{t("Order placed!", "অর্ডার হয়েছে!")}</h1>
        <p className="text-center text-sm text-muted">
          {orders.length === 1
            ? t(
                `Checkout ${number} created 1 order. The farmer will accept it soon.`,
                `চেকআউট ${number} থেকে ১টি অর্ডার হয়েছে। কৃষক শিগগিরই গ্রহণ করবেন।`,
              )
            : t(
                `Checkout ${number} created ${orders.length} orders. Farmers will accept them soon.`,
                `চেকআউট ${number} থেকে ${orders.length}টি অর্ডার হয়েছে। কৃষকরা শিগগিরই গ্রহণ করবেন।`,
              )}
        </p>
        <ul className="flex w-full flex-col gap-3">
          {orders.map((order) => {
            const status = ORDER_STATUS[order.status];
            return (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="flex items-center justify-between gap-3 rounded-card border border-border bg-white p-3 hover:border-primary"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold break-words">
                      {order.orderNumber} · {order.farmName ?? t("Farm", "খামার")}
                    </p>
                    <p className="text-xs text-muted">{formatMoney(order.totalAmount)}</p>
                  </div>
                  <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/orders" className={buttonClass({ className: "min-w-45" })}>
          {t("View my orders", "আমার অর্ডার দেখুন")}
        </Link>
        <Link href="/marketplace" className={buttonClass({ variant: "ghost", className: "min-w-45" })}>
          {t("Continue shopping", "কেনাকাটা চালিয়ে যান")}
        </Link>
      </>
    );
  }

  return (
    <BuyerShell title={{ en: "Order placed", bn: "অর্ডার হয়েছে" }} desktopTitle={false}>
      <div className="mx-auto flex max-w-[480px] flex-col items-center gap-3 md:rounded-card md:border md:border-border md:bg-white md:p-6">
        {content()}
      </div>
    </BuyerShell>
  );
}
