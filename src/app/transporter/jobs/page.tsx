"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { JobList } from "@/features/transporter/JobList";
import { NotVerified } from "@/features/transporter/NotVerified";
import type { TransporterProfile } from "@/features/transporter/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function AvailableJobsPage() {
  const { t } = useLanguage();
  const { data: profile, loading, error, reload } = useApi<TransporterProfile>("/transporters/me");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!profile || loading) {
    return (
      <SkeletonGroup label={t("Loading jobs...", "কাজ লোড হচ্ছে...")} className="flex max-w-[720px] flex-col gap-3">
        {[1, 2, 3].map((card) => (
          <Skeleton key={card} className="h-40" />
        ))}
      </SkeletonGroup>
    );
  }
  if (profile.verificationStatus !== "VERIFIED") {
    return (
      <div className="max-w-[720px]">
        <NotVerified profile={profile} />
      </div>
    );
  }

  return <JobList available={profile.availability === "AVAILABLE"} />;
}
