"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { LuTriangleAlert } from "react-icons/lu";
import { AtAGlance, MyProfileCard, PendingOrders } from "@/features/farmer/DashboardDetails";
import type { AnalyticsOverview } from "@/features/farmer/dashboardTypes";
import type { FarmerOrder } from "@/features/farmer/orderTypes";
import type { FarmerProfile, VerificationStatus } from "@/features/farmer/types";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const DashboardCharts = dynamic(() => import("@/features/farmer/DashboardCharts"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-card bg-border" />,
});

const STATUS: Record<VerificationStatus, { en: string; bn: string }> = {
  VERIFIED: { en: "Verified", bn: "যাচাইকৃত" },
  PENDING: { en: "Pending", bn: "যাচাই বাকি" },
  REJECTED: { en: "Rejected", bn: "প্রত্যাখ্যাত" },
};

function Loading() {
  const { t } = useLanguage();
  return (
    <div role="status" className="flex animate-pulse flex-col gap-3">
      <span className="sr-only">{t("Loading your dashboard...", "ড্যাশবোর্ড লোড হচ্ছে...")}</span>
      <div className="h-36 rounded-panel bg-border" />
      <div className="grid gap-3 md:grid-cols-3">
        {[1, 2, 3].map((card) => (
          <div key={card} className="h-28 rounded-card bg-border" />
        ))}
      </div>
    </div>
  );
}

function Failed({ message, onRetry }: Readonly<{ message: string; onRetry: () => void }>) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-danger">
        {message}
      </p>
      <button type="button" onClick={onRetry} className="min-h-11 rounded-control bg-primary px-4 font-semibold text-white">
        {t("Try again", "আবার চেষ্টা করুন")}
      </button>
    </div>
  );
}

function StatCards({ overview, pendingOrders }: Readonly<{ overview: AnalyticsOverview; pendingOrders: number }>) {
  const { t } = useLanguage();
  const { sales, rating } = overview;

  const card = "flex flex-col gap-1 rounded-card p-4 text-white";
  const label = "text-xs opacity-90";
  const value = "text-2xl font-bold";

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <div className={`${card} bg-primary`}>
        <span className={label}>{t("Sales, 30 days", "৩০ দিনের বিক্রি")}</span>
        <span className={value}>৳ {sales.revenue.toLocaleString("en-IN")}</span>
        <span className={label}>{t("Completed orders", "সম্পন্ন অর্ডার")}</span>
      </div>
      <Link href="/farmer/orders" className={`${card} bg-warning`}>
        <span className={label}>{t("Pending orders", "অপেক্ষমাণ অর্ডার")}</span>
        <span className={value}>{pendingOrders}</span>
        <span className={label}>
          {pendingOrders > 0 ? t("Needs your action", "আপনার সিদ্ধান্ত দরকার") : t("Nothing waiting", "কিছু বাকি নেই")}
        </span>
      </Link>
      <div className={`${card} bg-info`}>
        <span className={label}>{t("Rating", "রেটিং")}</span>
        <span className={value}>★ {rating.average === null ? "—" : rating.average.toFixed(1)}</span>
        <span className={label}>
          {rating.count} {t("reviews", "রিভিউ")}
        </span>
      </div>
    </div>
  );
}


function Figures({ district }: Readonly<{ district: string | null }>) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi<AnalyticsOverview>("/analytics/me/overview");
  const pending = useApi<FarmerOrder[]>("/farmers/me/orders?status=PENDING&limit=2");

  if (error) return <Failed message={error} onRetry={reload} />;
  if (!data || loading) return <Loading />;

  return (
    <>
      <StatCards overview={data} pendingOrders={pending.meta?.total ?? data.pendingOrders} />
      <DashboardCharts products={data.topProducts} totalRevenue={data.sales.revenue} />
      <div className="grid gap-3 lg:grid-cols-2">
        <MyProfileCard name={user?.fullName ?? ""} email={user?.email ?? ""} district={district} tier={data.tier} />
        <AtAGlance overview={data} />
      </div>
      <PendingOrders orders={pending.data} loading={pending.loading} error={pending.error} onRetry={pending.reload} />
    </>
  );
}

export default function FarmerHomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { data: profile, loading, error, reload } = useApi<FarmerProfile>("/farmers/me");

  if (error) return <Failed message={error} onRetry={reload} />;
  if (!profile || loading) return <Loading />;

  const status = STATUS[profile.verificationStatus];
  const period = t("sales and orders for the last 30 days", "গত ৩০ দিনের বিক্রি ও অর্ডার");

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-3">
      <div className="rounded-panel bg-linear-to-br from-primary-deep to-primary p-4 text-white md:p-6">
        <h2 className="text-xl font-bold md:text-2xl">
          {t("Welcome back", "আবার স্বাগতম")}, {user?.fullName}!
        </h2>
        <p className="mt-2 text-sm opacity-90">{profile.farmName
            ? `${profile.farmName} · ${period}`
            : t("Sales and orders for the last 30 days", "গত ৩০ দিনের বিক্রি ও অর্ডার")}</p>
        <p className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          {t("Farmer", "কৃষক")} · {t(status.en, status.bn)}
        </p>
      </div>

      {profile.verificationStatus !== "VERIFIED" && (
        <p className="flex items-center gap-2 rounded-control bg-warning-soft px-3 py-3 text-sm">
          <LuTriangleAlert className="h-5 w-5 shrink-0 text-warning" aria-hidden />
          <span>
            {profile.verificationStatus === "PENDING"
              ? t(
                  "Waiting for admin verification — your products are not public yet.",
                  "অ্যাডমিনের যাচাইয়ের অপেক্ষায় — আপনার পণ্য এখনো সবাই দেখতে পাচ্ছে না।",
                )
              : t("Your verification was rejected.", "আপনার যাচাই প্রত্যাখ্যাত হয়েছে।")}{" "}
            <Link href="/farmer/profile" className="font-semibold underline">
              {t("Farm profile", "খামারের প্রোফাইল")}
            </Link>
          </span>
        </p>
      )}

      <Figures district={profile.district} />
    </div>
  );
}
