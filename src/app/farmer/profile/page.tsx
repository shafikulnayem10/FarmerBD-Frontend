"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { ProfileForm } from "@/features/farmer/ProfileForm";
import { ProfilePhoto } from "@/features/farmer/ProfilePhoto";
import type { FarmerProfile, VerificationStatus } from "@/features/farmer/types";
import { useApi } from "@/lib/useApi";
import { useLanguage } from "@/lib/language";

const STATUS: Record<VerificationStatus, { en: string; bn: string; style: string }> = {
  PENDING: { en: "Verification pending", bn: "যাচাই বাকি আছে", style: "border-warning text-warning" },
  VERIFIED: { en: "Verified", bn: "যাচাই হয়েছে", style: "border-primary bg-primary-soft text-primary" },
  REJECTED: { en: "Verification rejected", bn: "যাচাই বাতিল হয়েছে", style: "border-danger text-danger" },
};

export default function FarmerProfilePage() {
  const { t } = useLanguage();
  const { data: profile, setData: setProfile, error, reload } = useApi<FarmerProfile>("/farmers/me");

  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (!profile) {
    return (
      <SkeletonGroup label={t("Loading your farm profile...", "খামারের প্রোফাইল লোড হচ্ছে...")} className="flex max-w-[656px] flex-col gap-4">
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-12" />
        ))}
      </SkeletonGroup>
    );
  }

  const status = STATUS[profile.verificationStatus];

  return (
    <ProfileForm profile={profile} onSaved={setProfile}>
      <ProfilePhoto url={profile.profileImageUrl} onSaved={setProfile} />
      <span className={`self-start rounded-full border px-3 py-1 text-sm font-semibold ${status.style}`}>
        {t(status.en, status.bn)}
      </span>
      {!profile.profileComplete && (
        <p className="rounded-card border border-warning bg-white p-4">
          {t("Add your farm name and district to complete your profile.", "প্রোফাইল সম্পূর্ণ করতে খামারের নাম ও জেলা দিন।")}
        </p>
      )}
    </ProfileForm>
  );
}