"use client";

import { ProfileForm } from "@/features/farmer/ProfileForm";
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

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-danger">{error}</p>
        <button type="button" onClick={reload} className="rounded-control bg-primary px-4 py-3 font-semibold text-white">
          {t("Try again", "আবার চেষ্টা করুন")}
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div role="status" className="mx-auto flex max-w-2xl animate-pulse flex-col gap-4">
        <span className="sr-only">{t("Loading your farm profile...", "খামারের প্রোফাইল লোড হচ্ছে...")}</span>
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="h-12 rounded-control bg-border" />
        ))}
      </div>
    );
  }

  const status = STATUS[profile.verificationStatus];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t("Farm profile", "খামারের প্রোফাইল")}</h1>
      <span className={`self-start rounded-control border px-3 py-1 text-sm font-semibold ${status.style}`}>
        {t(status.en, status.bn)}
      </span>
      {!profile.profileComplete && (
        <p className="rounded-card border border-warning bg-white p-4">
          {t("Add your farm name and district to complete your profile.", "প্রোফাইল সম্পূর্ণ করতে খামারের নাম ও জেলা দিন।")}
        </p>
      )}
      <ProfileForm profile={profile} onSaved={setProfile} />
    </div>
  );
}