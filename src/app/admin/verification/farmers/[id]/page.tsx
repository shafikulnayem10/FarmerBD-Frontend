"use client";

import { useParams } from "next/navigation";
import type { AdminFarmer } from "@/features/admin/accountTypes";
import { useFormat } from "@/features/admin/format";
import { usePageTitle } from "@/features/admin/pageTitle";
import { useAdminRecord } from "@/features/admin/useAdminList";
import { VerificationDetail } from "@/features/admin/Verification";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

export default function AdminFarmerPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { number } = useFormat();
  const result = useAdminRecord<AdminFarmer>("/admin/farmers", id);
  const farmer = result.record;
  usePageTitle(t("Verification detail", "যাচাইয়ের বিবরণ"));

  // The backend does not send the farmer's bio to admins, so "About" is made from the farm details.
  const about = [
    farmer?.farmSizeAcres && `${number(farmer.farmSizeAcres)} ${t("acres", "একর")}`,
    farmer?.primaryCrops?.join(", "),
    farmer?.addressLine,
  ];

  return (
    <VerificationDetail
      kind="farmers"
      result={result}
      backHref="/admin/verification"
      backLabel={t("Back to list", "তালিকায় ফিরুন")}
      name={farmer?.farmName || t("No farm name yet", "খামারের নাম নেই")}
      noteLabel={t("Admin note", "অ্যাডমিন নোট")}
      notePlaceholder={t("Reason or comment", "কারণ বা মন্তব্য")}
      rows={[
        [t("Owner", "মালিক"), farmer?.fullName],
        [t("Phone", "ফোন"), farmer?.phone],
        [t("District / Upazila", "জেলা / উপজেলা"), `${farmer?.district ? t(farmer.district, placeBn(farmer.district)) : "—"} / ${farmer?.upazila || "—"}`],
        [t("About", "সম্পর্কে"), about.filter(Boolean).join(" · ") || "—"],
      ]}
    />
  );
}
