"use client";

import Link from "next/link";
import { useState } from "react";
import { LuLeaf } from "react-icons/lu";
import { Button } from "@/components/Button";
import { formatMoney, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import { quantitySchema } from "@/features/buyer/quantitySchema";
import type { CartItem } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";

interface CartItemRowProps {
  item: CartItem;
  /** true while the cart is being saved or loaded */
  busy: boolean;
  /** Both return the error message, or "" when it worked. */
  onQuantity: (quantity: number) => Promise<string>;
  onRemove: () => Promise<string>;
}

export function CartItemRow({ item, busy, onQuantity, onRemove }: Readonly<CartItemRowProps>) {
  const { t } = useLanguage();
  // What the buyer is typing. null: show the saved quantity.
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");

  const { minOrderQuantity: min, availableQuantity: max, quantity } = item;
  const unit = t(UNIT_LABELS[item.unit].en, UNIT_LABELS[item.unit].bn);
  const reason = item.unavailableReason;
  const canChange = reason !== "OUT_OF_STOCK" && reason !== "NO_LONGER_AVAILABLE" && max >= min;

  const problems = {
    NO_LONGER_AVAILABLE: t("This product is no longer available.", "এই পণ্যটি আর পাওয়া যাচ্ছে না।"),
    OUT_OF_STOCK: t("This product is out of stock.", "এই পণ্যের স্টক শেষ।"),
    BELOW_MIN_ORDER: t(
      `Minimum order is ${formatQuantity(min)} ${unit}.`,
      `সর্বনিম্ন অর্ডার ${formatQuantity(min)} ${unit}।`,
    ),
    INSUFFICIENT_STOCK: t(
      `Only ${formatQuantity(max)} ${unit} available.`,
      `মাত্র ${formatQuantity(max)} ${unit} আছে।`,
    ),
  };
  const message = error || (reason ? problems[reason] : "");

  async function save(next: number) {
    setError(await onQuantity(next));
    setDraft(null);
  }

  function step(amount: number) {
    const next = Math.min(max, Math.max(min, quantity + amount));
    void save(Math.round(next * 1000) / 1000);
  }

  function saveDraft() {
    if (draft === null) return;
    const result = quantitySchema(t, min, max, unit).safeParse(draft);
    if (!result.success) return setError(result.error.issues[0].message);
    if (result.data !== quantity) return void save(result.data);
    setDraft(null);
    setError("");
  }

  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
          <LuLeaf className="h-[22px] w-[22px]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <Link href={`/products/${item.productId}`} className="block text-sm font-semibold break-words hover:underline">
            {item.name}
          </Link>
          <p className="text-xs text-muted">
            {formatQuantity(quantity)} {unit} × {formatMoney(item.pricePerUnit)}
          </p>
        </div>
        <p className={`text-sm font-bold ${item.isAvailable ? "" : "text-muted line-through"}`}>
          {formatMoney(item.lineTotal)}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {canChange && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              saveDraft();
            }}
            className="flex items-center gap-2"
          >
            <Button
              variant="secondary"
              size="small"
              disabled={busy || quantity <= min}
              aria-label={`${t("Less", "কমান")}: ${item.name}`}
              onClick={() => step(-1)}
            >
              −
            </Button>
            <label className="flex items-center gap-1 font-bold">
              <span className="sr-only">
                {t("Quantity", "পরিমাণ")}: {item.name}
              </span>
              <input
                inputMode="decimal"
                autoComplete="off"
                value={draft ?? String(quantity)}
                readOnly={busy}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={saveDraft}
                aria-invalid={Boolean(error)}
                style={{ width: `${Math.max(2, (draft ?? String(quantity)).length) + 1}ch` }}
                className="h-8 rounded-control bg-transparent text-center"
              />
              {unit}
            </label>
            <Button
              variant="secondary"
              size="small"
              disabled={busy || quantity >= max}
              aria-label={`${t("More", "বাড়ান")}: ${item.name}`}
              onClick={() => step(1)}
            >
              +
            </Button>
          </form>
        )}
        <Button
          variant="ghost"
          size="small"
          className="ml-auto"
          disabled={busy}
          aria-label={`${t("Remove", "সরান")}: ${item.name}`}
          onClick={async () => setError(await onRemove())}
        >
          {t("Remove", "সরান")}
        </Button>
      </div>

      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
    </li>
  );
}
