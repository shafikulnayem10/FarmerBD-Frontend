"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { Button, buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Textarea } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { StarInput } from "@/features/buyer/Stars";
import type { BuyerOrder, ReviewableItem } from "@/features/buyer/types";
import { useReviewForm } from "@/features/buyer/useReviewForm";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

function ReviewForm({ itemId, title }: Readonly<{ itemId: string; title: string }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const form = useReviewForm({ rating: 0, comment: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = form.check();
    if (!values) return;
    setBusy(true);
    setError("");
    try {
      await api.post("/reviews", { orderItemId: itemId, ...values });
      showToast({ title: t("Review submitted", "রিভিউ জমা হয়েছে") });
      router.push("/account/reviews");
    } catch (reason) {
      setError(errorText(reason, t));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold break-words">{title}</h2>
      <StarInput value={form.rating} error={form.errors.rating} disabled={busy} onChange={form.setRating} />
      <Textarea
        label={t("Comment", "মন্তব্য")}
        placeholder={t("How was the produce?", "পণ্য কেমন ছিল?")}
        maxLength={1000}
        value={form.comment}
        error={form.errors.comment}
        onChange={(event) => form.setComment(event.target.value)}
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="-mx-4 -mb-4 flex justify-center border-t border-border bg-white p-3 md:m-0 md:rounded-card md:border md:p-4">
        <Button type="submit" loading={busy} className="min-w-45">
          {t("Submit review", "রিভিউ জমা দিন")}
        </Button>
      </div>
    </form>
  );
}

export function WriteReview({ orderId, itemId }: Readonly<{ orderId: string; itemId: string }>) {
  const { t } = useLanguage();
  const order = useApi<BuyerOrder>(`/orders/${orderId}`);
  // Only items that this buyer may review now. Reviewed and old items are not in this list.
  const waiting = useApi<ReviewableItem[]>("/buyers/me/reviewable-items?limit=50");

  function content() {
    const error = order.error || waiting.error;
    if (error) {
      return (
        <ErrorState
          message={error}
          onRetry={() => {
            order.reload();
            waiting.reload();
          }}
        />
      );
    }
    if (!order.data || !waiting.data) {
      return (
        <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
          <Skeleton className="h-[26px] w-2/3" />
          <Skeleton className="h-16 w-48" />
          <Skeleton className="h-[112px]" />
        </SkeletonGroup>
      );
    }

    const item = order.data.items.find((entry) => entry.id === itemId);
    if (!item || !waiting.data.some((entry) => entry.orderItemId === itemId)) {
      return (
        <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-white p-6 text-center">
          <p>
            {t(
              "You cannot review this item now. Either you already reviewed it, or more than 90 days have passed.",
              "এই পণ্যে এখন রিভিউ দেওয়া যাবে না। হয় আগেই রিভিউ দিয়েছেন, না হয় ৯০ দিনের বেশি হয়ে গেছে।",
            )}
          </p>
          <Link href="/account/reviews" className={buttonClass()}>
            {t("My reviews", "আমার রিভিউ")}
          </Link>
        </div>
      );
    }
    return <ReviewForm itemId={itemId} title={`${item.productName} · ${order.data.farmName ?? t("Farm", "খামার")}`} />;
  }

  return (
    <BuyerShell title={{ en: "Write review", bn: "রিভিউ লিখুন" }} backHref={`/orders/${orderId}`}>
      <div className="flex max-w-[770px] flex-col gap-3">{content()}</div>
    </BuyerShell>
  );
}
