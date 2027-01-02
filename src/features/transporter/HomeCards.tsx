"use client";

import { useState } from "react";
import { Skeleton } from "@/components/Skeleton";
import { periodRange } from "@/features/buyer/purchases";
import { Figure } from "@/features/farmer/AnalyticsParts";
import { formatEarnings, readEarnings, type EarningsAnswer } from "@/features/transporter/earnings";
import { OpenJobsCard } from "@/features/transporter/OpenJobsCard";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function HomeCards() {
  const { t } = useLanguage();
  const [now] = useState(() => Date.now()); // the time when the page opened
  const { data, loading, error } = useApi<EarningsAnswer>(`/transporters/me/earnings?from=${periodRange("30d", now).from}`);
  const totals = data && readEarnings(data);
  const period = t("last 30 days", "গত ৩০ দিন");

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {loading ? (
        <>
          <Skeleton className="h-24 animate-pulse" />
          <Skeleton className="h-24 animate-pulse" />
        </>
      ) : (
        <>
          <Figure label={t("Earnings", "আয়")} value={formatEarnings(totals?.earnings)} note={error || period} />
          <Figure label={t("Completed deliveries", "সম্পন্ন ডেলিভারি")} value={totals?.completed ?? "—"} note={error || period} />
        </>
      )}
      <div className="col-span-2 grid md:col-span-1">
        <OpenJobsCard />
      </div>
    </div>
  );
}
