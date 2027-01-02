import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { Skeleton } from "@/components/Skeleton";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { CompareAdd } from "@/features/buyer/CompareAdd";
import { CompareTable } from "@/features/buyer/CompareTable";
import { ServerError } from "@/features/buyer/PageStates";
import { loadProduct } from "@/features/buyer/publicData";
import { serverGet } from "@/features/buyer/server";
import { T } from "@/features/buyer/T";
import type { CompareAnswer } from "@/features/buyer/types";
import { ApiError } from "@/lib/api";

export const metadata: Metadata = { title: "Compare products | FarmerBD" };

const TITLE = { en: "Compare products", bn: "পণ্য তুলনা" };
const MAX = 4;

/** The backend compares 2 to 4 products. One product alone comes from its own address. */
async function loadAll(ids: string[]): Promise<CompareAnswer> {
  if (ids.length === 0) return { products: [], unavailable: [] };
  if (ids.length > 1) return (await serverGet<CompareAnswer>(`/products/compare?ids=${ids.join(",")}`)).data;
  const { data, error } = await loadProduct(ids[0]);
  if (error) throw new ApiError(error, 0);
  return data ? { products: [data], unavailable: [] } : { products: [], unavailable: ids };
}

/** SSR: /compare?ids=<id>,<id> */
export default async function ComparePage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ ids?: string | string[] }> }>) {
  const { ids: text } = await searchParams;
  const wanted = (typeof text === "string" ? text : "").split(",").filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  const ids = [...new Set(wanted)].slice(0, MAX);

  let answer: CompareAnswer;
  try {
    answer = await loadAll(ids);
  } catch (reason) {
    return (
      <BuyerShell title={TITLE}>
        <ServerError message={reason instanceof ApiError ? reason.message : "Please try again."} />
      </BuyerShell>
    );
  }

  const { products, unavailable } = answer;
  const shownIds = products.map((product) => product.id);

  return (
    <BuyerShell title={TITLE} backHref={products[0] ? `/products/${products[0].id}` : "/marketplace"}>
      <div className="flex max-w-[760px] flex-col gap-3">
        {unavailable.length > 0 && (
          <p role="alert" className="text-sm text-danger">
            <T
              en={`${unavailable.length} product is not available any more.`}
              bn={`${unavailable.length}টি পণ্য আর পাওয়া যাচ্ছে না।`}
            />
          </p>
        )}
        {products.length > 0 && (
          <>
            <CompareTable products={products} />
            <div className="flex justify-center gap-2">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className={buttonClass({ variant: "secondary", className: "min-w-0 flex-1 md:max-w-[180px]" })}
                >
                  <T en="View" bn="দেখুন" />
                  <span className="sr-only"> {product.name}</span>
                </Link>
              ))}
            </div>
          </>
        )}
        <p className="flex gap-2 rounded-control bg-info-soft p-3 text-sm font-medium">
          <LuTriangleAlert className="mt-px h-[18px] w-[18px] shrink-0 text-info" aria-hidden />
          <T en="You can compare 2 to 4 products at a time." bn="একবারে ২ থেকে ৪টি পণ্য তুলনা করা যায়।" />
        </p>

        {products.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-white p-6 text-center">
            <p>
              <T
                en="Open a product and press Compare to start."
                bn="শুরু করতে একটি পণ্য খুলে তুলনা করুন-এ চাপুন।"
              />
            </p>
            <Link href="/marketplace" className={buttonClass()}>
              <T en="Browse marketplace" bn="মার্কেটপ্লেস দেখুন" />
            </Link>
          </div>
        )}

        {products.length > 0 && products.length < MAX && (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">
              <T en="Add a similar product" bn="একই ধরনের পণ্য যোগ করুন" />
            </h2>
            <Suspense key={shownIds.join()} fallback={<Skeleton className="h-[66px] animate-pulse" />}>
              <CompareAdd ids={shownIds} />
            </Suspense>
          </section>
        )}
      </div>
    </BuyerShell>
  );
}
