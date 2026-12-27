"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export default function FarmerMorePage() {
  const { logout } = useAuth();
  const { t } = useLanguage();

  const items = [
    { href: "/farmer/profile", label: t("Farm profile", "খামারের প্রোফাইল") },
    { href: "/farmer/subscription", label: t("Subscription", "সাবস্ক্রিপশন") },
    { href: "/farmer/reports", label: t("Reports", "রিপোর্ট") },
    { href: "/notifications", label: t("Notifications", "নোটিফিকেশন") },
    { href: "/assistant", label: t("Assistant chat", "সহকারী চ্যাট") },
    { href: "/farmer/password", label: t("Change password", "পাসওয়ার্ড বদলান") },
  ];
  const row = "block w-full rounded-card border border-border bg-white px-4 py-3 text-left";

  return (
    <div className="mx-auto flex max-w-md flex-col gap-3">
      <h1 className="text-2xl font-bold">{t("More", "আরও")}</h1>
      {items.map((item) => (
        <Link key={item.href} href={item.href} className={row}>
          {item.label}
        </Link>
      ))}
      <button type="button" onClick={logout} className={`${row} font-semibold text-danger`}>
        {t("Log out", "লগ আউট")}
      </button>
    </div>
  );
}