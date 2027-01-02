import { ProductCard } from "@/features/buyer/ProductCard";
import { serverGet } from "@/features/buyer/server";
import { T } from "@/features/buyer/T";
import type { PublicProduct } from "@/features/buyer/types";

export async function RelatedProducts({ productId }: Readonly<{ productId: string }>) {
  let products: PublicProduct[] = [];
  let failed = false;
  try {
    products = (await serverGet<PublicProduct[]>(`/products/${productId}/related?limit=4`)).data;
  } catch {
    failed = true;
  }
  if (!failed && products.length === 0) return null;

  return (
    <section className="flex flex-col gap-3 lg:col-span-2">
      <h2 className="text-lg font-semibold">
        <T en="Related products" bn="একই ধরনের পণ্য" />
      </h2>
      {failed ? (
        <p role="alert" className="text-sm text-danger">
          <T
            en="Could not load related products. Refresh the page to try again."
            bn="একই ধরনের পণ্য আনা যায়নি। পেজটি রিফ্রেশ করুন।"
          />
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {products.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
