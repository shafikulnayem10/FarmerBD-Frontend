import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { WriteReview } from "@/features/buyer/WriteReview";

export const metadata: Metadata = { title: "Write review | FarmerBD" };

/** /orders/<order id>/review?item=<order item id> */
export default async function WriteReviewPage({
  params,
  searchParams,
}: Readonly<{ params: Promise<{ id: string }>; searchParams: Promise<{ item?: string | string[] }> }>) {
  const { id } = await params;
  const { item } = await searchParams;
  return (
    <RequireRole role="BUYER">
      <WriteReview orderId={encodeURIComponent(id)} itemId={typeof item === "string" ? item : ""} />
    </RequireRole>
  );
}
