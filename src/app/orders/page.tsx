import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { OrderList } from "@/features/buyer/OrderList";

export const metadata: Metadata = { title: "My orders | FarmerBD" };

/** /orders?status=PENDING&page=2 */
export default async function OrdersPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ status?: string | string[]; page?: string | string[] }> }>) {
  const { status, page } = await searchParams;
  const known = ["PENDING", "IN_TRANSIT", "DELIVERED", "COMPLETED", "CANCELLED"];
  const wanted = Number(page);

  return (
    <RequireRole role="BUYER">
      <OrderList
        status={typeof status === "string" && known.includes(status) ? status : ""}
        page={Number.isInteger(wanted) && wanted >= 1 && wanted <= 10000 ? wanted : 1}
      />
    </RequireRole>
  );
}
