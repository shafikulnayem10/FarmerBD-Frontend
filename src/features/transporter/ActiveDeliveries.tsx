"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LuTruck } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { readDelivery, type DeliveryAnswer, type DeliveryStatus } from "@/features/transporter/deliveries";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

/** The backend filters by one status at a time. */
const listPath = (status: DeliveryStatus) => `/transporters/me/deliveries?page=1&limit=50&status=${status}`;

/** Opens the active delivery. With more than one, the driver picks it from a list. */
export function ActiveDeliveries() {
  const { t } = useLanguage();
  const router = useRouter();
  const inTransit = useApi<DeliveryAnswer[]>(listPath("IN_TRANSIT"));
  const pickedUp = useApi<DeliveryAnswer[]>(listPath("PICKED_UP"));
  const assigned = useApi<DeliveryAnswer[]>(listPath("ASSIGNED"));

  const lists = [inTransit, pickedUp, assigned];
  const loading = lists.some((list) => list.loading);
  const error = lists.find((list) => list.error)?.error;
  const deliveries = lists.flatMap((list) => list.data ?? []).map(readDelivery);
  const onlyOne = !loading && !error && deliveries.length === 1 ? deliveries[0].id : "";

  useEffect(() => {
    if (onlyOne) router.replace(`/transporter/deliveries/${onlyOne}`);
  }, [onlyOne, router]);

  if (error) return <ErrorState message={error} onRetry={() => lists.forEach((list) => list.reload())} />;
  if (loading || onlyOne) {
    return (
      <SkeletonGroup label={t("Loading delivery...", "ডেলিভারি লোড হচ্ছে...")} className="flex max-w-[720px] flex-col gap-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </SkeletonGroup>
    );
  }
  if (deliveries.length === 0) {
    return (
      <EmptyState
        size="small"
        icon={<LuTruck aria-hidden />}
        title={t("No active delivery", "কোনো চলমান ডেলিভারি নেই")}
        message={t("Claim a job to start a delivery.", "ডেলিভারি শুরু করতে একটি কাজ নিন।")}
        action={
          <Link href="/transporter/jobs" className={buttonClass({ className: "w-full" })}>
            {t("Find a job", "কাজ খুঁজুন")}
          </Link>
        }
      />
    );
  }

  return (
    <ul className="flex max-w-[720px] flex-col gap-3">
      {deliveries.map((delivery) => (
        <li key={delivery.id}>
          <Link
            href={`/transporter/deliveries/${delivery.id}`}
            className="flex flex-col gap-2 rounded-card border border-border bg-white p-3 text-sm hover:border-primary"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="min-w-0 break-words font-semibold">{delivery.orderNumber}</span>
              <CodeBadge status={delivery.status} />
            </span>
            <span className="flex items-end justify-between gap-3">
              <span className="min-w-0 break-words text-muted">
                {[delivery.pickup.address, delivery.drop.address].filter(Boolean).join(" → ")}
              </span>
              {delivery.fare !== null && <span className="shrink-0 font-bold text-primary">{formatMoney(delivery.fare)}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
