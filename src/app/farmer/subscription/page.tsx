"use client";

import { useEffect, useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/features/buyer/format";
import {
  featureText,
  planName,
  STATUS_LABELS,
  type MySubscription,
  type Plan,
  type Purchase,
  type Subscription,
} from "@/features/farmer/subscription";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

function History() {
  const { t, lang } = useLanguage();
  const { data, error, reload } = useApi<Subscription[]>("/subscriptions/me/history?limit=50");

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">{t("History", "ইতিহাস")}</h2>
      {error && <ErrorState message={error} onRetry={reload} />}
      {!error && !data && (
        <SkeletonGroup label={t("Loading history...", "ইতিহাস লোড হচ্ছে...")}>
          <Skeleton className="h-16" />
        </SkeletonGroup>
      )}
      {data?.length === 0 && (
        <p className="rounded-card border border-border bg-white p-3 text-sm text-muted">
          {t("No previous subscriptions", "আগের কোনো সাবস্ক্রিপশন নেই")}
        </p>
      )}
      {data?.map((item) => {
        const status = STATUS_LABELS[item.status];
        return (
          <div key={item.id} className="rounded-card border border-border bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0 text-sm font-semibold">{planName(item.plan, lang)}</span>
              <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
            </div>
            <p className="mt-1 text-xs text-muted">
              {item.startsAt && item.expiresAt
                ? `${formatDate(item.startsAt, lang)} – ${formatDate(item.expiresAt, lang)}`
                : formatDate(item.createdAt, lang)}
              {" · "}
              {item.source === "ADMIN_GRANT" ? t("Free grant", "বিনামূল্যে দেওয়া") : formatMoney(item.price)}
            </p>
          </div>
        );
      })}
    </section>
  );
}

export default function FarmerSubscriptionPage() {
  const { t, lang } = useLanguage();
  const me = useApi<MySubscription>("/subscriptions/me");
  const plans = useApi<Plan[]>("/subscriptions/plans");
  const [buying, setBuying] = useState("");
  const [failure, setFailure] = useState("");
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setBuying("");
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  async function buy(planId: string) {
    setBuying(planId);
    setFailure("");
    try {
      const { data } = await api.post<Purchase>("/subscriptions", { planId });
      if (data.payment.gatewayUrl) {
        window.location.assign(data.payment.gatewayUrl);
        return;
      }
      setFailure(
        data.payment.failureReason ??
          t("Could not start the payment. Please try again.", "পেমেন্ট শুরু করা যায়নি। আবার চেষ্টা করুন।"),
      );
    } catch (error) {
      setFailure((error as ApiError).message);
    }
    setBuying("");
    setTries((count) => count + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const loadError = me.error || plans.error;
  if (loadError) {
    return (
      <ErrorState
        message={loadError}
        onRetry={() => {
          me.reload();
          plans.reload();
        }}
      />
    );
  }
  if (!me.data || !plans.data) {
    return (
      <SkeletonGroup label={t("Loading plans...", "প্ল্যান লোড হচ্ছে...")}>
        <Skeleton className="h-36" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </SkeletonGroup>
    );
  }

  const { tier, current, upcoming } = me.data;

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3">
      {failure && (
        <p role="alert" className="flex items-start gap-2 rounded-card bg-sun-soft p-3 text-sm">
          <LuTriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
          {failure}
        </p>
      )}

      {plans.data.length === 0 && (
        <p className="text-sm text-muted">{t("No plans available right now.", "এখন কোনো প্ল্যান নেই।")}</p>
      )}

      {plans.data.map((plan) => {
        const isCurrent = tier === "FREE" ? plan.tier === "FREE" : current?.plan.id === plan.id;
        const days = plan.durationDays;
        return (
          <section key={plan.id} className="rounded-card border border-border bg-white p-4">
            <h2 className="text-lg font-bold">{planName(plan, lang)}</h2>
            <p className="text-2xl font-bold text-primary">
              {formatMoney(plan.priceBdt, { whole: Number.isInteger(plan.priceBdt) })}
            </p>
            <p className="mt-1 text-sm text-muted">{plan.features.map((item) => featureText(item, lang)).join(" · ")}</p>
            {isCurrent && (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                <StatusBadge tone="primary">{t("CURRENT PLAN", "বর্তমান প্ল্যান")}</StatusBadge>
                {current?.expiresAt && (
                  <span>
                    {t("Until", "মেয়াদ")} {formatDate(current.expiresAt, lang)}
                  </span>
                )}
              </p>
            )}
            {plan.tier === "PREMIUM" && days && (
              <div className="mt-3 flex justify-center">
                <Button
                  className="min-w-45"
                  loading={buying === plan.id}
                  disabled={Boolean(buying)}
                  onClick={() => buy(plan.id)}
                >
                  {days === 365 ? t("Buy 1 year", "১ বছর কিনুন") : t(`Buy ${days} days`, `${days} দিন কিনুন`)}
                </Button>
              </div>
            )}
          </section>
        );
      })}

      {upcoming.map((item) => (
        <p key={item.id} className="rounded-card bg-primary-soft p-3 text-sm">
          {t("Next plan", "পরের প্ল্যান")}: {planName(item.plan, lang)}
          {item.startsAt && ` · ${formatDate(item.startsAt, lang)}`}
        </p>
      ))}

      <History key={tries} />
    </div>
  );
}
