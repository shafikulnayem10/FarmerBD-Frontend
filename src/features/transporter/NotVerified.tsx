"use client";

import Link from "next/link";
import { LuCircleX, LuLock } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import type { TransporterProfile } from "@/features/transporter/types";
import { useLanguage } from "@/lib/language";

/** Tells an unverified driver why there are no jobs yet. */
export function NotVerified({ profile }: Readonly<{ profile: TransporterProfile }>) {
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
