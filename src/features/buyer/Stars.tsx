"use client";

import { useLanguage } from "@/lib/language";

/** Shows a rating, for example ★★★★☆. */
export function Stars({ rating }: Readonly<{ rating: number }>) {
  const { t } = useLanguage();
  return (
    <span role="img" aria-label={t(`${rating} out of 5 stars`, `৫-এর মধ্যে ${rating} তারা`)}>
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

interface StarInputProps {
  /** 0 means that nothing is chosen yet. */
  value: number;
  error?: string;
  disabled?: boolean;
  onChange: (rating: number) => void;
}

/** Five radio buttons that look like stars, so the arrow keys also work. */
export function StarInput({ value, error, disabled, onChange }: Readonly<StarInputProps>) {
  const { t } = useLanguage();
  return (
    <fieldset disabled={disabled} aria-describedby={error ? "rating-error" : undefined}>
      <legend className="text-sm font-medium">{t("Your rating", "আপনার রেটিং")}</legend>
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            className="flex h-11 w-9 cursor-pointer items-center justify-center rounded-control first:-ml-1 has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="rating"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              aria-label={t(`${star} stars`, `${star} তারা`)}
              className="sr-only"
            />
            <span aria-hidden className={`text-[32px] leading-none ${star <= value ? "text-sun" : "text-muted"}`}>
              {star <= value ? "★" : "☆"}
            </span>
          </label>
        ))}
        {value > 0 && <span className="ml-2 text-sm text-muted">{value} / 5</span>}
      </div>
      {error && (
        <p id="rating-error" role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
