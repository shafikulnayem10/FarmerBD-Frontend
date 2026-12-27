"use client";

// "Coming soon" for farmer pages that are not built yet.
// A real folder, for example farmer/profile/page.tsx, automatically replaces this for that page.
import { notFound, useParams } from "next/navigation";
import { useLanguage } from "@/lib/language";

const TITLES: Record<string, [string, string]> = {
  products: ["Products", "পণ্য"],
  orders: ["Orders", "অর্ডার"],
  analytics: ["Analytics", "বিশ্লেষণ"],
  profile: ["Farm profile", "খামারের প্রোফাইল"],
  subscription: ["Subscription", "সাবস্ক্রিপশন"],
  reports: ["Reports", "রিপোর্ট"],
  password: ["Change password", "পাসওয়ার্ড বদলান"],
};

export default function FarmerComingSoonPage() {
  const { section } = useParams<{ section: string }>();
  const { t } = useLanguage();
  if (!Object.hasOwn(TITLES, section)) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">{t(...TITLES[section])}</h1>
      <p className="mt-2 text-muted">{t("This page is coming soon.", "এই পেজটি শীঘ্রই আসছে।")}</p>
    </>
  );
}