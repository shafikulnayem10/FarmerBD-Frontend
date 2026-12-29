"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { UNITS } from "@/features/farmer/ProductCard";
import type { FarmerProduct } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

interface StockReport {
  rows: {
    createdAt: string;
    product: string;
    reason: "MANUAL_UPDATE" | "ORDER_RESERVED" | "ORDER_RESTORED";
    change: number;
  }[];
}

const REASONS = {
  MANUAL_UPDATE: { en: "Updated by you", bn: "আপনি বদলেছেন" },
  ORDER_RESERVED: { en: "Order", bn: "অর্ডার" },
  ORDER_RESTORED: { en: "Order cancelled", bn: "অর্ডার বাতিল" },
};

export default function StockPage() {
  const { id } = useParams<{ id: string }>();
  const { lang, t } = useLanguage();
  const product = useApi<FarmerProduct>(`/farmers/me/products/${id}`);
  const history = useApi<StockReport>("/reports/me/stock-adjustments"); // last 30 days
  const [saved, setSaved] = useState(false);

  
  const schema = z.object({
    quantity: z
      .string()
      .trim()
      .refine(
        (value) => /^\d+(\.\d{1,3})?$/.test(value) && Number(value) <= 1000000,
        t("Enter a number from 0 to 1000000, up to 3 decimals", "০ থেকে ১০০০০০০ এর মধ্যে সংখ্যা দিন, দশমিকে সর্বোচ্চ ৩ ঘর"),
      )
      .transform(Number),
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { quantity: "" } });

  const submit = handleSubmit(async ({ quantity }) => {
    setSaved(false);
    try {
      const result = await api.patch<FarmerProduct>(`/products/${id}/stock`, { availableQuantity: quantity });
      product.setData(result.data);
      history.reload();
      reset();
      setSaved(true);
    } catch (reason) {
      setError("quantity", { message: (reason as ApiError).message });
    }
  });

  if (product.error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-danger">{product.error}</p>
        <button type="button" onClick={product.reload} className="min-h-11 rounded-control bg-primary px-4 font-semibold text-white">
          {t("Try again", "আবার চেষ্টা করুন")}
        </button>
      </div>
    );
  }

  const item = product.data;
  if (!item || item.id !== id) {
    return <p role="status" className="text-muted">{t("Loading...", "লোড হচ্ছে...")}</p>;
  }

  const unit = t(UNITS[item.unit].en, UNITS[item.unit].bn);
  const day = new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  });
  const rows = history.data?.rows.filter((row) => row.product === item.name).slice(0, 10) ?? [];

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <div className="rounded-card border border-border bg-linear-to-br from-sun-soft to-white p-3">
        <p className="text-sm text-muted">{t("Current stock", "বর্তমান স্টক")}</p>
        <p className="text-2xl font-bold">
          {item.availableQuantity} {unit}
        </p>
        <p className="text-sm text-muted">{item.name}</p>
      </div>

      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          {t("New available quantity", "নতুন পরিমাণ")} ({unit})
          <input
            {...register("quantity")}
            inputMode="decimal"
            aria-invalid={Boolean(errors.quantity)}
            className="min-h-11 w-full rounded-control border border-border bg-white px-3 py-2 text-base aria-invalid:border-danger"
          />
          {errors.quantity && <span role="alert" className="text-danger">{errors.quantity.message}</span>}
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-11 rounded-full bg-linear-to-r from-primary to-primary-deep font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? t("Updating...", "আপডেট হচ্ছে...") : t("Update stock", "স্টক আপডেট করুন")}
        </button>
        {saved && (
          <p role="status" className="rounded-control bg-primary-soft px-4 py-3 text-sm font-semibold text-primary">
            {t("Stock updated.", "স্টক আপডেট হয়েছে।")}
          </p>
        )}
      </form>

      <h2 className="text-lg font-bold">{t("History (last 30 days)", "ইতিহাস (গত ৩০ দিন)")}</h2>
      {history.error && <p role="alert" className="text-sm text-danger">{history.error}</p>}
      {!history.data && !history.error && <p className="text-sm text-muted">{t("Loading...", "লোড হচ্ছে...")}</p>}
      {history.data && rows.length === 0 && (
        <p className="text-sm text-muted">{t("No stock changes yet.", "এখনো স্টক বদলায়নি।")}</p>
      )}
      {rows.length > 0 && (
        <ul className="rounded-card border border-border bg-white p-3 text-sm">
          {rows.map((row) => (
            <li key={`${row.createdAt}-${row.change}`} className="flex justify-between gap-3 py-1">
              <span className="text-muted">
                {row.change > 0 ? "+" : ""}
                {row.change} {unit} ({t(REASONS[row.reason].en, REASONS[row.reason].bn)})
              </span>
              <span className="shrink-0">{day.format(new Date(row.createdAt))}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}