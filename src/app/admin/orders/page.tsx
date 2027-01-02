"use client";

import Link from "next/link";
import { useState } from "react";
import { Select } from "@/components/FormFields";
import { CodeBadge, PaymentBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import type { OrderRow } from "@/features/admin/orderTypes";
import { StatusSelect } from "@/features/admin/StatusSelect";
import { useAdminList } from "@/features/admin/useAdminList";
import { useLanguage } from "@/lib/language";
import { BD_LOCATIONS, placeBn } from "@/lib/locations";

const ORDER_STATUSES = [
  "PAYMENT_PENDING", "PENDING", "ACCEPTED", "REJECTED", "PREPARING",
  "READY_FOR_PICKUP", "IN_TRANSIT", "DELIVERED", "COMPLETED", "CANCELLED",
];
const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUND_PENDING", "REFUNDED"];
const DISTRICTS = Object.values(BD_LOCATIONS).flat().sort();

export default function AdminOrdersPage() {
  const { t } = useLanguage();
  const { money } = useFormat();
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [district, setDistrict] = useState("");
  const list = useAdminList<OrderRow>("/admin/orders", { status, paymentStatus, district });

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3 md:gap-3">
        <StatusSelect
          label={t("Status", "অবস্থা")}
          all={t("All statuses", "সব অবস্থা")}
          codes={ORDER_STATUSES}
          value={status}
          onChange={setStatus}
        />
        <StatusSelect
          label={t("Payment status", "পেমেন্টের অবস্থা")}
          all={t("All payments", "সব পেমেন্ট")}
          codes={PAYMENT_STATUSES}
          value={paymentStatus}
          onChange={setPaymentStatus}
        />
        <Select label={t("District", "জেলা")} value={district} onChange={(event) => setDistrict(event.target.value)}>
          <option value="">{t("All districts", "সব জেলা")}</option>
          {DISTRICTS.map((name) => <option key={name} value={name}>{t(name, placeBn(name))}</option>)}
        </Select>
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No orders found", "কোনো অর্ডার পাওয়া যায়নি")}
        emptyMessage={t("Try another filter.", "ফিল্টার বদলে দেখুন।")}
        columns={[
          {
            label: t("Order", "অর্ডার"),
            width: "w-[13%]",
            keepWords: true,
            cell: (order) => (
              <Link href={`/admin/orders/${order.id}`} className="hover:text-primary hover:underline">{order.orderNumber}</Link>
            ),
          },
          { label: t("Buyer", "ক্রেতা"), width: "w-[17%]", keepWords: true, cell: (order) => order.shipping.recipientName },
          { label: t("Farm", "খামার"), width: "w-[17%]", keepWords: true, cell: (order) => order.farmName || "—" },
          {
            label: t("Total", "মোট"),
            width: "w-[14%]",
            cell: (order) => <span className="whitespace-nowrap">{money(order.totalAmount)}</span>,
          },
          { label: t("Status", "অবস্থা"), width: "w-[21%]", cell: (order) => <CodeBadge status={order.status} /> },
          { label: t("Payment", "পেমেন্ট"), width: "w-[18%]", cell: (order) => <PaymentBadge order={order} /> },
        ]}
      />
    </>
  );
}
