import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequireRole } from "@/components/RequireRole";
import { BuyNowView } from "@/features/buyer/BuyNowView";

export const metadata: Metadata = { title: "Buy now | FarmerBD" };

/** /checkout/buy-now?product=<id>&quantity=10 */
export default async function BuyNowPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ product?: string | string[]; quantity?: string | string[] }> }>) {
  const { product, quantity } = await searchParams;
  if (typeof product !== "string" || typeof quantity !== "string" || !/^[0-9a-f-]{36}$/i.test(product)) notFound();

  return (
    <RequireRole role="BUYER">
      <BuyNowView productId={product} quantity={quantity} />
    </RequireRole>
  );
}
