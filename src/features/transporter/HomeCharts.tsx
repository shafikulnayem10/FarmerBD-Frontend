"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/Button";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { STATUSES } from "@/features/admin/labels";
import type { ReportAnswer } from "@/features/admin/reports";
import type { BarItem } from "@/features/transporter/BarList";
import type { DeliveryAnswer, DeliveryStatus } from "@/features/transporter/deliveries";
import { readRoutes } from "@/features/transporter/reports";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

const BarList = dynamic(() => import("@/features/transporter/BarList"), {
  ssr: false,
  loading: () => <Skeleton className="mt-3 h-32 animate-pulse" />,
});

const TOP_ROUTES = 5;

interface ChartCardProps {
  title: string;
  note: string;
  loading: boolean;
  error?: string;
  items: BarItem[];
  empty: string;
  nameWidth: number;
  textWidth: number;
  onRetry: () => void;
}

function ChartCard({ title, note, loading, error, items, empty, nameWidth, textWidth, onRetry }: Readonly<ChartCardProps>) {
  const { t } = useLanguage();

  function content() {
    if (loading) {
      return (
        <SkeletonGroup label={t("Loading chart...", "চার্ট লোড হচ্ছে...")} className="mt-3">
          <Skeleton className="h-32" />
        </SkeletonGroup>
      );
    }
    if (error) {
      return (
        <div role="alert" className="mt-3 flex flex-col items-start gap-3 text-sm text-danger">
          {error}
          <Button size="small" variant="secondary" onClick={onRetry}>
            {t("Retry", "আবার চেষ্টা করুন")}
          </Button>
        </div>
      );
    }
    if (items.length === 0) return <p className="py-10 text-center text-sm text-muted">{empty}</p>;
    return <BarList items={items} label={title} nameWidth={nameWidth} textWidth={textWidth} />;
  }

  return (
    <section className="min-w-0 rounded-card border border-border bg-white p-3">
      <h2 className="text-sm font-bold">{title}</h2>
      <p className="text-xs text-muted">{note}</p>
      {content()}
    </section>
  );
}

function RouteChart() {
  const { t } = useLanguage();
  // Without a query the backend uses the last 30 days.
  const { data, loading, error, reload } = useApi<ReportAnswer>("/reports/me/deliveries");
  const routes = data ? readRoutes(data) : [];

  return (
    <ChartCard
      title={t("Earnings by route", "রুট অনুযায়ী আয়")}
      note={
        routes && routes.length > TOP_ROUTES
          ? t("Last 30 days, top 5 routes", "গত ৩০ দিন, সেরা ৫ রুট")
          : t("Last 30 days", "গত ৩০ দিন")
      }
      loading={loading}
      error={error || (routes ? "" : t("The report could not be read.", "রিপোর্টটি পড়া যায়নি।"))}
      items={(routes ?? []).slice(0, TOP_ROUTES).map((route) => ({
        name: route.name,
        value: route.earnings,
        text: formatMoney(route.earnings).replace(" ", "\u00a0"), // keeps ৳ and the number on one line
        note: Number.isFinite(route.delivered) ? `${route.delivered} ${t("delivered", "টি পৌঁছেছে")}` : undefined,
      }))}
      empty={t("No earnings in the last 30 days.", "গত ৩০ দিনে কোনো আয় নেই।")}
      nameWidth={104}
      textWidth={82}
      onRetry={reload}
    />
  );
}

/** The backend has no totals by status, so this asks for one row of each status and reads the total. */
const useCount = (status: DeliveryStatus) =>
  useApi<DeliveryAnswer[]>(`/transporters/me/deliveries?page=1&limit=1&status=${status}`);

function StatusChart() {
  const { t } = useLanguage();
  const counts = [
    { status: "ASSIGNED", ...useCount("ASSIGNED") },
    { status: "PICKED_UP", ...useCount("PICKED_UP") },
    { status: "IN_TRANSIT", ...useCount("IN_TRANSIT") },
    { status: "DELIVERED", ...useCount("DELIVERED") },
    { status: "FAILED", ...useCount("FAILED") },
  ];

  const items = counts.map(({ status, meta, data }) => {
    const total = meta?.total ?? data?.length ?? 0;
    return { name: t(STATUSES[status].en, STATUSES[status].bn), value: total, text: String(total) };
  });

  return (
    <ChartCard
      title={t("Deliveries by status", "অবস্থা অনুযায়ী ডেলিভারি")}
      note={t("All time", "সব সময়ের")}
      loading={counts.some((count) => count.loading)}
      error={counts.find((count) => count.error)?.error}
      items={items.filter((item) => item.value > 0)}
      empty={t("No deliveries yet.", "এখনো কোনো ডেলিভারি নেই।")}
      nameWidth={84}
      textWidth={36}
      onRetry={() => counts.forEach((count) => count.reload())}
    />
  );
}

export function HomeCharts() {
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <RouteChart />
      <StatusChart />
    </div>
  );
}
