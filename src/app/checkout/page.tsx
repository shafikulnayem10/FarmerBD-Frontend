import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { CheckoutView } from "@/features/buyer/CheckoutView";

export const metadata: Metadata = { title: "Checkout | FarmerBD" };

/** /checkout?addressId=<id> */
export default async function CheckoutPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ addressId?: string | string[] }> }>) {
  const { addressId } = await searchParams;
  const startAddressId = typeof addressId === "string" && /^[0-9a-f-]{36}$/i.test(addressId) ? addressId : "";

  return (
    <RequireRole role="BUYER">
      <CheckoutView startAddressId={startAddressId} />
    </RequireRole>
  );
}
