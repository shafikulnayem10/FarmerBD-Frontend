import { redirect } from "next/navigation";
import { ButtonLink } from "@/features/buyer/ButtonLink";
import { marketplaceLink, type Filters } from "@/features/buyer/filters";
import { Pagination } from "@/features/buyer/Pagination";
import { ProductCard } from "@/features/buyer/ProductCard";
import { RefreshButton } from "@/features/buyer/RefreshButton";
import { getCategories, serverGet } from "@/features/buyer/server";
import { SortSelect } from "@/features/buyer/SortSelect";
import { T } from "@/features/buyer/T";
import type { PublicProduct } from "@/features/buyer/types";
import { ApiError, type ApiResult } from "@/lib/api";

const PAGE_SIZE = 8;
const GRID = "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4";

async function loadProducts(filters: Filters): Promise<ApiResult<PublicProduct[]>> {
  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE), sort: filters.sort });
  for (const name of ["search", "district", "minPrice", "maxPrice", "inStock"] as const) {
    if (filters[name]) query.set(name, filters[name]);
  }
  if (filters.category) {
  
    const category = (await getCategories()).find((item) => item.slug === filters.category);
    if (!category) return { data: [] };
    query.set("categoryId", category.id);
  }
  return serverGet<PublicProduct[]>(`/products?${query}`);
}

export async function MarketplaceResults({ filters }: Readonly<{ filters: Filters }>) {
  let result: ApiResult<PublicProduct[]>;
  try {
    result = await loadProducts(filters);
  } catch (reason) {
    const message = reason instanceof ApiError ? reason.message : "Something went wrong. Please try again.";
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-danger">{message}</p>
        <RefreshButton />
      </div>
    );
  }

  const { data: products, meta } = result;
  const total = meta?.total ?? 0;
  if (products.length === 0 && meta && total > 0) redirect(marketplaceLink(filters, { page: meta.totalPages }));

  if (products.length === 0) {
    const filtered = marketplaceLink(filters) !== "/marketplace";
    return (
      <div className="flex flex-col items-center gap-4 rounded-card border border-border bg-white p-8 text-center">
        <p className="text-muted">
          {filtered ? (
            <T en="No products match your search." bn="আপনার খোঁজের সাথে কোনো পণ্য মেলেনি।" />
          ) : (
            <T en="No products yet. Please check again soon." bn="এখনো কোনো পণ্য নেই। কিছুদিন পর আবার দেখুন।" />
          )}
        </p>
        {filtered && (
          <ButtonLink href="/marketplace" variant="outline">
            <T en="Clear all" bn="সব মুছুন" />
          </ButtonLink>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <div className="flex items-center justify-between text-sm md:text-[13px]">
        <p className="text-muted">
          <span className="md:hidden">
            <T en={total === 1 ? "1 product" : `${total} products`} bn={`${total}টি পণ্য`} />
          </span>
          <span className="hidden md:inline">
            <T en={`Showing ${products.length} of ${total} products`} bn={`${total}টির মধ্যে ${products.length}টি পণ্য`} />
          </span>
        </p>
        <SortSelect filters={filters} />
      </div>
      <ul className={GRID}>
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0">
            <ProductCard product={product} eager={index < 4} />
          </li>
        ))}
      </ul>
      {meta && meta.totalPages > 1 && (
        <Pagination meta={meta} link={(page) => marketplaceLink(filters, { page })} />
      )}
    </div>
  );
}

export function MarketplaceSkeleton() {
  return (
    <div role="status">
      <p className="mb-3 text-sm text-muted">
        <T en="Loading products..." bn="পণ্য লোড হচ্ছে..." />
      </p>
      <div className={`${GRID} animate-pulse`}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((box) => (
          <div key={box} className="h-[266px] rounded-card bg-border" />
        ))}
      </div>
    </div>
  );
}