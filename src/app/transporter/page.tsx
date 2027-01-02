"use client";

import Link from "next/link";
import { LuCircleX, LuLock } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { AvailabilityCard } from "@/features/transporter/AvailabilityCard";
import { HomeMenu } from "@/features/transporter/HomeMenu";
import type { TransporterProfile } from "@/features/transporter/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

/** Tells an unverified driver why there are no jobs yet. */
function NotVerified({ profile }: Readonly<{ profile: TransporterProfile }>) {
  const { t } = useLanguage();
  const rejected = profile.verificationStatus === "REJECTED";

  return (
    <EmptyState
      size="small"
      tone={rejected ? "danger" : "warning"}
      icon={rejected ? <LuCircleX aria-hidden /> : <LuLock aria-hidden />}
      title={rejected ? t("Verification rejected", "যাচাই বাতিল হয়েছে") : t("Waiting for verification", "যাচাইয়ের অপেক্ষায়")}
      message={
        rejected
          ? profile.rejectionReason ||
            t("You cannot take jobs. Check your vehicle profile.", "আপনি কাজ নিতে পারবেন না। গাড়ির প্রোফাইল দেখে নিন।")
          : t("Jobs stay hidden until an admin verifies your vehicle.", "অ্যাডমিন আপনার গাড়ি যাচাই না করা পর্যন্ত কাজ দেখা যাবে না।")
      }
      action={
        <Link href="/transporter/vehicle" className={buttonClass({ className: "w-full" })}>
          {profile.vehicleNumber
            ? t("Update vehicle profile", "গাড়ির প্রোফাইল হালনাগাদ করুন")
            : t("Complete vehicle profile", "গাড়ির প্রোফাইল পূরণ করুন")}
        </Link>
      }
    />
  );
}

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
        </>
      ) : (
        <NotVerified profile={profile} />
      )}
      <HomeMenu profile={profile} />
    </div>
  );
}
