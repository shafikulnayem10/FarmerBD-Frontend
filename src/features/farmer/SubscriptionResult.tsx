"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuCheck, LuClock, LuTriangleAlert, LuWallet } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { formatDate } from "@/features/buyer/format";
import { STATUS_LABELS, type MySubscription, type Subscription } from "@/features/farmer/subscription";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";
import { usePolling } from "@/lib/usePolling";

function Checking() {
  const { t } = useLanguage();
  return (
    <SkeletonGroup label={t("Checking your payment...", "পেমেন্ট যাচাই হচ্ছে...")}>
      <Skeleton className="h-40" />
    </SkeletonGroup>
  );
}

function PlansLink({ secondary = false }: Readonly<{ secondary?: boolean }>) {
  const { t } = useLanguage();
  return (
    <Link href="/farmer/subscription" className={buttonClass({ variant: secondary ? "secondary" : "primary", className: "min-w-45" })}>
      {t("Back to plans", "প্ল্যানে ফিরে যান")}
    </Link>
  );
}

function ActivePlan({ id }: Readonly<{ id: string }>) {
  const { t, lang } = useLanguage();
  const { data, error, reload } = useApi<MySubscription>("/subscriptions/me");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Checking />;

  const paid = [data.current, ...data.upcoming].find((item) => item?.id === id) ?? data.current;
  if (!paid) {
    return <EmptyState tone="info" icon={<LuWallet aria-hidden />} title={t("Premium is not active", "প্রিমিয়াম চালু নেই")} action={<PlansLink />} />;
  }
  const later = data.upcoming.some((item) => item.id === paid.id);

  return (
    <EmptyState
      tone="warning"
      icon={<LuCheck className="text-primary" aria-hidden />}
      title={later ? t("Premium is booked", "প্রিমিয়াম বুক হয়েছে") : t("Premium is active", "প্রিমিয়াম চালু হয়েছে")}
      message={`${t(`Valid for ${paid.durationDays} days`, `${paid.durationDays} দিনের জন্য`)} · ${formatMoney(paid.price)}`}
      action={
        <>
          {later && paid.startsAt && (
            <p className="text-sm text-muted">
              {t("Starts on", "শুরু হবে")} {formatDate(paid.startsAt, lang)}
            </p>
          )}
          {paid.expiresAt && (
            <p className="text-sm text-muted">
              {t("Until", "মেয়াদ")} {formatDate(paid.expiresAt, lang)}
            </p>
          )}
          <Link href="/farmer/analytics/premium" className={buttonClass({ className: "mt-4 min-w-45" })}>
            {t("Open premium analytics", "প্রিমিয়াম বিশ্লেষণ খুলুন")}
          </Link>
        </>
      }
    />
  );
}

export function SubscriptionResult() {
  const { t } = useLanguage();
  const id = useSearchParams().get("subscription");
  const history = useApi<Subscription[]>("/subscriptions/me/history?limit=50");
  const target = id ? history.data?.find((item) => item.id === id) : history.data?.[0];
  const pending = target?.status === "PENDING_PAYMENT";
  const polling = usePolling(pending && !history.loading, history.reload);

  if (history.error) return <ErrorState message={history.error} onRetry={history.reload} />;
  if (!history.data) return <Checking />;

  if (!target) {
    return (
      <EmptyState
        tone="info"
        icon={<LuWallet aria-hidden />}
        title={t("No subscription payment found", "কোনো সাবস্ক্রিপশন পেমেন্ট পাওয়া যায়নি")}
        action={<PlansLink />}
      />
    );
  }

  if (target.status === "ACTIVE") return <ActivePlan id={target.id} />;

  if (pending) {
    return (
      <div aria-live="polite">
        <EmptyState
          tone="info"
          icon={<LuClock aria-hidden />}
          title={
            polling.stopped
              ? t("Payment not confirmed yet", "পেমেন্ট এখনো নিশ্চিত হয়নি")
              : t("Waiting for payment confirmation", "পেমেন্ট নিশ্চিত হওয়ার অপেক্ষা")
          }
          message={t(
            "If you did not finish paying, go back to the plans and try again.",
            "পেমেন্ট শেষ না করে থাকলে প্ল্যানে ফিরে আবার চেষ্টা করুন।",
          )}
          action={
            <>
              {polling.stopped && (
                <Button
                  className="min-w-45"
                  onClick={() => {
                    polling.restart();
                    history.reload();
                  }}
                >
                  {t("Check again", "আবার দেখুন")}
                </Button>
              )}
              <PlansLink secondary />
            </>
          }
        />
      </div>
    );
  }

  const status = STATUS_LABELS[target.status];
  return (
    <EmptyState
      tone="danger"
      icon={<LuTriangleAlert aria-hidden />}
      title={t(status.en, status.bn)}
      message={t("This subscription is not active.", "এই সাবস্ক্রিপশনটি চালু নেই।")}
      action={<PlansLink />}
    />
  );
}
