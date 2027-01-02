"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuCheck } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { usePageTitle } from "@/features/admin/pageTitle";
import { UNITS } from "@/features/farmer/ProductCard";
import { readDelivery, type DeliveryAnswer, type DeliveryStatus } from "@/features/transporter/deliveries";
import { DeliveryReasonDialog } from "@/features/transporter/DeliveryReasonDialog";
import { PastDelivery } from "@/features/transporter/PastDelivery";
import { StopCard } from "@/features/transporter/StopCard";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

const NEXT_STEP: Partial<Record<DeliveryStatus, { status: DeliveryStatus; en: string; bn: string }>> = {
  ASSIGNED: { status: "PICKED_UP", en: "Mark picked up", bn: "পণ্য তুলেছি" },
  PICKED_UP: { status: "IN_TRANSIT", en: "Start trip (in transit)", bn: "যাত্রা শুরু করুন" },
  IN_TRANSIT: { status: "DELIVERED", en: "Mark delivered", bn: "পৌঁছে দিয়েছি" },
};

export function DeliveryView({ id }: Readonly<{ id: string }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const path = `/deliveries/${encodeURIComponent(id)}`;
  const { data, loading, error, reload } = useApi<DeliveryAnswer>(path);
  const [justDelivered, setJustDelivered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [dialog, setDialog] = useState<"decline" | "fail" | null>(null);

  const delivery = data && readDelivery(data);
  const next = delivery && NEXT_STEP[delivery.status]; // empty when the delivery is over
  const showDelivered = justDelivered && delivery?.status === "DELIVERED";
  const isPast = delivery && !next && !showDelivered;
  usePageTitle(delivery ? (isPast ? delivery.orderNumber : `${t("Delivery", "ডেলিভারি")} ${delivery.orderNumber}`) : "");

  /** Sends one change. A 409 means the delivery has already moved on, so the page loads it again. */
  async function send(change: () => Promise<unknown>, onDone: () => void) {
    setBusy(true);
    setFailure("");
    try {
      await change();
      setDialog(null);
      onDone();
    } catch (reason) {
      const failed = reason as ApiError;
      setFailure(failed.message);
      if (failed.status === 409) {
        setDialog(null);
        reload();
      }
    } finally {
      setBusy(false);
    }
  }

  function submitReason(reason: string) {
    if (dialog === "fail") return send(() => api.patch(`${path}/status`, { status: "FAILED", reason }), reload);
    return send(
      () => api.patch(`${path}/decline`, { reason }),
      () => {
        showToast({ title: t("Job declined", "কাজটি ছেড়ে দিয়েছেন"), message: delivery?.orderNumber });
        router.replace("/transporter/jobs");
      },
    );
  }

  if (error) {
    return (
      <ErrorState message={error} onRetry={reload}>
        <Link href="/transporter/jobs" className="flex min-h-11 items-center font-semibold text-primary">
          {t("Available jobs", "খালি কাজ")}
        </Link>
      </ErrorState>
    );
  }
  if (!delivery) {
    return (
      <SkeletonGroup label={t("Loading delivery...", "ডেলিভারি লোড হচ্ছে...")} className="flex max-w-[720px] flex-col gap-3">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-20" />
      </SkeletonGroup>
    );
  }

  if (showDelivered) {
    const fare = delivery.fare === null ? "" : formatMoney(delivery.fare);
    return (
      <EmptyState
        icon={<LuCheck aria-hidden />}
        title={t("Delivered!", "পৌঁছে দিয়েছেন!")}
        message={
          fare
            ? t(`You earned ${fare} for ${delivery.orderNumber}.`, `${delivery.orderNumber} থেকে আপনার আয় ${fare}।`)
            : delivery.orderNumber
        }
        action={
          <>
            <Link href="/transporter/jobs" className={buttonClass({ className: "w-full" })}>
              {t("Find next job", "পরের কাজ খুঁজুন")}
            </Link>
            <Link href="/transporter/earnings" className={buttonClass({ variant: "ghost", className: "w-full" })}>
              {t("See earnings", "আয় দেখুন")}
            </Link>
          </>
        }
      />
    );
  }

  if (!next) return <PastDelivery delivery={delivery} />;

  const waiting = busy || loading;
  const summary = [
    delivery.distanceKm !== null && `${delivery.distanceKm} ${t("km", "কিমি")}`,
    delivery.fare !== null && formatMoney(delivery.fare),
  ].filter(Boolean);

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_200px] lg:grid-cols-[minmax(0,1fr)_312px]">
      {/* The space at the bottom keeps the last card above the fixed buttons on a phone. */}
      <div className="flex min-w-0 flex-col gap-3 pb-28 md:pb-0">
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <CodeBadge status={delivery.status} />
          {summary.join(" · ")}
        </div>

        {failure && !dialog && (
          <p role="alert" className="rounded-control bg-danger-soft px-3 py-3 text-sm text-danger">
            {failure}
          </p>
        )}

        <StopCard label={t("Pickup", "পিকআপ")} stop={delivery.pickup} />
        <StopCard label={t("Drop", "পৌঁছানো")} stop={delivery.drop} />

        <section className="flex flex-col gap-2 rounded-card border border-border bg-white p-3 text-sm">
          {delivery.items.map((item, index) => (
            <p key={index} className="flex justify-between gap-3">
              <span className="min-w-0 break-words text-muted">{item.productName}</span>
              <span className="shrink-0">
                {Number(item.quantity)} {UNITS[item.unit] ? t(UNITS[item.unit].en, UNITS[item.unit].bn) : item.unit}
              </span>
            </p>
          ))}
          {delivery.payment === "cash" && (
            <p className="flex justify-between gap-3 text-base font-bold">
              <span>{t("Collect cash", "নগদ নিন")}</span>
              <span className="shrink-0">{delivery.total === null ? "—" : formatMoney(delivery.total)}</span>
            </p>
          )}
          {delivery.payment === "paid" && (
            <p className="font-semibold text-primary">{t("Paid online. Do not collect cash.", "অনলাইনে পরিশোধিত। নগদ নেবেন না।")}</p>
          )}
        </section>
      </div>

      {/* The side space of the second button keeps it clear of the floating assistant button on a phone. */}
      <div className="fixed inset-x-0 bottom-16 z-10 flex flex-col gap-3 border-t border-border bg-white p-3 md:sticky md:bottom-auto md:top-6 md:rounded-card md:border">
        <Button
          loading={waiting && !dialog}
          disabled={waiting}
          onClick={() =>
            send(
              () => api.patch(`${path}/status`, { status: next.status }),
              () => {
                setJustDelivered(next.status === "DELIVERED");
                reload();
              },
            )
          }
          className="w-full"
        >
          {t(next.en, next.bn)}
        </Button>
        <div className="px-16 md:px-0">
          <Button
            variant="ghost"
            disabled={waiting}
            onClick={() => {
              setFailure("");
              setDialog(delivery.status === "ASSIGNED" ? "decline" : "fail");
            }}
            className="w-full"
          >
            {delivery.status === "ASSIGNED" ? t("Decline job", "কাজটি ছেড়ে দিন") : t("Report failure", "ব্যর্থতা জানান")}
          </Button>
        </div>
      </div>

      {dialog && (
        <DeliveryReasonDialog
          kind={dialog}
          busy={busy}
          error={failure}
          onSubmit={submitReason}
          onClose={() => {
            setFailure("");
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}
