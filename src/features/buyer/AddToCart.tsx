"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/Button";
import { showToast } from "@/components/Toast";
import { formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import type { ProductDetails } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

type Product = Pick<ProductDetails, "id" | "name" | "unit" | "minOrderQuantity" | "availableQuantity" | "status">;

const STEP_BUTTON =
  "relative flex h-9 w-9 items-center justify-center rounded-control border border-border bg-white text-lg font-semibold text-primary after:absolute after:-inset-1 disabled:text-muted md:hidden";

export function AddToCart({ product }: Readonly<{ product: Product }>) {
  const { t } = useLanguage();
  const { status, user } = useAuth();
  const router = useRouter();
  const [text, setText] = useState(String(product.minOrderQuantity));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { minOrderQuantity: min, availableQuantity: max } = product;
  const unit = t(UNIT_LABELS[product.unit].en, UNIT_LABELS[product.unit].bn);
  const inStock = product.status === "ACTIVE";

  
  const quantitySchema = z
    .string()
    .trim()
    .regex(/^\d{1,7}(\.\d{1,3})?$/, t("Enter a valid quantity.", "সঠিক পরিমাণ লিখুন।"))
    .transform(Number)
    .refine((value) => value >= min, {
      message: t(`Minimum order is ${formatQuantity(min)} ${unit}.`, `সর্বনিম্ন অর্ডার ${formatQuantity(min)} ${unit}।`),
      abort: true,
    })
    .refine(
      (value) => value <= max,
      t(`Only ${formatQuantity(max)} ${unit} available.`, `মাত্র ${formatQuantity(max)} ${unit} আছে।`),
    );

  function change(step: number) {
    const next = Math.min(max, Math.max(min, (Number(text) || 0) + step));
    setText(String(Math.round(next * 1000) / 1000));
    setError("");
  }

  async function add(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = quantitySchema.safeParse(text);
    if (!result.success) return setError(result.error.issues[0].message);
    setError("");

    if (!user) return router.push("/login");
    if (user.role !== "BUYER") {
      return setError(t("Only a buyer account can buy products.", "শুধু ক্রেতা অ্যাকাউন্ট থেকে কেনা যায়।"));
    }

    setBusy(true);
    try {
      await api.post("/cart/items", { productId: product.id, quantity: result.data });
      showToast({
        title: t("Added to cart", "কার্টে যোগ হয়েছে"),
        message: `${product.name} · ${formatQuantity(result.data)} ${unit}`,
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("Something went wrong.", "কিছু একটা সমস্যা হয়েছে।"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={add}
      noValidate
      className="-mx-4 -mb-4 flex flex-col gap-2 border-t border-border bg-white p-3 md:m-0 md:gap-3 md:border-0 md:bg-transparent md:p-0"
    >
      <div className="flex items-center justify-between gap-3 md:w-[272px] md:flex-col md:items-stretch md:gap-1">
        <label htmlFor="quantity" className="md:text-sm md:font-medium">
          {t("Quantity", "পরিমাণ")}
          <span className="hidden md:inline"> ({unit})</span>
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => change(-1)}
            disabled={!inStock || Number(text) <= min}
            aria-label={t("Less", "কমান")}
            className={STEP_BUTTON}
          >
            −
          </button>
          <input
            id="quantity"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            disabled={!inStock}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "quantity-error" : undefined}
            className="h-9 w-16 rounded-control bg-transparent text-right font-bold aria-invalid:border-danger md:h-11 md:w-full md:border md:border-border md:bg-white md:px-3 md:text-left md:font-normal"
          />
          <span className="font-bold md:hidden">{unit}</span>
          <button
            type="button"
            onClick={() => change(1)}
            disabled={!inStock || Number(text) >= max}
            aria-label={t("More", "বাড়ান")}
            className={STEP_BUTTON}
          >
            +
          </button>
        </div>
      </div>
      {error && (
        <p id="quantity-error" role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={busy} disabled={!inStock || status === "loading"} className="md:w-[180px]">
        {t("Add to cart", "কার্টে যোগ করুন")}
      </Button>
    </form>
  );
}