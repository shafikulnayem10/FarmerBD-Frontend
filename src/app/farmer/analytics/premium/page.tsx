"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Card, Chips, Loading, PAGE, PremiumLock, BarChart, useDemandLabel, useMonthNames } from "@/features/farmer/AnalyticsParts";
import type { PriceTrend, ProductInsight, Recommendations, SalesInsight } from "@/features/farmer/analyticsTypes";
import type { FarmerProduct } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

function monthsBack(today: string, count: number) {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  return Array.from({ length: count }, (_, index) => {
    const total = year * 12 + month - count + index;
    return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
  });
}

function PriceCard({ product }: Readonly<{ product: FarmerProduct }>) {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<PriceTrend>(
    `/analytics/me/price-trends?categoryId=${product.categoryId}&unit=${product.unit}`,
  );

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;
  const mine = data.yourProducts.find((row) => row.productId === product.id);

  return (
    <Card title={`${t("Price trend", "দামের ধারা")} · ${product.name} / ${product.unit}`}>
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{t("Your price", "আপনার দাম")}</dt>
          <dd>{formatMoney(mine?.price ?? product.pricePerUnit)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{t("FarmerBD median", "FarmerBD-এর মধ্যক দাম")}</dt>
          <dd className="text-right">
            {data.latestMedianPrice === null ? t("Not enough data", "যথেষ্ট তথ্য নেই") : formatMoney(data.latestMedianPrice)}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

function Advice() {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<Recommendations>("/analytics/me/recommendations");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <section className="rounded-card border border-border bg-primary-soft p-3 md:p-4">
      <h2 className="text-sm font-bold text-primary">{t("Recommendation", "পরামর্শ")}</h2>
      {data.recommendations.length === 0 ? (
        <p className="mt-2 text-sm">{t("No suggestion right now.", "এখন কোনো পরামর্শ নেই।")}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {data.recommendations.slice(0, 3).map((item) => (
            <li key={`${item.ruleId}-${item.productId}`}>
              <span className="font-semibold">{item.productName}:</span> {t(item.message, item.messageBn.replace("minimum order", "সর্বনিম্ন অর্ডার"))}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">
        {t("Based on past FarmerBD data only; not a guarantee.", "শুধু FarmerBD-এর আগের তথ্যের ভিত্তিতে; নিশ্চয়তা নয়।")}
      </p>
    </section>
  );
}

export default function PremiumAnalyticsPage() {
  const { t } = useLanguage();
  const monthNames = useMonthNames();
  const demandLabel = useDemandLabel();
  const [range, setRange] = useState(12);
  const [today] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()));
  const months = monthsBack(today, range);

  const sales = useApi<SalesInsight>(`/analytics/me/sales?from=${months[0]}-01&to=${today}&groupBy=month`);
  const ranking = useApi<ProductInsight>("/analytics/me/products?sort=revenue");
  const mine = useApi<FarmerProduct[]>("/farmers/me/products?limit=50");

  if (sales.code === "PREMIUM_REQUIRED") {
    return (
      <div className={PAGE}>
        <PremiumLock />
      </div>
    );
  }
  if (sales.error) return <ErrorState message={sales.error} onRetry={sales.reload} />;
  if (!sales.data) return <Loading />;

  const byMonth = new Map(sales.data.series.map((row) => [row.bucket.slice(0, 7), row.revenue]));
  const top = ranking.data?.products.slice(0, 3) ?? [];
  const topProduct = mine.data?.find((product) => product.id === top[0]?.productId);
  const labelEvery = range === 24 ? 4 : range === 12 ? 2 : 1;

  return (
    <div className={PAGE}>
      <Chips
        label={t("Period", "সময়কাল")}
        value={range}
        onChange={setRange}
        options={[
          { value: 3, label: t("3 months", "৩ মাস") },
          { value: 12, label: t("12 months", "১২ মাস") },
          { value: 24, label: t("24 months", "২৪ মাস") },
        ]}
      />

      <Card title={t("Monthly sales", "মাসিক বিক্রি")}>
        <div aria-busy={sales.loading || undefined} className={sales.loading ? "opacity-50" : ""}>
          <BarChart
            labelEvery={labelEvery}
            bars={months.map((month) => {
              const value = byMonth.get(month) ?? 0;
              return { label: monthNames[Number(month.slice(5, 7)) - 1], value, text: formatMoney(value, { whole: true }) };
            })}
          />
        </div>
        <p className="mt-2 text-xs text-muted">{t("Based on your FarmerBD sales", "আপনার FarmerBD বিক্রি অনুযায়ী")}</p>
      </Card>

      {ranking.error && <ErrorState message={ranking.error} onRetry={ranking.reload} />}
      {ranking.data && (
        <Card title={t("Top products", "সেরা পণ্য")}>
          {top.length === 0 && <p className="text-sm text-muted">{t("No products yet.", "এখনো কোনো পণ্য নেই।")}</p>}
          <ol className="flex flex-col gap-2 text-sm">
            {top.map((product, index) => (
              <li key={product.productId} className="flex justify-between gap-3">
                <span className="min-w-0 text-muted">
                  {index + 1}. {product.name} · {demandLabel(product.demandClass)} {t("demand", "চাহিদা")}
                </span>
                <span className="shrink-0">{formatMoney(product.revenue, { whole: true })}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {topProduct && <PriceCard product={topProduct} />}
      <Advice />

      <div className="flex justify-center">
        <Link href="/farmer/analytics/demand" className={buttonClass({ variant: "secondary" })}>
          {t("Demand and seasonality", "চাহিদা ও মৌসুম")}
        </Link>
      </div>
    </div>
  );
}
