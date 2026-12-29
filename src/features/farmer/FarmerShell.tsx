"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const ICONS = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  leaf: "M5 19C5 10 11 5 20 5c0 9-5 15-14 15M5 19l8-8",
  box: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  chart: "M4 20h16M7 17v-5M12 17V6M17 17v-8",
  menu: "M4 6h16M4 12h16M4 18h16",
  bell: "M18 9a6 6 0 10-12 0c0 6-2 8-2 8h16s-2-2-2-8M10 20a2 2 0 004 0",
  back: "M15 5l-7 7 7 7",
};

// Pages opened from the "More" tab on a phone
const FROM_MORE = ["profile", "subscription", "reports", "password"];

function Icon({ path, className = "h-6 w-6" }: Readonly<{ path: string; className?: string }>) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export function FarmerShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const pathname = usePathname();

  
  const section = pathname.split("/")[2] ?? "";

  const titles: Record<string, string> = {
    "": user?.fullName ?? "FarmerBD",
    products: t("Products", "পণ্য"),
    orders: t("Orders", "অর্ডার"),
    analytics: t("Analytics", "বিশ্লেষণ"),
    reports: t("Reports", "রিপোর্ট"),
    subscription: t("Subscription", "সাবস্ক্রিপশন"),
    profile: t("Farm profile", "খামারের প্রোফাইল"),
    password: t("Change password", "পাসওয়ার্ড বদলান"),
    more: t("More", "আরও"),
  };

  const tabs = [
    { key: "", href: "/farmer", icon: ICONS.home, label: t("Home", "হোম") },
    { key: "products", href: "/farmer/products", icon: ICONS.leaf, label: t("Products", "পণ্য") },
    { key: "orders", href: "/farmer/orders", icon: ICONS.box, label: t("Orders", "অর্ডার") },
    { key: "analytics", href: "/farmer/analytics", icon: ICONS.chart, label: t("Insights", "বিশ্লেষণ") },
    { key: "more", href: "/farmer/more", icon: ICONS.menu, label: t("More", "আরও") },
  ];
  const activeTab = tabs.some((tab) => tab.key === section) ? section : "more";

  const sideLinks = [
    { key: "", href: "/farmer", label: t("Overview", "সারসংক্ষেপ") },
    ...["products", "orders", "analytics", "reports", "subscription", "profile"].map((key) => ({
      key,
      href: `/farmer/${key}`,
      label: titles[key],
    })),
    { key: "notifications", href: "/notifications", label: t("Notifications", "নোটিফিকেশন") },
    { key: "assistant", href: "/assistant", label: t("Assistant chat", "সহকারী চ্যাট") },
    { key: "password", href: "/farmer/password", label: titles.password },
  ];

  let backHref: string | null = null;
  if (pathname.split("/").length > 3) backHref = `/farmer/${section}`;
  else if (FROM_MORE.includes(section)) backHref = "/farmer/more";

  const sideRow = "rounded-control px-3 py-2 text-left text-sm font-medium";

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-[232px]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-[232px] flex-col gap-1 overflow-y-auto bg-linear-to-b from-primary to-primary-deep p-4 text-white md:flex">
        <Link href="/farmer" className="mb-3 flex items-center gap-2 py-2 font-bold">
          <Icon path={ICONS.leaf} />
          FarmerBD Farmer
        </Link>
        <nav className="flex flex-col gap-1">
          {sideLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={section === link.key ? "page" : undefined}
              className={`${sideRow} ${section === link.key ? "bg-white/20" : "hover:bg-white/10"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button type="button" onClick={logout} className={`${sideRow} hover:bg-white/10`}>
          {t("Log out", "লগ আউট")}
        </button>
      </aside>

      {/* Top bar: green on a phone, white on desktop */}
      <header className="flex h-14 items-center gap-3 bg-linear-to-r from-primary-deep to-primary px-4 text-white md:h-16 md:border-b md:border-border md:bg-white md:bg-none md:px-8 md:text-text">
        {backHref && (
          <Link href={backHref} className="flex items-center gap-1 py-2 font-semibold md:text-primary">
            <Icon path={ICONS.back} className="h-5 w-5" />
            <span className="sr-only md:not-sr-only">{t("Back", "ফিরে যান")}</span>
          </Link>
        )}
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold md:text-xl md:font-bold">
          {titles[section] ?? "FarmerBD"}
        </h1>
        <LanguageToggle />
        {section === "" && (
          <Link
            href="/notifications"
            aria-label={t("Notifications", "নোটিফিকেশন")}
            className="flex h-11 w-11 items-center justify-center md:hidden"
          >
            <Icon path={ICONS.bell} />
          </Link>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1280px] p-4 md:p-8">{children}</main>

      {/* Phone bottom tabs */}
      <nav className="fixed inset-x-0 bottom-0 flex h-16 border-t border-border bg-white shadow-[0_-4px_16px_rgba(8,87,58,0.08)] md:hidden">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={activeTab === tab.key ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${
              activeTab === tab.key ? "font-semibold text-primary" : "text-muted"
            }`}
          >
            <Icon path={tab.icon} />
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}