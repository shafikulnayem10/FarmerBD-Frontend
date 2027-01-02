"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  LuCalendar,
  LuLoaderCircle,
  LuPackage,
  LuSave,
  LuSend,
  LuTag,
} from "react-icons/lu";
import {
  productSchema,
  UNIT_OPTIONS,
  type Category,
  type ProductFormValues,
  type ProductValues,
} from "@/features/farmer/productSchema";
import { UNITS } from "@/features/farmer/ProductCard";
import type { FarmerProduct } from "@/features/farmer/types";
import { ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { categoryNameBn } from "@/features/buyer/format";

const INPUT =
  "w-full min-h-11 rounded-control border border-border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-all duration-150 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 aria-invalid:border-danger aria-invalid:focus:ring-danger/15";

export interface Notice {
  text: string;
  isError?: boolean;
}

// Carries a message from the "Add product" page to the "Edit product" page
let pendingNotice: Notice | null = null;
export const setPendingNotice = (notice: Notice | null) => {
  pendingNotice = notice;
};
export const getPendingNotice = () => pendingNotice;

function Field({
  label,
  error,
  hint,
  children,
}: Readonly<{
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-gray-700">{label}</span>
      {children}
      {hint && !error && <span className="text-xs text-gray-500">{hint}</span>}
      {error && (
        <span role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

interface ProductFormProps {
  categories: Category[];
  product?: FarmerProduct;
  onSave: (values: ProductValues, publish: boolean) => Promise<void>;
  children?: React.ReactNode;
}

export function ProductForm({ categories, product, onSave, children }: Readonly<ProductFormProps>) {
  const { t } = useLanguage();
  const isNew = !product;
  const canPublish = isNew || product.status === "DRAFT" || product.status === "ARCHIVED";

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema(t)),
    defaultValues: {
      name: product?.name ?? "",
      categoryId: product?.categoryId ?? "",
      unit: product?.unit ?? "KG",
      pricePerUnit: product?.pricePerUnit.toString() ?? "",
      availableQuantity: product?.availableQuantity.toString() ?? "",
      minOrderQuantity: product?.minOrderQuantity.toString() ?? "1",
      lowStockThreshold: product?.lowStockThreshold?.toString() ?? "",
      harvestDate: product?.harvestDate ?? "",
      availableFrom: product?.availableFrom ?? "",
      description: product?.description ?? "",
    },
  });

  const submit = (publish: boolean) =>
    handleSubmit(async (values) => {
      clearErrors("root");
      try {
        await onSave(values, publish);
      } catch (reason) {
        const failure = reason as ApiError;
        setError("root", { message: failure.message });
        for (const item of failure.details ?? []) {
          setError(item.field as keyof ProductFormValues, {
            message: item.errors.join(", "),
          });
        }
      }
    });

  const bind = (field: keyof ProductFormValues) => ({
    className: INPUT,
    "aria-invalid": Boolean(errors[field]),
    ...register(field),
  });

  return (
    <form onSubmit={submit(false)} noValidate className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-8">
      {/* Section 1: Basic Information */}
      <section className="rounded-card border border-border bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-border/70 pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-control bg-primary/10 text-primary">
            <LuPackage className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {t("Basic information", "পণ্যের মূল তথ্য")}
            </h2>
            <p className="text-xs text-gray-500">
              {t("Name, category, and details buyers will see.", "নাম, ক্যাটাগরি এবং ক্রেতাদের জন্য বিবরণ।")}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("Product name", "পণ্যের নাম")} error={errors.name?.message}>
            <input
              {...bind("name")}
              placeholder={t("e.g. Himsagar Mango", "যেমন: হিমসাগর আম")}
            />
          </Field>

          <Field label={t("Category", "ক্যাটাগরি")} error={errors.categoryId?.message}>
            <select {...bind("categoryId")}>
              <option value="">{t("Select category", "ক্যাটাগরি বাছাই করুন")}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {t(category.name, categoryNameBn(category))}
                </option>
              ))}
            </select>
          </Field>

          <div className="sm:col-span-2">
            <Field label={t("Description", "বিবরণ")} error={errors.description?.message}>
              <textarea
                {...bind("description")}
                rows={4}
                className={`${INPUT} resize-y`}
                placeholder={t(
                  "Describe quality, freshness, grade, or packaging details...",
                  "পণ্যের মান, সতেজতা বা প্যাকেজিং সম্পর্কে বিস্তারিত লিখুন..."
                )}
              />
            </Field>
          </div>
        </div>
      </section>

      {/* Section 2: Pricing & Inventory */}
      <section className="rounded-card border border-border bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-border/70 pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-control bg-primary/10 text-primary">
            <LuTag className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {t("Pricing & inventory", "মূল্য ও মজুদ")}
            </h2>
            <p className="text-xs text-gray-500">
              {t("Set your unit price, available stock, and order limits.", "একক মূল্য, মজুদ পরিমাণ ও অর্ডারের সীমা নির্ধারণ করুন।")}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("Unit", "একক")} error={errors.unit?.message}>
            <select {...bind("unit")}>
              {UNIT_OPTIONS.map((unit) => (
                <option key={unit} value={unit}>
                  {t(UNITS[unit].en, UNITS[unit].bn)}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label={t("Price per unit", "প্রতি এককের দাম")}
            error={errors.pricePerUnit?.message}
          >
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-gray-500">
                ৳
              </span>
              <input
                {...bind("pricePerUnit")}
                inputMode="decimal"
                placeholder="0.00"
                className={`${INPUT} pl-8`}
              />
            </div>
          </Field>

          {isNew && (
            <Field
              label={t("Available quantity", "মজুদ পরিমাণ")}
              error={errors.availableQuantity?.message}
            >
              <input
                {...bind("availableQuantity")}
                inputMode="decimal"
                placeholder={t("e.g. 100", "যেমন: ১০০")}
              />
            </Field>
          )}

          <Field
            label={t("Minimum order", "সর্বনিম্ন অর্ডার")}
            error={errors.minOrderQuantity?.message}
          >
            <input
              {...bind("minOrderQuantity")}
              inputMode="decimal"
              placeholder="1"
            />
          </Field>

          <Field
            label={t("Low stock threshold", "কম স্টকের সীমা")}
            hint={t("Get alerted when stock drops below this number", "মজুদ এর নিচে নামলে আপনাকে জানানো হবে")}
            error={errors.lowStockThreshold?.message}
          >
            <input
              {...bind("lowStockThreshold")}
              inputMode="decimal"
              placeholder={t("e.g. 10", "যেমন: ১০")}
            />
          </Field>
        </div>
      </section>

      {/* Section 3: Harvest & Availability */}
      <section className="rounded-card border border-border bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-border/70 pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-control bg-primary/10 text-primary">
            <LuCalendar className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {t("Harvest & availability", "ফসল তোলা ও প্রাপ্যতা")}
            </h2>
            <p className="text-xs text-gray-500">
              {t("Let buyers know when the produce is fresh and ready.", "ফসল কবে তোলা হবে ও কবে থেকে পাওয়া যাবে তা জানান।")}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("Harvest date", "ফসল তোলার তারিখ")} error={errors.harvestDate?.message}>
            <input {...bind("harvestDate")} type="date" />
          </Field>

          <Field
            label={t("Available from", "যে তারিখ থেকে পাওয়া যাবে")}
            error={errors.availableFrom?.message}
          >
            <input {...bind("availableFrom")} type="date" />
          </Field>
        </div>
      </section>

      {/* Extra slot (e.g., images / stock controls on edit page) */}
      {children}

      {/* Sticky Action Bar */}
      <div className="sticky bottom-0 z-10 -mx-4 border-t border-border bg-white/95 px-4 py-3.5 backdrop-blur-sm md:bottom-4 md:mx-0 md:rounded-card md:border md:px-6">
        {errors.root && (
          <p
            role="alert"
            className="mb-3 rounded-control border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-sm font-medium text-danger"
          >
            {errors.root.message}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-primary bg-white px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:opacity-60 sm:min-w-40"
          >
            {isSubmitting ? (
              <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <LuSave className="h-4 w-4" aria-hidden />
            )}
            {isNew ? t("Save draft", "খসড়া রাখুন") : t("Save changes", "পরিবর্তন সেভ করুন")}
          </button>

          {canPublish && (
            <button
              type="button"
              onClick={submit(true)}
              disabled={isSubmitting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary hover:bg-primary-deep px-8 text-sm font-semibold text-white transition-all active:scale-[0.99] disabled:opacity-60 sm:min-w-44"
            >
              {isSubmitting ? (
                <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <LuSend className="h-4 w-4" aria-hidden />
              )}
              {t("Publish", "প্রকাশ করুন")}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}