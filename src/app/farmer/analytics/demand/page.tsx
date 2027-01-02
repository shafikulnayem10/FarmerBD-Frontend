"use client";

import { useState } from "react";
import { ErrorState } from "@/components/ErrorState";
import { Card, Chips, Loading, PAGE, PremiumLock, BarChart, useDemandLabel, useMonthNames } from "@/features/farmer/AnalyticsParts";
import type { DemandInsight, SeasonInsight } from "@/features/farmer/analyticsTypes";
import type { FarmerProduct } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { categoryNameBn } from "@/features/buyer/format";

function Seasonality({ categoryId, name }: Readonly<{ categoryId: string; name: string }>) {
  const { t } = useLanguage();
  const months = useMonthNames();
  const { data, error, reload } = useApi<SeasonInsight>(`/analytics/me/seasonality?categoryId=${categoryId}`);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  const category = data?.category;
  if (!category) return null;
  const values = new Map(category.index?.map((row) => [row.month, row.index ?? 0]));

  return (
    <Card title={`${t("Seasonality", "মৌসুম")} · ${name}`}>
      {category.status === "OK" ? (
        <BarChart
          highlight="all"
          labelEvery={2}
          bars={months.map((label, index) => {
            const value = values.get(index + 1) ?? 0;
            return { label, value, text: String(value) };
          })}
        />
      ) : (
        <p className="text-sm text-muted">
          {t("Needs 12 months of data. Months so far:", "১২ মাসের তথ্য লাগবে। এখন পর্যন্ত মাস:")} {category.monthsOfData}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">{t("Based on FarmerBD data only", "শুধু FarmerBD-এর তথ্য অনুযায়ী")}</p>
    </Card>
  );
}

export default function FarmerDemandPage() {
  const { t } = useLanguage();
  const demandLabel = useDemandLabel();
  const [days, setDays] = useState(30);
  const demand = useApi<DemandInsight>(`/analytics/me/demand?window=${days}`);
  const mine = useApi<FarmerProduct[]>("/farmers/me/products?limit=50");
  const categories = useApi<{ id: string; name: string; slug: string }[]>("/categories");

  if (demand.code === "PREMIUM_REQUIRED") {
    return (
      <div className={PAGE}>
        <PremiumLock />
      </div>
    );
  }
  if (demand.error) return <ErrorState message={demand.error} onRetry={demand.reload} />;
  if (!demand.data) return <Loading />;

  const ranked = [...demand.data.products].sort((a, b) => b.demandQuantity - a.demandQuantity);
  const categoryId = mine.data?.find((product) => product.id === ranked[0]?.productId)?.categoryId;
  const category = categories.data?.find((item) => item.id === categoryId);

  return (
    <div className={PAGE}>
      <Chips
        label={t("Period", "সময়কাল")}
        value={days}
        onChange={setDays}
        options={[
          { value: 30, label: t("30 days", "৩০ দিন") },
          { value: 90, label: t("90 days", "৯০ দিন") },
        ]}
      />

      <Card title={t("Demand by product", "পণ্য অনুযায়ী চাহিদা")}>
        {ranked.length === 0 && <p className="text-sm text-muted">{t("No products yet.", "এখনো কোনো পণ্য নেই।")}</p>}
        <ul aria-busy={demand.loading || undefined} className={`flex flex-col gap-2 text-sm ${demand.loading ? "opacity-50" : ""}`}>
          {ranked.map((product) => (
            <li key={product.productId} className="flex justify-between gap-3">
              <span className="min-w-0 text-muted">{product.name}</span>
              <span className="shrink-0">{demandLabel(product.demandClass)}</span>
            </li>
          ))}
        </ul>
      </Card>

      {category && <Seasonality categoryId={category.id} name={t(category.name, categoryNameBn(category))} />}
    </div>
  );
}
