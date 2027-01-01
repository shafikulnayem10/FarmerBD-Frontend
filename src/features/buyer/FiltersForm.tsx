"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { CategoryOptions, DistrictOptions, SortOptions } from "@/features/buyer/FilterOptions";
import { marketplaceLink, PRICE_PATTERN, type Filters, type Sort } from "@/features/buyer/filters";
import { SelectField } from "@/features/buyer/SelectField";
import type { Category } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

function formSchema(t: (en: string, bn: string) => string) {
  const price = z
    .string()
    .trim()
    .refine((value) => value === "" || PRICE_PATTERN.test(value), t("Enter a valid price.", "সঠিক দাম লিখুন।"));

  return z
    .object({
      category: z.string(),
      district: z.string(),
      minPrice: price,
      maxPrice: price,
      sort: z.string(),
      inStock: z.boolean(),
    })
    .refine((form) => !form.minPrice || !form.maxPrice || Number(form.minPrice) <= Number(form.maxPrice), {
      path: ["maxPrice"],
      message: t("Must not be less than the minimum price.", "সর্বনিম্ন দামের চেয়ে কম হতে পারবে না।"),
    });
}

export function FiltersForm({ filters }: Readonly<{ filters: Filters }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const { data: categories, loading, error } = useApi<Category[]>("/categories");

  const { register, handleSubmit, control, formState } = useForm({
    resolver: zodResolver(formSchema(t)),
    defaultValues: {
      category: filters.category,
      district: filters.district,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sort: filters.sort as string,
      inStock: filters.inStock === "true",
    },
  });
  const { errors } = formState;
  const inStock = useWatch({ control, name: "inStock" });

  const apply = handleSubmit((form) => {
    router.push(
      marketplaceLink(filters, { ...form, sort: form.sort as Sort, inStock: form.inStock ? "true" : "" }),
    );
  });

  if (loading) {
    return (
      <div role="status" className="flex animate-pulse flex-col gap-4">
        <span className="sr-only">{t("Loading...", "লোড হচ্ছে...")}</span>
        {[1, 2, 3, 4].map((box) => (
          <div key={box} className="h-[68px] rounded-control bg-border" />
        ))}
      </div>
    );
  }

  const priceField = (name: "minPrice" | "maxPrice", label: string, placeholder: string) => (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      <input
        {...register(name)}
        inputMode="decimal"
        placeholder={placeholder}
        aria-invalid={Boolean(errors[name])}
        className="h-11 w-full rounded-control border border-border bg-white px-3 text-base font-normal aria-invalid:border-danger"
      />
      {errors[name] && (
        <span role="alert" className="text-xs text-danger">{errors[name].message}</span>
      )}
    </label>
  );

  return (
    <form onSubmit={apply} noValidate className="flex flex-col gap-6 md:flex-row md:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <SelectField label={t("Category", "ক্যাটাগরি")} {...register("category")}>
          <CategoryOptions categories={categories ?? []} />
        </SelectField>
        <SelectField label={t("District", "জেলা")} {...register("district")}>
          <DistrictOptions />
        </SelectField>
        <div className="grid grid-cols-2 gap-3">
          {priceField("minPrice", t("Min price (৳)", "সর্বনিম্ন দাম (৳)"), "0")}
          {priceField("maxPrice", t("Max price (৳)", "সর্বোচ্চ দাম (৳)"), "5000")}
        </div>
        <SelectField label={t("Sort by", "সাজান")} {...register("sort")}>
          <SortOptions />
        </SelectField>
        <label className="flex min-h-11 cursor-pointer items-center justify-between rounded-control font-medium focus-within:outline-2">
          {t("In stock only", "শুধু স্টকে আছে")}
          <input type="checkbox" {...register("inStock")} className="sr-only" />
          <span
            aria-hidden
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              inStock ? "bg-primary-soft text-primary" : "bg-muted-soft text-muted"
            }`}
          >
            {inStock ? t("ON", "চালু") : t("OFF", "বন্ধ")}
          </span>
        </label>
      </div>

      <div className="-mx-4 -mb-4 flex flex-col items-center gap-2 border-t border-border bg-white p-3 md:m-0 md:w-[320px] md:rounded-card md:border md:p-4">
        <button
          type="submit"
          className="min-h-11 w-[180px] rounded-control bg-primary font-semibold text-white hover:bg-primary-deep"
        >
          {t("Apply filters", "ফিল্টার প্রয়োগ করুন")}
        </button>
        <button
          type="button"
          onClick={() => router.push("/marketplace")}
          className="min-h-11 w-[180px] rounded-control font-semibold text-primary hover:bg-primary-soft"
        >
          {t("Clear all", "সব মুছুন")}
        </button>
      </div>
    </form>
  );
}