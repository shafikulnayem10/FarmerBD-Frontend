"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { useRouter } from "next/navigation";
import { ProductForm, setPendingNotice } from "@/features/farmer/ProductForm";
import type { Category, ProductValues } from "@/features/farmer/productSchema";
import type { FarmerProduct } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function NewProductPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { data: categories, error, reload } = useApi<Category[]>("/categories");

  async function save(values: ProductValues, publish: boolean) {
    const created = await api.post<FarmerProduct>("/products", values);
    const id = created.data.id;

  
    setPendingNotice({ text: t("Draft saved.", "খসড়া রাখা হয়েছে।") });
    if (publish) {
      try {
        await api.patch(`/products/${id}/status`, { status: "ACTIVE" });
        setPendingNotice({ text: t("Product published.", "পণ্য প্রকাশ হয়েছে।") });
      } catch (reason) {
        setPendingNotice({
          text: `${t("Saved as a draft, not published.", "খসড়া রাখা হয়েছে, প্রকাশ হয়নি।")} ${(reason as ApiError).message}`,
          isError: true,
        });
      }
    }
    router.replace(`/farmer/products/${id}`);
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (!categories) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")} className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        {[1, 2, 3, 4, 5].map((row) => (
          <Skeleton key={row} className="h-12" />
        ))}
      </SkeletonGroup>
    );
  }

  return <ProductForm categories={categories} onSave={save} />;
}