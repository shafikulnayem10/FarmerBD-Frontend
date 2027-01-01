"use client";

import { ErrorState } from "@/components/ErrorState";
import { Card, Figure, Loading, PAGE, UpgradeCard } from "@/features/farmer/AnalyticsParts";
import type { ProductReview, ReviewInsight } from "@/features/farmer/analyticsTypes";
import type { AnalyticsOverview } from "@/features/farmer/dashboardTypes";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

function LatestReview({ productId, productName }: Readonly<{ productId: string; productName: string }>) {
  const { data } = useApi<ProductReview[]>(`/products/${productId}/reviews?limit=1`);
  const review = data?.[0];
  if (!review) return null;

  return (
    <Card title={productName}>
      <p className="text-sm">
        <span aria-label={`${review.rating} / 5`}>{"★".repeat(review.rating)}</span>{" "}
        <span className="font-semibold">{review.reviewer}</span>
      </p>
      {review.comment && <p className="mt-2 break-words text-sm text-muted">{review.comment}</p>}
    </Card>
  );
}

export default function FarmerReviewInsightsPage() {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<ReviewInsight>("/analytics/me/reviews");
  const overview = useApi<AnalyticsOverview>("/analytics/me/overview");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { distribution } = data;
  const top = overview.data?.topProducts[0];

  return (
    <div className={PAGE}>
      <div className="grid grid-cols-2 gap-2">
        <Figure
          label={t("Average", "গড়")}
          value={`★ ${data.average === null ? "—" : data.average.toFixed(1)}`}
          note={`${data.total} ${t("reviews", "রিভিউ")}`}
        />
        {distribution && (
          <Figure
            label={t("5-star", "৫ তারা")}
            value={distribution["5"]}
            note={data.total ? `${Math.round((distribution["5"] / data.total) * 100)}%` : "0%"}
          />
        )}
      </div>

      {distribution ? (
        <Card>
          <ul className="flex flex-col gap-2 text-sm">
            {(["5", "4", "3", "2", "1"] as const).map((stars) => (
              <li key={stars} className="flex justify-between">
                <span aria-label={`${stars} ${t("stars", "তারা")}`} className="text-muted">
                  {"★".repeat(Number(stars))}
                </span>
                <span>{distribution[stars]}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <UpgradeCard />
      )}

      {top && <LatestReview productId={top.productId} productName={top.name} />}
    </div>
  );
}
