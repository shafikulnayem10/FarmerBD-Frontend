"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LuBell, LuChevronLeft, LuGlobe, LuHouse, LuLogOut, LuPackage, LuSearch, LuTruck, LuWallet } from "react-icons/lu";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { PageTitleContext } from "@/features/admin/pageTitle";
import { UnreadBadge } from "@/features/notifications/UnreadBadge";
import { BackLinkContext } from "@/features/transporter/backLink";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const SIDE_ROW =
  "flex min-h-10 items-center gap-3 rounded-control px-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-white";

export function TransporterShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const [backLink, setBackLink] = useState(""); // set by a page that was opened from another tab
  const pathname = usePathname();
  const section = (backLink || pathname).split("/")[2] ?? "";
  const [pageTitle, setPageTitle] = useState(""); // set by a page, for example "Delivery FBD-1042"
  const isHome = section === "";
  const isSubPage = section === "vehicle" || section === "password"; // opened from Home
  const backHref = backLink || (isSubPage ? "/transporter" : ""); // a page with Back has no bottom tabs

  const titles: Record<string, string> = {
    "": user?.fullName ?? "FarmerBD",
    jobs: t("Available jobs", "খালি কাজ"),
    deliveries: t("Active delivery", "চলমান ডেলিভারি"),
    earnings: t("Earnings", "আয়"),
    vehicle: t("Vehicle profile", "গাড়ির প্রোফাইল"),
    password: t("Change password", "পাসওয়ার্ড বদলান"),
  };

  const sideLinks = [
    { key: "", href: "/transporter", icon: LuHouse, label: t("Home", "হোম") },
    { key: "jobs", href: "/transporter/jobs", icon: LuPackage, label: titles.jobs },
    { key: "deliveries", href: "/transporter/deliveries", icon: LuTruck, label: titles.deliveries },
    { key: "earnings", href: "/transporter/earnings", icon: LuWallet, label: titles.earnings },
    { key: "vehicle", href: "/transporter/vehicle", icon: LuTruck, label: t("Vehicle", "গাড়ি") },
    { key: "notifications", href: "/notifications", icon: LuBell, label: t("Notifications", "নোটিফিকেশন") },
  ];

  const tabs = [
    { key: "", href: "/transporter", icon: LuHouse, label: t("Home", "হোম") },
    { key: "jobs", href: "/transporter/jobs", icon: LuSearch, label: t("Jobs", "কাজ") },
    { key: "deliveries", href: "/transporter/deliveries", icon: LuTruck, label: t("Delivery", "ডেলিভারি") },
    { key: "earnings", href: "/transporter/earnings", icon: LuWallet, label: t("Earnings", "আয়") },
  ];

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col gap-1 overflow-y-auto bg-primary-deep p-4 text-white md:flex">
        <Link href="/" className="mb-2 flex items-center gap-2 font-semibold">
          <Logo onDark />
          {t("FarmerBD Transporter", "FarmerBD পরিবহন")}
        </Link>
        <nav aria-label={t("Transporter menu", "পরিবহনকারী মেনু")} className="flex flex-col gap-1">
          {sideLinks.map((link) => {
            const active = section === link.key;
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`${SIDE_ROW} ${active ? "bg-white/15 font-semibold" : "text-white/85 hover:bg-white/10"}`}
              >
                <link.icon className={`h-5 w-5 shrink-0 ${active ? "text-sun" : ""}`} aria-hidden />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className={`${SIDE_ROW} text-white/85 hover:bg-white/10`}>
          <LuGlobe className="h-5 w-5 shrink-0" aria-hidden />
          {t("Website home", "ওয়েবসাইটের হোম")}
        </Link>
        <button type="button" onClick={logout} className={`${SIDE_ROW} text-white/85 hover:bg-white/10`}>
          <LuLogOut className="h-5 w-5 shrink-0" aria-hidden />
          {t("Log out", "লগ আউট")}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`flex h-14 items-center gap-3 px-4 md:h-16 md:border-b md:border-border md:bg-white md:px-6 md:text-text ${
            isHome ? "bg-primary-deep text-white" : "border-b border-border bg-white text-text"
          }`}
        >
          {backHref && (
            <Link
              href={backHref}
              className="relative flex items-center gap-1 py-2 text-sm font-semibold after:absolute after:-inset-x-3 after:-inset-y-1 md:text-primary"
            >
              <LuChevronLeft className="h-5 w-5" aria-hidden />
              <span className="sr-only md:not-sr-only">{t("Back", "ফিরে যান")}</span>
            </Link>
          )}
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold md:text-xl">{pageTitle || (titles[section] ?? "FarmerBD")}</h1>
          <LanguageToggle />
          {isHome && (
            <Link
              href="/notifications"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center md:text-primary"
            >
              <LuBell className="h-6 w-6" aria-hidden />
              <span className="sr-only">{t("Notifications", "নোটিফিকেশন")}</span>
              <UnreadBadge />
            </Link>
          )}
        </header>

        <main className="w-full max-w-[1048px] flex-1 p-4 pb-24 md:p-6">
          <PageTitleContext value={setPageTitle}>
            <BackLinkContext value={setBackLink}>{children}</BackLinkContext>
          </PageTitleContext>
        </main>
      </div>

      {!backHref && (
        <nav aria-label={t("Transporter tabs", "পরিবহনকারী ট্যাব")} className="fixed inset-x-0 bottom-0 z-20 flex h-16 border-t border-border bg-white md:hidden">
          {tabs.map((tab) => {
            const active = section === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${active ? "font-semibold text-primary" : "text-muted"}`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-primary-soft" : ""}`}>
                  <tab.icon className="h-5 w-5" aria-hidden />
                </span>
                {tab.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
