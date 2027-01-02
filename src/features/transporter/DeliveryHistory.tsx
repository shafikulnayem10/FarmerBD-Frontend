"use client";

import Link from "next/link";
import { useState } from "react";
import { LuWallet } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { formatDate } from "@/features/buyer/format";
import { readDelivery, type DeliveryAnswer } from "@/features/transporter/deliveries";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";

/** Every delivery of the driver. The backend cannot filter this list by date, so the period does not change it. */
export function DeliveryHistory() {
  const { t, lang } = useLanguage();
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useApi<DeliveryAnswer[]>(`/transporters/me/deliveries?page=${page}&limit=10`);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) {
    return (
      <SkeletonGroup label={t("Loading deliveries...", "ডেলিভারি লোড হচ্ছে...")} className="flex flex-col gap-3">
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-16" />
        ))}
      </SkeletonGroup>
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        size="small"
        icon={<LuWallet aria-hidden />}
        title={t("No deliveries yet", "এখনো কোনো ডেলিভারি নেই")}
        message={t("Your deliveries will appear here.", "আপনার ডেলিভারি এখানে দেখা যাবে।")}
        action={
          <Link href="/transporter/jobs" className={buttonClass({ className: "w-full" })}>
            {t("Find a job", "কাজ খুঁজুন")}
          </Link>
        }
      />
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-bold">{t("All deliveries", "সব ডেলিভারি")}</h2>
      <ul aria-busy={loading} className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
        {data.map(readDelivery).map((delivery) => (
          <li key={delivery.id}>
            <Link
              href={`/transporter/deliveries/${delivery.id}`}
              className="flex min-h-16 items-center justify-between gap-3 rounded-card border border-border bg-white p-3 hover:border-primary"
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="break-words text-sm font-semibold">
                  {delivery.orderNumber}
                  {delivery.date && ` · ${formatDate(delivery.date, lang)}`}
                </span>
                <span className="break-words text-xs text-muted">{t(delivery.route, placeBn(delivery.route))}</span>
              </span>
              {delivery.status === "DELIVERED" ? (
                <span className="shrink-0 text-sm font-semibold">{delivery.fare === null ? "—" : formatMoney(delivery.fare)}</span>
              ) : (
                <CodeBadge status={delivery.status} />
              )}
            </Link>
          </li>
        ))}
      </ul>
      <Pagination meta={meta} page={page} disabled={loading} onChange={setPage} />
    </section>
  );
}
