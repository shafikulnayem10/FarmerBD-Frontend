import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { OrderPlaced } from "@/features/buyer/OrderPlaced";

export const metadata: Metadata = { title: "Order placed | FarmerBD" };

/** The id is the checkout group. One checkout can have orders of more than one farmer. */
export default async function OrderPlacedPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return (
    <RequireRole role="BUYER">
      <OrderPlaced groupId={encodeURIComponent(id)} />
    </RequireRole>
  );
}
