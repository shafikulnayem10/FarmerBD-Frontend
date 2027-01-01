"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { AddressList } from "@/features/buyer/AddressList";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { ProfileForm } from "@/features/buyer/ProfileForm";
import type { BuyerProfile } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function BuyerProfilePage() {
  const { t } = useLanguage();
  const { data: profile, loading, error, reload } = useApi<BuyerProfile>("/buyers/me");

  return (
    <BuyerShell title={{ en: "Profile & addresses", bn: "প্রোফাইল ও ঠিকানা" }} backHref="/account">
      <div className="flex max-w-[720px] flex-col gap-3">
        {loading && (
          <SkeletonGroup label={t("Loading profile...", "প্রোফাইল লোড হচ্ছে...")}>
            <Skeleton className="h-[68px]" />
            <Skeleton className="h-[68px]" />
            <Skeleton className="h-[68px]" />
            <Skeleton className="h-11" />
          </SkeletonGroup>
        )}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && profile && <ProfileForm profile={profile} />}
        <AddressList />
      </div>
    </BuyerShell>
  );
}
