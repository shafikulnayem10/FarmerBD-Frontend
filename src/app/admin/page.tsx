"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { LuTriangleAlert } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { AtAGlance, MyProfileCard, StatCards, WelcomeBanner } from "@/features/admin/DashboardCards";
import type { AdminDashboard, PlatformAnalytics } from "@/features/admin/dashboardTypes";
import { NeedsAttention } from "@/features/admin/NeedsAttention";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const chartLoading = () => <Skeleton className="h-64 animate-pulse" />;
const OpenOrdersChart = dynamic(() => import("@/features/admin/DashboardCharts").then((file) => file.OpenOrdersChart), {
  ssr: false,
  loading: chartLoading,
});
const UsersByRoleChart = dynamic(() => import("@/features/admin/DashboardCharts").then((file) => file.UsersByRoleChart), {
  ssr: false,
  loading: chartLoading,
});
const MonthlyOrdersChart = dynamic(() => import("@/features/admin/DashboardCharts").then((file) => file.MonthlyOrdersChart), {
  ssr: false,
  loading: chartLoading,
});

const PAIR = "grid gap-3.5 lg:grid-cols-2";

function Figures() {
  const { t } = useLanguage();
  const dashboard = useApi<AdminDashboard>("/admin/dashboard");
  const platform = useApi<PlatformAnalytics>("/admin/analytics/platform");

  const error = dashboard.error || platform.error;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          dashboard.reload();
          platform.reload();
        }}
      />
    );
  }
  if (!dashboard.data || !platform.data) {
    return (
      <SkeletonGroup label={t("Loading your dashboard...", "ড্যাশবোর্ড লোড হচ্ছে...")} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[1, 2, 3, 4].map((card) => (
            <Skeleton key={card} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </SkeletonGroup>
    );
  }

  return (
    <>
      <StatCards dashboard={dashboard.data} platform={platform.data} />
      <div className={PAIR}>
        <OpenOrdersChart orders={dashboard.data.ordersByStatus} />
        <UsersByRoleChart users={dashboard.data.usersByRole} />
      </div>
      <MonthlyOrdersChart />
      <div className={PAIR}>
        <MyProfileCard pending={dashboard.data.pendingVerifications} />
        <AtAGlance orders={dashboard.data.ordersByStatus} />
      </div>
    </>
  );
}

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const fuelPrices = useApi<unknown[]>("/admin/fuel-prices?limit=1");

  return (
    <>
      <WelcomeBanner />
      <Figures />
      <NeedsAttention />
      {fuelPrices.data?.length === 0 && (
        <Link href="/admin/settings?tab=fuel" className="flex items-start gap-2 rounded-control bg-warning-soft p-3 text-sm font-medium">
          <LuTriangleAlert className="h-[18px] w-[18px] shrink-0 text-warning" aria-hidden />
          {t(
            "Set the diesel price so delivery fees can be calculated.",
            "ডেলিভারি ফি হিসাব করতে ডিজেলের দাম সেট করুন।",
          )}
        </Link>
      )}
      <Link href="/admin/analytics" className={buttonClass({ variant: "secondary", className: "self-start md:self-center" })}>
        {t("Platform analytics", "প্ল্যাটফর্ম বিশ্লেষণ")}
      </Link>
    </>
  );
}
