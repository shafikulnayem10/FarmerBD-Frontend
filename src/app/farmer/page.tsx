"use client";

// Note: The real dashboard is issue #9.
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export default function FarmerHomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <>
      <h1 className="text-2xl font-bold">
        {t("Welcome", "স্বাগতম")}, {user?.fullName}
      </h1>
      <p className="mt-2 text-muted">{t("Your dashboard will appear here.", "আপনার ড্যাশবোর্ড এখানে দেখা যাবে।")}</p>
    </>
  );
}