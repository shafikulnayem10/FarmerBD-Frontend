"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { formatDate } from "@/features/buyer/format";
import type { ProductReview } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface ReviewListProps {
 
  path: string;
  first: ProductReview[];
  total: number;
}

export function ReviewList({ path, first, total }: Readonly<ReviewListProps>) {
  const { t, lang } = useLanguage();
  const [reviews, setReviews] = useState(first);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function showMore() {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.get<ProductReview[]>(`${path}&page=${page + 1}`);
 
      setReviews((shown) => [...shown, ...data.filter((item) => !shown.some((old) => old.id === item.id))]);
      setPage(page + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("Something went wrong.", "কিছু একটা সমস্যা হয়েছে।"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-1 rounded-card border border-border bg-white p-3">
            <p className="text-sm font-semibold">
              <span role="img" aria-label={t(`${review.rating} out of 5 stars`, `৫-এর মধ্যে ${review.rating} তারা`)}>
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </span>{" "}
              {review.reviewer}
            </p>
            {review.comment && <p className="text-sm break-words">{review.comment}</p>}
            <p className="text-xs text-muted">
              {review.verifiedPurchase && `${t("Verified purchase", "যাচাইকৃত ক্রয়")} · `}
              {formatDate(review.createdAt, lang)}
              {review.edited && ` · ${t("Edited", "সম্পাদিত")}`}
            </p>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {page * first.length < total && (
        <Button variant="secondary" loading={busy} onClick={showMore} className="md:w-[180px]">
          {t("Show more", "আরও দেখুন")}
        </Button>
      )}
    </>
  );
}