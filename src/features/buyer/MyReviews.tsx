"use client";

import Link from "next/link";
import { useState } from "react";
import { LuLeaf } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ErrorState } from "@/components/ErrorState";
import { Textarea } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { StarInput, Stars } from "@/features/buyer/Stars";
import type { MyReview, ReviewableItem } from "@/features/buyer/types";
import { useReviewForm } from "@/features/buyer/useReviewForm";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const CARD = "rounded-card border border-border bg-white p-3";
const EDIT_TIME = 30 * 24 * 60 * 60 * 1000; // the backend allows changes for 30 days

interface ReviewCardProps {
  review: MyReview;
  /** The time when the page opened */
  now: number;
  onChanged: () => void;
}

function ReviewCard({ review, now, onChanged }: Readonly<ReviewCardProps>) {
  const { t } = useLanguage();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const form = useReviewForm({ rating: review.rating, comment: review.comment ?? "" });

  const name = review.productName ?? t("Product", "পণ্য");
  const hidden = review.status === "HIDDEN";
  const canEdit = !hidden && now - new Date(review.createdAt).getTime() < EDIT_TIME;

  function open(which: "edit" | "delete") {
    setError("");
    form.setRating(review.rating);
    form.setComment(review.comment ?? "");
    setDialog(which);
  }

  async function run(change: () => Promise<unknown>, done: string) {
    setBusy(true);
    setError("");
    try {
      await change();
      setDialog(null);
      showToast({ title: done });
      onChanged();
    } catch (reason) {
      setError(errorText(reason, t));
    } finally {
      setBusy(false);
    }
  }

  function save() {
    const values = form.check();
    if (values) void run(() => api.patch(`/reviews/${review.id}`, values), t("Review saved", "রিভিউ সেভ হয়েছে"));
  }

  return (
    <li className={`${CARD} flex flex-col gap-2`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-sm font-semibold break-words">
          {name} <Stars rating={review.rating} />
        </h3>
        {hidden && <StatusBadge tone="danger">{t("HIDDEN BY ADMIN", "অ্যাডমিন লুকিয়েছেন")}</StatusBadge>}
      </div>
      {review.comment && <p className="text-sm break-words text-muted">{review.comment}</p>}
      <div className="flex gap-2">
        {canEdit && (
          <Button variant="ghost" size="small" aria-label={`${t("Edit", "সম্পাদনা")}: ${name}`} onClick={() => open("edit")}>
            {t("Edit", "সম্পাদনা")}
          </Button>
        )}
        <Button variant="ghost" size="small" aria-label={`${t("Delete", "মুছুন")}: ${name}`} onClick={() => open("delete")}>
          {t("Delete", "মুছুন")}
        </Button>
      </div>

      <Modal open={dialog === "edit"} title={t("Edit review", "রিভিউ সম্পাদনা")} busy={busy} onClose={() => setDialog(null)}>
        <p className="text-sm text-muted">{name}</p>
        {dialog === "edit" && (
          <StarInput value={form.rating} error={form.errors.rating} disabled={busy} onChange={form.setRating} />
        )}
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
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => setDialog(null)}>
            {t("Cancel", "বাতিল")}
          </Button>
          <Button className="flex-1" loading={busy} onClick={save}>
            {t("Save review", "রিভিউ সেভ করুন")}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={dialog === "delete"}
        title={t("Delete your review?", "আপনার রিভিউ মুছবেন?")}
        message={`${name} · ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`}
        confirmLabel={t("Delete", "মুছুন")}
        danger
        busy={busy}
        error={error}
        onConfirm={() => void run(() => api.delete(`/reviews/${review.id}`), t("Review deleted", "রিভিউ মুছে ফেলা হয়েছে"))}
        onCancel={() => setDialog(null)}
      />
    </li>
  );
}

export function MyReviews() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [now] = useState(() => Date.now());
  const waiting = useApi<ReviewableItem[]>("/buyers/me/reviewable-items?limit=50");
  const reviews = useApi<MyReview[]>(`/buyers/me/reviews?limit=10&page=${page}`);

  function reloadAll() {
    waiting.reload(); // a deleted review can be written again
    // The last review of a page was deleted: show the page before.
    if (reviews.data?.length === 1 && page > 1) setPage(page - 1);
    else reviews.reload();
  }

  function content() {
    const error = waiting.error || reviews.error;
    if (error) return <ErrorState message={error} onRetry={reloadAll} />;
    if (!waiting.data || !reviews.data) {
      return (
        <SkeletonGroup label={t("Loading reviews...", "রিভিউ লোড হচ্ছে...")}>
          <Skeleton className="h-[66px]" />
          <Skeleton className="h-[114px]" />
          <Skeleton className="h-[114px]" />
        </SkeletonGroup>
      );
    }

    return (
      <>
        <h2 className="text-lg font-semibold">{t("Waiting for your review", "আপনার রিভিউয়ের অপেক্ষায়")}</h2>
        {waiting.data.length === 0 ? (
          <p className="text-sm text-muted">
            {t(
              "Nothing to review. You can review an item when its order is completed.",
              "রিভিউ দেওয়ার মতো কিছু নেই। অর্ডার সম্পন্ন হলে রিভিউ দেওয়া যায়।",
            )}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {waiting.data.map((item) => (
              <li key={item.orderItemId} className={`${CARD} flex items-center gap-3`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <LuLeaf className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold break-words">{item.productName}</h3>
                  <p className="text-xs text-muted">
                    {t("Order", "অর্ডার")} {item.orderNumber}
                  </p>
                </div>
                <Link
                  href={`/orders/${item.orderId}/review?item=${item.orderItemId}`}
                  aria-label={`${t("Review", "রিভিউ দিন")}: ${item.productName}, ${item.orderNumber}`}
                  className={buttonClass({ size: "small" })}
                >
                  {t("Review", "রিভিউ দিন")}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <h2 className="text-lg font-semibold">{t("Your reviews", "আপনার রিভিউ")}</h2>
        {reviews.data.length === 0 ? (
          <p className="text-sm text-muted">{t("You have not written a review yet.", "আপনি এখনো কোনো রিভিউ লেখেননি।")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {reviews.data.map((review) => (
              <ReviewCard key={review.id} review={review} now={now} onChanged={reloadAll} />
            ))}
          </ul>
        )}
        <Pagination meta={reviews.meta} page={page} disabled={reviews.loading} onChange={setPage} />
      </>
    );
  }

  return (
    <BuyerShell title={{ en: "My reviews", bn: "আমার রিভিউ" }} backHref="/account">
      <div className="flex max-w-[770px] flex-col gap-3">{content()}</div>
    </BuyerShell>
  );
}
