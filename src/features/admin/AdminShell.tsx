"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LuChevronLeft } from "react-icons/lu";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";
import { ADMIN_LINKS, ADMIN_TABS, ADMIN_TITLES } from "@/features/admin/navigation";
import { PageTitleContext } from "@/features/admin/pageTitle";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const ROW = "relative flex min-h-9 items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm";

export function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const [pageTitle, setPageTitle] = useState("");
  const section = usePathname().split("/")[2] ?? "";

  const current = ADMIN_LINKS.find((link) => link.key === section) ?? ADMIN_TITLES[section];
  const title = pageTitle || (current ? t(current.en, current.bn) : "FarmerBD");
  const activeTab = ADMIN_TABS.some((tab) => tab.key === section) ? section : "more";
  const isMenu = section === "more"; // the phone menu has no bottom tabs in the design

  return (
    <div className={`flex min-h-screen flex-col ${isMenu ? "" : "pb-16 md:pb-0"}`}>
      <SiteNavbar className="hidden md:block" />

      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-white px-3 md:hidden">
        <Logo />
        {isMenu ? (
          <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold text-primary-deep">
            Farmer<span className="text-primary">BD</span>
          </h1>
        ) : (
          <h1 className="line-clamp-2 min-w-0 flex-1 break-words text-lg font-bold leading-tight">{title}</h1>
        )}
        <LanguageToggle />
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[200px] shrink-0 flex-col gap-1.5 overflow-y-auto border-r border-border bg-white px-3 pb-4 pt-5 md:flex lg:w-60">
          <p className="flex items-center gap-2 pb-2 pl-1 text-xs font-bold text-primary-deep">
            <span className="h-4 w-1 rounded-sm bg-primary" aria-hidden />
            {t("ADMIN MENU", "অ্যাডমিন মেনু")}
          </p>
          <nav aria-label={t("Admin menu", "অ্যাডমিন মেনু")} className="flex flex-col gap-1.5">
            {ADMIN_LINKS.map((link) => {
              const active = link.key === section;
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`${ROW} ${
                    active ? "bg-primary-soft font-semibold text-primary" : "font-medium text-muted hover:bg-primary-soft"
                  }`}
                >
                  {active && <span className="absolute left-0 h-[22px] w-[3px] rounded-sm bg-primary" aria-hidden />}
                  <link.icon className="h-5 w-5 shrink-0" aria-hidden />
                  {t(link.en, link.bn)}
                </Link>
              );
            })}
          </nav>
          <button type="button" onClick={logout} className={`${ROW} font-medium text-muted hover:bg-primary-soft`}>
            <LuChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
            {t("Log out", "লগ আউট")}
          </button>
          <p className="flex items-center gap-2 pl-2 pt-3.5 text-xs text-muted">
            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />
            {t("FarmerBD workspace", "FarmerBD ওয়ার্কস্পেস")}
          </p>
        </aside>

        <div className="mx-auto flex w-full min-w-0 max-w-[1040px] flex-1 flex-col">
          <h1 className="hidden h-16 items-center px-5 text-xl font-bold md:flex lg:px-[60px]">{title}</h1>
          <main className={`flex min-h-screen flex-1 flex-col gap-4 p-4 md:px-5 md:py-6 lg:px-[60px] ${isMenu ? "max-md:bg-primary-deep" : ""}`}>
            <PageTitleContext value={setPageTitle}>{children}</PageTitleContext>
          </main>
        </div>
      </div>

      <SiteFooter />

      {!isMenu && (
        <nav
          aria-label={t("Admin tabs", "অ্যাডমিন ট্যাব")}
          className="fixed inset-x-0 bottom-0 z-20 flex h-16 border-t border-border bg-white md:hidden"
        >
          {ADMIN_TABS.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${
                  active ? "font-semibold text-primary" : "text-muted"
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-primary-soft" : ""}`}>
                  <tab.icon className="h-[22px] w-[22px]" aria-hidden />
                </span>
                {t(tab.en, tab.bn)}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
