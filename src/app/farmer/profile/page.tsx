"use client";

import { useEffect, useState } from "react";
import type { FarmerProfile, VerificationStatus } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

const STATUS: Record<VerificationStatus, { en: string; bn: string; style: string }> = {
  PENDING: { en: "Verification pending", bn: "যাচাই বাকি আছে", style: "border-warning text-warning" },
  VERIFIED: { en: "Verified", bn: "যাচাই হয়েছে", style: "border-primary bg-primary-soft text-primary" },
  REJECTED: { en: "Verification rejected", bn: "যাচাই বাতিল হয়েছে", style: "border-danger text-danger" },
};

export default function FarmerProfilePage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); 

  useEffect(() => {
    let active = true; 
    api
      .get<FarmerProfile>("/farmers/me")
      .then((result) => {
        if (active) setProfile(result.data);
      })
      .catch((reason: ApiError) => {
        if (active) setError(reason.message);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setAttempt((count) => count + 1);
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-danger">{error}</p>
        <button type="button" onClick={retry} className="rounded-control bg-primary px-4 py-3 font-semibold text-white">
          {t("Try again", "আবার চেষ্টা করুন")}
        </button>
      </div>
    );
  }

  if (!profile) {
    return <p className="text-muted">{t("Loading your farm profile...", "খামারের প্রোফাইল লোড হচ্ছে...")}</p>;
  }

  const status = STATUS[profile.verificationStatus];
  const rows: [string, string | number | null][] = [
    [t("Farm name", "খামারের নাম"), profile.farmName],
    [t("Division", "বিভাগ"), profile.division],
    [t("District", "জেলা"), profile.district],
    [t("Upazila", "উপজেলা"), profile.upazila],
    [t("Address", "ঠিকানা"), profile.addressLine],
    [t("Farm size (acres)", "খামারের আয়তন (একর)"), profile.farmSizeAcres],
    [t("Main crops", "প্রধান ফসল"), profile.primaryCrops.join(", ")],
    [t("About the farm", "খামার সম্পর্কে"), profile.bio],
  ];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t("Farm profile", "খামারের প্রোফাইল")}</h1>

      <span className={`self-start rounded-control border px-3 py-1 text-sm font-semibold ${status.style}`}>
        {t(status.en, status.bn)}
      </span>

      {!profile.profileComplete && (
        <p className="rounded-card border border-warning bg-white p-4">
          {t(
            "Add your farm name and district to complete your profile.",
            "প্রোফাইল সম্পূর্ণ করতে খামারের নাম ও জেলা দিন।",
          )}
        </p>
      )}

      <dl className="divide-y divide-border rounded-card border border-border bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-4">
            <dt className="text-muted sm:w-48 sm:shrink-0">{label}</dt>
            <dd className="break-words">{value || t("Not added yet", "এখনো দেওয়া হয়নি")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}