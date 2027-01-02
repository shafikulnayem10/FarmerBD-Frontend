"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LuCheck, LuTriangleAlert, LuWallet } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatMoney } from "@/features/buyer/format";
import type { CheckoutGroup, CheckoutResult } from "@/features/buyer/types";
import { usePay } from "@/features/buyer/usePay";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { usePolling } from "@/lib/usePolling";

function Loading() {
  const { t } = useLanguage();
  return (
    <SkeletonGroup label={t("Checking your payment...", "পেমেন্ট যাচাই হচ্ছে...")}>
      <Skeleton className="h-60" />
    </SkeletonGroup>
  );
}

function OrdersLink({ main = false }: Readonly<{ main?: boolean }>) {
  const { t } = useLanguage();
  return (
    <Link href="/orders" className={buttonClass({ variant: main ? "primary" : "ghost", className: "min-w-45" })}>
      {t("View my orders", "আমার অর্ডার দেখুন")}
    </Link>
  );
}

/** Shows what the backend says about the payment. The address of this page proves nothing. */
function GroupResult({ groupId }: Readonly<{ groupId: string }>) {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useApi<CheckoutResult>(`/checkout-groups/${groupId}`);
  const retry = usePay(groupId, reload);

  const status = data?.checkoutGroup.paymentStatus;
  const waiting = status === "PENDING" && data?.payment?.status === "INITIATED" && !data.payment.onHold;
  const polling = usePolling(waiting && !loading, reload, 5);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { groupNumber, grandTotal } = data.checkoutGroup;
  const payButton = (main: boolean) => (
    <>
      {retry.error && (
        <p role="alert" className="text-sm text-danger">
          {retry.error}
        </p>
      )}
      <Button variant={main ? "primary" : "secondary"} loading={retry.busy} onClick={retry.pay} className="min-w-45">
        {t("Try payment again", "আবার পেমেন্ট করুন")}
      </Button>
    </>
  );

  if (status === "PAID") {
    return (
      <EmptyState
        size="small"
        icon={<LuCheck aria-hidden />}
        title={t("Payment received", "পেমেন্ট পাওয়া গেছে")}
        message={`${formatMoney(grandTotal)} · ${groupNumber}`}
        action={<OrdersLink main />}
      />
    );
  }

  if (data.payment?.onHold) {
    return (
      <EmptyState
        size="small"
        tone="warning"
        icon={<LuWallet aria-hidden />}
        title={t("Payment under review", "পেমেন্ট যাচাই হচ্ছে")}
        message={t("You do not need to pay again.", "আবার পে করতে হবে না।")}
        action={<OrdersLink main />}
      />
    );
  }

  if (status !== "PENDING") {
    return (
      <EmptyState
        size="small"
        tone="danger"
        icon={<LuTriangleAlert aria-hidden />}
        title={t("Payment failed", "পেমেন্ট ব্যর্থ")}
        message={t(
          "The payment was not completed, so the order is cancelled.",
          "পেমেন্ট সম্পন্ন হয়নি, তাই অর্ডারটি বাতিল হয়েছে।",
        )}
        action={<OrdersLink main />}
      />
    );
  }

  if (!waiting) {
    return (
      <EmptyState
        size="small"
        tone="danger"
        icon={<LuTriangleAlert aria-hidden />}
        title={t("Payment failed", "পেমেন্ট ব্যর্থ")}
        message={t(
          "Your order is held for 30 minutes. You can try again.",
          "আপনার অর্ডার ৩০ মিনিট ধরে রাখা হবে। আবার চেষ্টা করতে পারেন।",
        )}
        action={
          <>
            {payButton(true)}
            <OrdersLink />
          </>
        }
      />
    );
  }

  if (!polling.stopped) {
    return (
      <EmptyState
        size="small"
        tone="info"
        icon={<LuWallet aria-hidden />}
        title={t("Confirming your payment…", "আপনার পেমেন্ট নিশ্চিত করা হচ্ছে…")}
        message={t(
          "This usually takes a few seconds. Please don’t close this page.",
          "সাধারণত কয়েক সেকেন্ড লাগে। এই পেজটি বন্ধ করবেন না।",
        )}
      />
    );
  }

  return (
    <EmptyState
      size="small"
      tone="warning"
      icon={<LuWallet aria-hidden />}
      title={t("Still checking", "এখনো যাচাই হচ্ছে")}
      message={t(
        "We could not confirm the payment yet. If you did not finish paying, try the payment again.",
        "পেমেন্ট এখনো নিশ্চিত করা যায়নি। পেমেন্ট শেষ না করে থাকলে আবার পেমেন্ট করুন।",
      )}
      action={
        <>
          <Button
            className="min-w-45"
            onClick={() => {
              polling.restart();
              reload();
            }}
          >
            {t("Check again", "আবার দেখুন")}
          </Button>
          {payButton(false)}
          <OrdersLink />
        </>
      }
    />
  );
}

/** The backend sends the buyer back with the checkout number, but the API needs the id. */
function FindGroup({ number }: Readonly<{ number: string | null }>) {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<CheckoutGroup[]>("/buyers/me/checkout-groups?limit=50");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  // Without a number the newest online payment is shown.
  const group = data.find((item) => (number ? item.groupNumber === number : item.paymentMethod !== "CASH_ON_DELIVERY"));
  if (group) return <GroupResult groupId={group.id} />;
  return (
    <EmptyState
      size="small"
      tone="info"
      icon={<LuWallet aria-hidden />}
      title={t("No payment found", "কোনো পেমেন্ট পাওয়া যায়নি")}
      action={<OrdersLink main />}
    />
  );
}

function Result() {
  const query = useSearchParams();
  const id = query.get("id");
  return id ? <GroupResult groupId={encodeURIComponent(id)} /> : <FindGroup number={query.get("group")} />;
}

export function PaymentResult() {
  const { t } = useLanguage();
  return (
    <BuyerShell title={{ en: "Payment result", bn: "পেমেন্টের ফলাফল" }} backHref="/orders" desktopTitle={false}>
      <div className="mx-auto flex max-w-[480px] flex-col gap-3 md:rounded-card md:border md:border-border md:bg-white md:p-6">
        <h1 className="hidden text-[28px] font-bold md:block">{t("Payment result", "পেমেন্টের ফলাফল")}</h1>
        <div aria-live="polite">
          <Suspense>
            <Result />
          </Suspense>
        </div>
      </div>
    </BuyerShell>
  );
}
