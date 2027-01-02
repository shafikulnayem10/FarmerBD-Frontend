"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/Button";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import type { AdminDelivery } from "@/features/admin/orderTypes";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { StatusSelect } from "@/features/admin/StatusSelect";
import { useAdminList } from "@/features/admin/useAdminList";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

const DELIVERY_STATUSES = ["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"];

export default function AdminDeliveriesPage() {
  const { t } = useLanguage();
  const { money } = useFormat();
  const [status, setStatus] = useState("");
  const [cancelling, setCancelling] = useState<AdminDelivery | null>(null);
  const list = useAdminList<AdminDelivery>("/admin/deliveries", { status });

  return (
    <>
      <div className="md:max-w-[325px]">
        <StatusSelect
          label={t("Status", "অবস্থা")}
          all={t("All statuses", "সব অবস্থা")}
          codes={DELIVERY_STATUSES}
          value={status}
          onChange={setStatus}
        />
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No deliveries found", "কোনো ডেলিভারি পাওয়া যায়নি")}
        emptyMessage={status ? t("Try another filter.", "ফিল্টার বদলে দেখুন।") : undefined}
        columns={[
          {
            label: t("Order", "অর্ডার"),
            width: "w-[13%]",
            keepWords: true,
            cell: (delivery) => (
              <Link href={`/admin/orders/${delivery.orderId}`} className="hover:text-primary hover:underline">{delivery.orderNumber}</Link>
            ),
          },
          { label: t("Transporter", "পরিবহনকারী"), width: "w-[22%]", keepWords: true, cell: (delivery) => delivery.transporterName || "—" },
          { label: t("Route", "রুট"), width: "w-[22%]", keepWords: true, cell: (delivery) => t(`${delivery.pickupDistrict} → ${delivery.dropDistrict}`, placeBn(`${delivery.pickupDistrict} → ${delivery.dropDistrict}`)) },
          {
            label: t("Fare", "ভাড়া"),
            width: "w-[13%]",
            cell: (delivery) => <span className="whitespace-nowrap">{money(delivery.fareAmount)}</span>,
          },
          { label: t("Status", "অবস্থা"), width: "w-[16%]", cell: (delivery) => <CodeBadge status={delivery.status} /> },
          {
            label: t("Action", "করণীয়"),
            width: "w-[14%]",
            // The backend cancels a delivery only before pickup.
            cell: (delivery) =>
              delivery.status === "ASSIGNED" ? (
                <Button size="small" variant="secondary" onClick={() => setCancelling(delivery)}>{t("Cancel", "বাতিল")}</Button>
              ) : "—",
          },
        ]}
      />
      {cancelling && (
        <ReasonDialog
          done={t("Delivery cancelled", "ডেলিভারি বাতিল হয়েছে")}
          change={(reason) => api.patch(`/admin/deliveries/${cancelling.id}/cancel`, { reason })}
          onDone={list.reload}
          onClose={() => setCancelling(null)}
        />
      )}
    </>
  );
}
