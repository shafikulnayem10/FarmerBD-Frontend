"use client";

import { ButtonLink } from "@/features/buyer/ButtonLink";
import { FarmerCard } from "@/features/buyer/FarmerCard";
import { ProductCard } from "@/features/buyer/ProductCard";
import type { ProductFarmer, PublicProduct } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const GRID = "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4";


function pickFarmers(products: PublicProduct[], count: number) {
  const farmers = new Map<string, ProductFarmer>();
  for (const { farmer } of products) {
    if (farmer && !farmers.has(farmer.id)) farmers.set(farmer.id, farmer);
  }
  return [...farmers.values()].slice(0, count);
}


export function HomeListings() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useApi<PublicProduct[]>("/products?limit=12&sort=newest&inStock=true");
  const products = data ?? [];
  const farmers = pickFarmers(products, 3);

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-7 md:px-8 md:py-12">
          <h2 className="text-[22px] font-bold md:text-3xl">
            {t("Fresh from verified farms", "যাচাইকৃত খামারের তাজা পণ্য")}
          </h2>
          <p className="mb-4 mt-2 text-sm text-muted md:text-base">
            {t("Newest listings in the marketplace.", "মার্কেটপ্লেসের সবচেয়ে নতুন পণ্য।")}
          </p>

          {loading ? (
            <div role="status">
              <p className="mb-3 text-sm text-muted">{t("Loading products...", "পণ্য লোড হচ্ছে...")}</p>
              <div className={`${GRID} animate-pulse`}>
                {[1, 2, 3, 4].map((box) => (
                  <div key={box} className="h-56 rounded-card bg-border" />
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-start gap-3">
              <p role="alert" className="text-danger">{error}</p>
              <button
                type="button"
                onClick={reload}
                className="min-h-11 rounded-control bg-primary px-5 font-semibold text-white hover:bg-primary-deep"
              >
                {t("Try again", "আবার চেষ্টা করুন")}
              </button>
            </div>
          ) : products.length === 0 ? (
            <p className="rounded-card border border-border bg-bg p-6 text-center text-muted">
              {t("No products yet. Please check again soon.", "এখনো কোনো পণ্য নেই। কিছুদিন পর আবার দেখুন।")}
            </p>
          ) : (
            <>
              <ul className={GRID}>
                {products.slice(0, 4).map((product) => (
                  <li key={product.id} className="min-w-0">
                    <ProductCard product={product} />
                  </li>
                ))}
              </ul>
              <ButtonLink href="/marketplace" variant="outline" className="mt-4 md:mx-auto md:mt-6 md:w-72">
                {t("See all products", "সব পণ্য দেখুন")}
              </ButtonLink>
            </>
          )}
        </div>
      </section>

      {farmers.length > 0 && (
        <section className="mx-auto w-full max-w-[1280px] px-4 py-7 md:px-8 md:py-12">
          <h2 className="text-[22px] font-bold md:text-3xl">
            {t("Meet verified farmers", "যাচাইকৃত কৃষকদের চিনুন")}
          </h2>
          <p className="mb-4 mt-2 text-sm text-muted md:text-base">
            {t(
              "Every farm is checked by the FarmerBD team before its products appear.",
              "পণ্য দেখানোর আগে FarmerBD টিম প্রতিটি খামার যাচাই করে।",
            )}
          </p>
          <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
            {farmers.map((farmer) => (
              <li key={farmer.id} className="min-w-0">
                <FarmerCard farmer={farmer} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}