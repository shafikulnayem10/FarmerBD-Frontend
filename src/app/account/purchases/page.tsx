import type { Metadata } from "next";
import { PurchasesReport } from "@/features/buyer/PurchasesReport";

export const metadata: Metadata = { title: "Purchases report | FarmerBD" };

export default function PurchasesPage() {
  return <PurchasesReport />;
}
