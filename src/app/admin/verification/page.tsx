"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/Button";
import type { AdminFarmer, AdminTransporter } from "@/features/admin/accountTypes";
import { AddTransporterDialog } from "@/features/admin/AddTransporterDialog";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import { VEHICLES } from "@/features/admin/labels";
import { useAdminList } from "@/features/admin/useAdminList";
import { VerificationActions } from "@/features/admin/Verification";
import { useLanguage } from "@/lib/language";

const TABS = [
  { key: "farmers", href: "/admin/verification", en: "Farmers", bn: "কৃষক" },
  { key: "transporters", href: "/admin/verification?tab=transporters", en: "Transporters", bn: "পরিবহনকারী" },
];
const NAME = "hover:text-primary hover:underline";

export default function AdminVerificationPage() {
  return (
    <Suspense>
      <Verification />
    </Suspense>
  );
}

function Verification() {
  const { t } = useLanguage();
  const current = useSearchParams().get("tab") === "transporters" ? "transporters" : "farmers";

  return (
    <>
      <nav className="flex gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={tab.key === current ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
              tab.key === current ? "border-primary bg-primary text-white" : "border-border bg-white hover:bg-primary-soft!"
            }`}
          >
            {t(tab.en, tab.bn)}
          </Link>
        ))}
      </nav>
      {current === "farmers" ? <Farmers /> : <Transporters />}
    </>
  );
}

function Farmers() {
  const { t } = useLanguage();
  const list = useAdminList<AdminFarmer>("/admin/farmers");

  return (
    <DataTable
      list={list}
      emptyTitle={t("No farmers yet", "এখনো কোনো কৃষক নেই")}
      columns={[
        {
          label: t("Farm", "খামার"),
          width: "w-[22%]",
          cell: (farmer) => (
            <Link href={`/admin/verification/farmers/${farmer.id}`} className={NAME}>
              {farmer.farmName || t("No farm name yet", "খামারের নাম নেই")}
            </Link>
          ),
        },
        { label: t("Owner", "মালিক"), width: "w-[22%]", cell: (farmer) => farmer.fullName },
        { label: t("District", "জেলা"), width: "w-[17%]", cell: (farmer) => farmer.district || "—" },
        { label: t("Status", "অবস্থা"), width: "w-[14%]", cell: (farmer) => <CodeBadge status={farmer.verificationStatus} /> },
        {
          label: t("Action", "করণীয়"),
          width: "w-[25%]",
          cell: (farmer) => <VerificationActions kind="farmers" subject={farmer} onDone={list.reload} />,
        },
      ]}
    />
  );
}

function Transporters() {
  const { t } = useLanguage();
  const { number } = useFormat();
  const [adding, setAdding] = useState(false);
  const list = useAdminList<AdminTransporter>("/admin/transporters");

  return (
    <>
      <div className="flex justify-end">
        <Button size="small" onClick={() => setAdding(true)}>+ {t("Add transporter", "পরিবহনকারী যোগ করুন")}</Button>
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No transporters yet", "এখনো কোনো পরিবহনকারী নেই")}
        columns={[
          {
            label: t("Driver", "চালক"),
            width: "w-[20%]",
            cell: (driver) => (
              <Link href={`/admin/verification/transporters/${driver.id}`} className={NAME}>{driver.fullName}</Link>
            ),
          },
          {
            label: t("Vehicle", "গাড়ি"),
            width: "w-[21%]",
            cell: (driver) => {
              const vehicle = VEHICLES[driver.vehicleType];
              return `${vehicle ? t(vehicle.en, vehicle.bn) : driver.vehicleType} · ${number(driver.capacityKg)} ${t("kg", "কেজি")}`;
            },
          },
          { label: t("Districts", "জেলাসমূহ"), width: "w-[20%]", cell: (driver) => driver.serviceDistricts.join(", ") },
          { label: t("Status", "অবস্থা"), width: "w-[14%]", cell: (driver) => <CodeBadge status={driver.verificationStatus} /> },
          {
            label: t("Action", "করণীয়"),
            width: "w-[25%]",
            cell: (driver) => <VerificationActions kind="transporters" subject={driver} onDone={list.reload} />,
          },
        ]}
      />
      {adding && <AddTransporterDialog onClose={() => setAdding(false)} onDone={list.reload} />}
    </>
  );
}
