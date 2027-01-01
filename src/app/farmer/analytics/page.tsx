"use client";

import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Card, Figure, Loading, PAGE, UpgradeCard, BarChart, useMonthNames } from "@/features/farmer/AnalyticsParts";
import type { InventoryInsight, SalesInsight } from "@/features/farmer/analyticsTypes";
import type { AnalyticsOverview } from "@/features/farmer/dashboardTypes";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

function WeeklySales() {
  const { t } = useLanguage();
  const months = useMonthNames();
  const { data, error, reload } = useApi<SalesInsight>("/analytics/me/sales?groupBy=week");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <Card title={t("Sales — last 30 days", "বিক্রি — গত ৩০ দিন")}>
      {data.series.length === 0 ? (
        <p className="text-sm text-muted">{t("No completed sales yet.", "এখনো কোনো সম্পন্ন বিক্রি নেই।")}</p>
      ) : (
        <BarChart
          bars={data.series.map((week) => ({
            label: `${Number(week.bucket.slice(8, 10))} ${months[Number(week.bucket.slice(5, 7)) - 1]}`,
            value: week.revenue,
            text: formatMoney(week.revenue, { whole: true }),
          }))}
        />
      )}
      <p className="mt-2 text-xs text-muted">{t("Based on your FarmerBD sales", "আপনার FarmerBD বিক্রি অনুযায়ী")}</p>
    </Card>
  );
}

function LowStock() {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<InventoryInsight>("/analytics/me/inventory");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;
  const low = data.products.filter((product) => product.flags.includes("LOW_STOCK"));

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">{t("Low stock", "স্টক কম")}</h2>
      {low.length === 0 && (
        <Card>
          <p className="text-sm text-muted">{t("No product is low on stock.", "কোনো পণ্যের স্টক কম নেই।")}</p>
        </Card>
      )}
      {low.map((product) => (
        <Link
          key={product.productId}
          href={`/farmer/products/${product.productId}`}
          className="flex min-h-11 items-center justify-between gap-3 rounded-card border border-border bg-white p-3 hover:border-primary"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{product.name}</span>
            <span className="block text-xs text-muted">
              {product.stock} {product.unit} {t("left", "বাকি")}
            </span>
          </span>
          <span className="rounded-full bg-sun-soft px-2 py-1 text-[11px] font-bold text-warning">{t("LOW", "কম")}</span>
        </Link>
      ))}
    </section>
  );
}

export default function FarmerAnalyticsPage() {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<AnalyticsOverview>("/analytics/me/overview");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const premium = data.tier === "PREMIUM";

  return (
    <div className={PAGE}>
      <div className="grid grid-cols-2 gap-2">
        <Figure
          label={t("Sales, 30 days", "৩০ দিনের বিক্রি")}
          value={formatMoney(data.sales.revenue, { whole: true })}
          note={`${data.sales.orders} ${t("orders", "অর্ডার")}`}
        />
        <Link href="/farmer/analytics/reviews" className="rounded-card">
          <Figure
            label={t("Avg rating", "গড় রেটিং")}
            value={`★ ${data.rating.average === null ? "—" : data.rating.average.toFixed(1)}`}
            note={`${data.rating.count} ${t("reviews", "রিভিউ")} ›`}
          />
        </Link>
      </div>
      {premium && <WeeklySales />}
      <LowStock />
      {premium ? (
        <div className="flex justify-center">
          <Link href="/farmer/analytics/premium" className={buttonClass()}>
            {t("See Premium analytics", "প্রিমিয়াম বিশ্লেষণ দেখুন")}
          </Link>
        </div>
      ) : (
        <UpgradeCard />
      )}
    </div>
  );
}
