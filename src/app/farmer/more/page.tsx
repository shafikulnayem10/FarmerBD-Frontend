"use client";

import Link from "next/link";
import {
  LuBell,
  LuChartColumn,
  LuChevronRight,
  LuLock,
  LuMessageSquare,
  LuUser,
  LuWallet,
} from "react-icons/lu";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export default function FarmerMorePage() {
  const { logout } = useAuth();
  const { t } = useLanguage();

  const items = [
    { href: "/farmer/profile", icon: LuUser, label: t("Farm profile", "খামারের প্রোফাইল") },
    { href: "/farmer/subscription", icon: LuWallet, label: t("Subscription", "সাবস্ক্রিপশন") },
    { href: "/farmer/reports", icon: LuChartColumn, label: t("Reports", "রিপোর্ট") },
    { href: "/notifications", icon: LuBell, label: t("Notifications", "নোটিফিকেশন") },
    { href: "/assistant", icon: LuMessageSquare, label: t("Assistant chat", "সহকারী চ্যাট") },
    { href: "/farmer/password", icon: LuLock, label: t("Change password", "পাসওয়ার্ড বদলান") },
  ];

  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex min-h-[66px] items-center gap-3 rounded-card border border-border bg-white px-3 shadow-[0_4px_16px_rgba(8,87,58,0.08)] hover:border-primary"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-soft text-primary">
            <item.icon className="h-5 w-5" aria-hidden />
          </span>
          <span className="flex-1 text-sm font-semibold">{item.label}</span>
          <LuChevronRight className="h-[18px] w-[18px] text-muted" aria-hidden />
        </Link>
      ))}
      <button
        type="button"
        onClick={logout}
        className="min-h-11 rounded-full border border-primary bg-white font-semibold text-primary hover:bg-primary-soft"
      >
        {t("Log out", "লগ আউট")}
      </button>
    </div>
  );
}