"use client";

import Link from "next/link";
import {
  LuBell,
  LuChartColumn,
  LuCheck,
  LuChevronRight,
  LuLock,
  LuMessageSquare,
  LuPackage,
  LuTriangleAlert,
  LuUser,
} from "react-icons/lu";
import { Button } from "@/components/Button";
import { BUYER_TYPES } from "@/features/buyer/accountSchema";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import type { BuyerProfile } from "@/features/buyer/types";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function AccountPage() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const { data: profile } = useApi<BuyerProfile>("/buyers/me");

  // The name comes from the login session, so this page works while the profile is loading.
  let details = user?.phone ?? "";
  if (profile) {
    const type = BUYER_TYPES[profile.buyerType];
    const typeName =
      profile.buyerType === "INDIVIDUAL" ? t("Individual buyer", "ব্যক্তিগত ক্রেতা") : t(type.en, type.bn);
    details = `${typeName} · ${profile.phone}`;
  }

  const items = [
    { href: "/account/profile", icon: LuUser, label: user?.fullName ?? "", details },
    { href: "/orders", icon: LuPackage, label: t("My orders", "আমার অর্ডার") },
    { href: "/account/reviews", icon: LuCheck, label: t("My reviews", "আমার রিভিউ") },
    { href: "/account/reports", icon: LuTriangleAlert, label: t("My product reports", "আমার পণ্য রিপোর্ট") },
    { href: "/account/purchases", icon: LuChartColumn, label: t("Purchases report", "কেনাকাটার রিপোর্ট") },
    { href: "/notifications", icon: LuBell, label: t("Notifications", "নোটিফিকেশন") },
    { href: "/assistant", icon: LuMessageSquare, label: t("Assistant chat", "সহকারী চ্যাট") },
    { href: "/account/password", icon: LuLock, label: t("Change password", "পাসওয়ার্ড বদলান") },
  ];

  return (
    <BuyerShell title={{ en: "Account", bn: "অ্যাকাউন্ট" }} tabPage>
      <div className="flex max-w-[720px] flex-col gap-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-[66px] items-center gap-3 rounded-card border border-border bg-white px-3 hover:border-primary"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
              <item.icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{item.label}</span>
              {item.details && <span className="block text-xs text-muted">{item.details}</span>}
            </span>
            <LuChevronRight className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden />
          </Link>
        ))}
        <Button variant="secondary" onClick={logout} className="min-w-45 self-center">
          {t("Log out", "লগ আউট")}
        </Button>
      </div>
    </BuyerShell>
  );
}
