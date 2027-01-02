"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { AvailabilityCard } from "@/features/transporter/AvailabilityCard";
import { HomeCards } from "@/features/transporter/HomeCards";
import { HomeCharts } from "@/features/transporter/HomeCharts";
import { HomeMenu } from "@/features/transporter/HomeMenu";
import { NotVerified } from "@/features/transporter/NotVerified";
import type { TransporterProfile } from "@/features/transporter/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function TransporterHomePage() {
  const { t } = useLanguage();
  const { data: profile, setData, loading, error, reload } = useApi<TransporterProfile>("/transporters/me");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!profile || loading) {
    return (
      <SkeletonGroup label={t("Loading your home page...", "হোম পেজ লোড হচ্ছে...")} className="flex max-w-[720px] flex-col gap-3">
        <Skeleton className="h-36" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </SkeletonGroup>
    );
  }

  const verified = profile.verificationStatus === "VERIFIED";
  const available = profile.availability === "AVAILABLE";

  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      {verified ? (
        <>
          <div className="flex gap-2">
            <StatusBadge tone="primary">{t("VERIFIED", "যাচাইকৃত")}</StatusBadge>
            <StatusBadge tone={available ? "primary" : "muted"}>
              {available ? t("AVAILABLE", "প্রস্তুত") : t("UNAVAILABLE", "প্রস্তুত নয়")}
            </StatusBadge>
          </div>
          <AvailabilityCard available={available} onChange={(availability) => setData({ ...profile, availability })} />
          <HomeCards />
          <HomeCharts />
        </>
      ) : (
        <NotVerified profile={profile} />
      )}
      <HomeMenu profile={profile} />
    </div>
  );
}
