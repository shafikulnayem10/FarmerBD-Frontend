"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuBell,
  LuChartColumn,
  LuChevronLeft,
  LuFileText,
  LuHouse,
  LuLeaf,
  LuLock,
  LuLogOut,
  LuMenu,
  LuMessageSquare,
  LuPackage,
  LuTruck,
  LuUser,
  LuWallet,
} from "react-icons/lu";
import { LanguageToggle } from "@/components/LanguageToggle";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";
import { UnreadBadge } from "@/features/notifications/UnreadBadge";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const FROM_MORE = ["profile", "subscription", "reports", "password"];

export function FarmerShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const inFarmer = pathname.startsWith("/farmer");
  const section = pathname.split("/")[inFarmer ? 2 : 1] ?? "";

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
    notifications: t("Notifications", "নোটিফিকেশন"),
    payment: t("Payment result", "পেমেন্টের ফলাফল"),
    assistant: t("Assistant", "সহায়ক"),
  };

  const tabs = [
    { key: "", href: "/farmer", icon: LuHouse, label: t("Home", "হোম") },
    { key: "products", href: "/farmer/products", icon: LuLeaf, label: t("Products", "পণ্য") },
    { key: "orders", href: "/farmer/orders", icon: LuPackage, label: t("Orders", "অর্ডার") },
    { key: "analytics", href: "/farmer/analytics", icon: LuChartColumn, label: t("Insights", "বিশ্লেষণ") },
    { key: "more", href: "/farmer/more", icon: LuMenu, label: t("More", "আরও") },
  ];
  const activeTab = tabs.some((tab) => tab.key === section) ? section : "more";

  const sideLinks = [
    { key: "", href: "/farmer", icon: LuHouse, label: t("Overview", "সারসংক্ষেপ") },
    { key: "products", href: "/farmer/products", icon: LuPackage, label: titles.products },
    { key: "orders", href: "/farmer/orders", icon: LuTruck, label: titles.orders },
    { key: "analytics", href: "/farmer/analytics", icon: LuChartColumn, label: titles.analytics },
    { key: "reports", href: "/farmer/reports", icon: LuFileText, label: titles.reports },
    { key: "subscription", href: "/farmer/subscription", icon: LuWallet, label: titles.subscription },
    { key: "profile", href: "/farmer/profile", icon: LuUser, label: titles.profile },
    { key: "notifications", href: "/notifications", icon: LuBell, label: t("Notifications", "নোটিফিকেশন") },
    { key: "assistant", href: "/assistant", icon: LuMessageSquare, label: t("Assistant chat", "সহকারী চ্যাট") },
    { key: "password", href: "/farmer/password", icon: LuLock, label: titles.password },
  ];

  // ["", "farmer", section, id, subPage]
  const parts = pathname.split("/");
  let backHref: string | null = null;
  if (parts.length > 4) backHref = parts.slice(0, 4).join("/");
  else if (parts.length > 3) backHref = `/farmer/${section}`;
  else if (FROM_MORE.includes(section)) backHref = "/farmer/more";
  else if (section === "notifications") backHref = "/farmer";
  else if (section === "assistant") backHref = parts.length > 2 ? "/assistant" : "/farmer/more";

  const productPage = section === "products" ? parts[3] : undefined;
  let title = titles[section] ?? "FarmerBD";
  if (productPage) title = productPage === "new" ? t("Add product", "পণ্য যোগ করুন") : t("Edit product", "পণ্য সম্পাদনা");
  if (productPage && parts[4] === "photos") title = t("Product photos", "পণ্যের ছবি");
  if (productPage && parts[4] === "stock") title = t("Adjust stock", "স্টক বদলান");

  const insightTitles: Record<string, string> = {
    premium: t("Premium analytics", "প্রিমিয়াম বিশ্লেষণ"),
    reviews: t("Reviews", "রিভিউ"),
    demand: t("Demand & season", "চাহিদা ও মৌসুম"),
  };
  const insightPage = section === "analytics" ? parts[3] : undefined;
  if (insightPage) title = insightTitles[insightPage] ?? title;

  const hideTabs = section === "profile" || section === "password" || section === "payment" || section === "reports" || section === "subscription" || section === "assistant" || Boolean(productPage) || Boolean(insightPage);

  const sideRow = "flex items-center gap-3 rounded-control border-l-4 px-3 py-2 text-left text-sm";
  const sideIdle = "border-transparent font-medium hover:bg-primary-soft";
  const isHome = section === "";

  return (
    <div className={`flex min-h-screen flex-col ${hideTabs ? "" : "pb-16 md:pb-0"}`}>
      <SiteNavbar className="hidden md:block" />

      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[232px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-border bg-white p-4 md:flex">
          <p className="mb-2 px-3 text-xs font-bold text-muted">{t("FARMER MENU", "কৃষক মেনু")}</p>
          <nav aria-label={t("Farmer menu", "কৃষক মেনু")} className="flex flex-col gap-1">
            {sideLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={section === link.key ? "page" : undefined}
                className={`${sideRow} ${
                  section === link.key ? "border-primary bg-primary-soft font-semibold text-primary" : sideIdle
                }`}
              >
                <link.icon className="h-5 w-5 shrink-0" aria-hidden />
                {link.label}
              </Link>
            ))}
          </nav>
          <button type="button" onClick={logout} className={`${sideRow} ${sideIdle}`}>
            <LuLogOut className="h-5 w-5 shrink-0" aria-hidden />
            {t("Log out", "লগ আউট")}
          </button>
          <p className="mt-auto px-3 pt-4 text-xs text-muted">{t("FarmerBD workspace", "FarmerBD ওয়ার্কস্পেস")}</p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          
          <header
            className={`flex h-14 items-center gap-3 px-4 md:mx-auto md:h-auto md:w-full md:max-w-[1280px] md:border-b-0 md:bg-transparent! md:px-8 md:pt-6 md:text-text ${
              isHome ? "bg-primary-deep text-white" : "border-b border-border bg-white text-text"
            }`}
          >
            {backHref && (
              <Link href={backHref} className="relative flex items-center gap-1 py-2 font-semibold after:absolute after:-inset-x-3 after:-inset-y-1 md:text-primary">
                <LuChevronLeft className="h-5 w-5" aria-hidden />
                <span className="sr-only md:not-sr-only">{t("Back", "ফিরে যান")}</span>
              </Link>
            )}
            <h1 className="min-w-0 flex-1 truncate text-lg font-semibold md:text-xl md:font-bold">
              {title}
            </h1>
            <div className="md:hidden">
              <LanguageToggle />
            </div>
            {isHome && (
              <Link
                href="/notifications"
                className="relative flex h-11 w-11 items-center justify-center md:hidden"
              >
                <LuBell className="h-6 w-6" aria-hidden />
                <span className="sr-only">{t("Notifications", "নোটিফিকেশন")}</span>
                <UnreadBadge />
              </Link>
            )}
          </header>

          <main className="mx-auto min-h-screen w-full max-w-[1280px] flex-1 p-4 md:p-8">{children}</main>
        </div>
      </div>

      <SiteFooter />

      {/* Phone bottom tabs */}
      <nav
        aria-label={t("Farmer tabs", "কৃষক ট্যাব")}
        className={`fixed inset-x-0 bottom-0 h-16 border-t border-border bg-white shadow-[0_-4px_16px_rgba(8,87,58,0.08)] md:hidden ${
          hideTabs ? "hidden" : "flex"
        }`}
      >
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={activeTab === tab.key ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${
              activeTab === tab.key ? "font-semibold text-primary" : "text-muted"
            }`}
          >
            <span
              className={`flex h-7 w-12 items-center justify-center rounded-full ${
                activeTab === tab.key ? "bg-primary-soft" : ""
              }`}
            >
              <tab.icon className="h-5 w-5" aria-hidden />
            </span>
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}