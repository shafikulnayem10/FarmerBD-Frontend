import { redirect } from "next/navigation";
import { ServerError } from "@/features/buyer/PageStates";
import { Pagination } from "@/features/buyer/Pagination";
import { ProductCard } from "@/features/buyer/ProductCard";
import { serverGet } from "@/features/buyer/server";
import { T } from "@/features/buyer/T";
import type { PublicProduct } from "@/features/buyer/types";
import { ApiError, type ApiResult } from "@/lib/api";


export async function FarmerProducts({ farmerId, page }: Readonly<{ farmerId: string; page: number }>) {
  const link = (number: number) => `/farmers/${farmerId}${number > 1 ? `?page=${number}` : ""}`;

  let result: ApiResult<PublicProduct[]>;
  try {
    result = await serverGet<PublicProduct[]>(`/farmers/${farmerId}/products?limit=8&page=${page}`);
  } catch (reason) {
    return <ServerError message={reason instanceof ApiError ? reason.message : "Please try again."} />;
  }

  const { data: products, meta } = result;
  if (products.length === 0 && meta && meta.total > 0) redirect(link(meta.totalPages));
  if (products.length === 0) {
    return (
      <p className="rounded-card border border-border bg-white p-8 text-center text-muted">
        <T en="This farmer has no products right now." bn="এই কৃষকের এখন কোনো পণ্য নেই।" />
      </p>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {products.map((product) => (
          <li key={product.id} className="min-w-0">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      {meta && meta.totalPages > 1 && <Pagination meta={meta} link={link} />}
    </>
  );
}