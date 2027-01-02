"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import type { TransporterProfile } from "@/features/transporter/types";
import { VehicleForm } from "@/features/transporter/VehicleForm";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function VehicleProfilePage() {
  const { t } = useLanguage();
  const { data: profile, loading, error, reload } = useApi<TransporterProfile>("/transporters/me");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!profile || loading) {
    return (
      <SkeletonGroup label={t("Loading your vehicle profile...", "গাড়ির প্রোফাইল লোড হচ্ছে...")} className="flex max-w-[656px] flex-col gap-4">
        {[1, 2, 3, 4, 5].map((row) => (
          <Skeleton key={row} className="h-12" />
        ))}
      </SkeletonGroup>
    );
  }

  return <VehicleForm profile={profile} />;
}
