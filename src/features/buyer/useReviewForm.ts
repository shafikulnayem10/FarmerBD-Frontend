"use client";

import { useState } from "react";
import { z } from "zod";
import { useLanguage } from "@/lib/language";

/** Rating and comment with the same rules as the backend. Used to write and to edit a review. */
export function useReviewForm(start: { rating: number; comment: string }) {
  const { t } = useLanguage();
  const [rating, setRating] = useState(start.rating);
  const [comment, setComment] = useState(start.comment);
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});

  /** Returns the checked values, or null when something is wrong. */
  function check() {
    const result = z
      .object({
        rating: z.number().int().min(1, t("Choose a rating.", "রেটিং বাছাই করুন।")).max(5),
        comment: z.string().trim().max(1000, t("At most 1000 characters", "সর্বোচ্চ ১০০০ অক্ষর")),
      })
      .safeParse({ rating, comment });
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const fields = z.flattenError(result.error).fieldErrors;
    setErrors({ rating: fields.rating?.[0], comment: fields.comment?.[0] });
    return null;
  }

  return { rating, setRating, comment, setComment, errors, check };
}
