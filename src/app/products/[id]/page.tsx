

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/features/buyer/AddToCart";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { ServerError } from "@/features/buyer/PageStates";
import { ProductGallery } from "@/features/buyer/ProductGallery";
import { ProductInfo } from "@/features/buyer/ProductInfo";
import { ProductReviews, ReviewsSkeleton } from "@/features/buyer/ProductReviews";
import { loadProduct } from "@/features/buyer/publicData";
import { RelatedProducts } from "@/features/buyer/RelatedProducts";
import { ReportProduct } from "@/features/buyer/ReportProduct";
import { SaveButton } from "@/features/buyer/SaveButton";
import { T } from "@/features/buyer/T";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

const COMPARE = "relative text-sm font-semibold text-primary after:absolute after:-inset-x-2 after:-inset-y-3";
const TITLE = { en: "Product details", bn: "পণ্যের বিবরণ" };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { data } = await loadProduct((await params).id);
  return { title: `${data?.name ?? TITLE.en} | FarmerBD`, description: data?.description ?? undefined };
}


export default async function ProductPage({ params }: Readonly<ProductPageProps>) {
  const { data: product, error } = await loadProduct((await params).id);

  if (error) {
    return (
      <BuyerShell title={TITLE}>
        <ServerError message={error} />
      </BuyerShell>
    );
  }
  if (!product) notFound();

  return (
    <BuyerShell title={TITLE} desktopTitle={false} cartIcon barAction={<SaveButton productId={product.id} place="bar" />}>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[499px_1fr] lg:grid-rows-[auto_auto_1fr] lg:gap-x-8">
        <div className="relative lg:row-span-3">
          <ProductGallery name={product.name} images={product.images} />
          <SaveButton productId={product.id} place="photo" />
        </div>
        <ProductInfo product={product} />
        <div className="order-last md:order-none">
          <AddToCart product={product} />
        </div>
        <div className="order-1 flex flex-col items-start gap-3 md:order-none">
          <ReportProduct productId={product.id} />
          <Link href={`/compare?ids=${product.id}`} className={`${COMPARE} hidden md:block`}>
            <T en="Compare" bn="তুলনা করুন" />
          </Link>
        </div>
        <section className="flex flex-col gap-3 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              <T en="Reviews" bn="রিভিউ" />
              {product.ratingCount > 0 && ` ★ ${product.ratingAvg.toFixed(1)} (${product.ratingCount})`}
            </h2>
            <Link href={`/compare?ids=${product.id}`} className={`${COMPARE} md:hidden`}>
              <T en="Compare" bn="তুলনা করুন" />
            </Link>
          </div>
          <Suspense fallback={<ReviewsSkeleton />}>
            <ProductReviews productId={product.id} />
          </Suspense>
        </section>
        <Suspense>
          <RelatedProducts productId={product.id} />
        </Suspense>
      </div>
    </BuyerShell>
  );
}
