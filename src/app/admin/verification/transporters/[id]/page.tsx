"use client";

import { useParams } from "next/navigation";
import type { AdminTransporter } from "@/features/admin/accountTypes";
import { useFormat } from "@/features/admin/format";
import { VEHICLES } from "@/features/admin/labels";
import { usePageTitle } from "@/features/admin/pageTitle";
import { useAdminRecord } from "@/features/admin/useAdminList";
import { VerificationDetail } from "@/features/admin/Verification";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

export default function AdminTransporterPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { number } = useFormat();
  const result = useAdminRecord<AdminTransporter>("/admin/transporters", id);
  const driver = result.record;
  const vehicle = VEHICLES[driver?.vehicleType ?? ""];
  const reasonLabel = t("Reason (for rejection)", "কারণ (প্রত্যাখ্যানের জন্য)");
  usePageTitle(driver?.fullName ?? t("Verification detail", "যাচাইয়ের বিবরণ"));

  return (
    <VerificationDetail
      kind="transporters"
      result={result}
      backHref="/admin/verification?tab=transporters"
      backLabel={t("Back", "ফিরুন")}
      name={driver?.fullName}
      noteLabel={reasonLabel}
      notePlaceholder={t("Optional when approving", "অনুমোদনে ঐচ্ছিক")}
      rows={[
        [t("Phone", "ফোন"), driver?.phone],
        [t("Vehicle", "গাড়ি"), `${vehicle ? t(vehicle.en, vehicle.bn) : driver?.vehicleType} · ${number(driver?.capacityKg ?? 0)} ${t("kg", "কেজি")}`],
        [t("Vehicle number", "গাড়ির নম্বর"), driver?.vehicleNumber],
        [t("Licence", "লাইসেন্স"), driver?.licenseNumber],
        [t("Districts", "জেলাসমূহ"), driver?.serviceDistricts.map((name) => t(name, placeBn(name))).join(", ")],
        ...(driver?.rejectionReason ? [[t("Rejected because", "প্রত্যাখ্যানের কারণ"), driver.rejectionReason] as [string, string]] : []),
      ]}
    />
  );
}
