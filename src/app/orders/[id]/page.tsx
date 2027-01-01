import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { OrderDetails } from "@/features/buyer/OrderDetails";

export const metadata: Metadata = { title: "Order | FarmerBD" };

export default async function OrderPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return (
    <RequireRole role="BUYER">
      <OrderDetails orderId={encodeURIComponent(id)} />
    </RequireRole>
  );
}
