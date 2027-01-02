import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { Wishlist } from "@/features/buyer/Wishlist";

export const metadata: Metadata = { title: "Wishlist | FarmerBD" };

export default function SavedPage() {
  return (
    <RequireRole role="BUYER">
      <Wishlist />
    </RequireRole>
  );
}
