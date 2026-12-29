"use client";

import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export default function FarmerHomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <>
      <p className="text-xl font-bold">
        {t("Welcome", "স্বাগতম")}, {user?.fullName}
      </p>
      <p className="mt-2 text-muted">{t("Your dashboard will appear here.", "আপনার ড্যাশবোর্ড এখানে দেখা যাবে।")}</p>
    </>
  );
}