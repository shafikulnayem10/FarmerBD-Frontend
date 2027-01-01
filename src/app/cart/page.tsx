import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { CartView } from "@/features/buyer/CartView";

export const metadata: Metadata = { title: "Cart | FarmerBD" };

export default function CartPage() {
  return (
    <RequireRole role="BUYER">
      <CartView />
    </RequireRole>
  );
}
