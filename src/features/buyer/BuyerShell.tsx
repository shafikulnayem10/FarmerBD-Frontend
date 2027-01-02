"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuBell, LuChevronLeft, LuHeart, LuHouse, LuLogIn, LuPackage, LuShoppingCart, LuUser, LuUserPlus } from "react-icons/lu";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";
import { UnreadBadge } from "@/features/notifications/UnreadBadge";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

interface BuyerShellProps {
  /** Pages with a title show a back button and no bottom tabs on phones. */
  title?: { en: string; bn: string };
  /** A shorter title for the phone bar. */
  phoneTitle?: { en: string; bn: string };
  backHref?: string;
  /** false: the title is only in the phone bar, because the page has its own heading. */
  desktopTitle?: boolean;
  /** Shows the cart icon in the phone bar. */
  cartIcon?: boolean;
  /** A button before the cart icon in the phone bar. */
  barAction?: React.ReactNode;
  /** true: a main page with a title, so it has the bottom tabs and no back button. */
  tabPage?: boolean;
  /** true: the phone bar is dark green and has the notification bell. */
  greenBar?: boolean;
  children: React.ReactNode;
}

/** Header, footer and phone tabs around every marketplace and buyer page. */
export function BuyerShell({
  title,
  phoneTitle = title,
  backHref = "/marketplace",
  desktopTitle = true,
  cartIcon = false,
  barAction,
  tabPage = false,
  greenBar = false,
  children,
}: Readonly<BuyerShellProps>) {
  const { t } = useLanguage();
  const { user, status } = useAuth();
  const pathname = usePathname();

  const showTabs = !title || tabPage;
  const BarTitle = desktopTitle ? "h1" : "p";

  const home = { href: "/marketplace", icon: LuHouse, label: t("Home", "হোম") };
  const buyerTabs = [
    { href: "/cart", icon: LuShoppingCart, label: t("Cart", "কার্ট") },
    { href: "/orders", icon: LuPackage, label: t("Orders", "অর্ডার") },
    { href: "/saved", icon: LuHeart, label: t("Saved", "সেভ করা") },
    { href: "/account", icon: LuUser, label: t("Account", "অ্যাকাউন্ট") },
  ];
  const guestTabs = [
    { href: "/login", icon: LuLogIn, label: t("Log in", "লগ ইন") },
    { href: "/register", icon: LuUserPlus, label: t("Register", "রেজিস্টার") },
  ];
  let tabs = [home];
  if (status !== "loading") tabs = [home, ...(user ? buyerTabs : guestTabs)];

  return (
    <div className={`flex min-h-screen flex-col ${showTabs ? "pb-16 md:pb-0" : ""}`}>
      <SiteNavbar className="hidden md:block" />

      {title && phoneTitle && !greenBar ? (
        <header className="flex h-14 items-center gap-1 border-b border-border bg-white px-3 md:hidden">
          <Link href="/" aria-label="FarmerBD" className="flex min-h-11 shrink-0 items-center">
            <Logo />
          </Link>
          {!tabPage && (
            <Link
              href={backHref}
              aria-label={t("Back", "ফিরে যান")}
              className={`flex h-11 shrink-0 items-center justify-center ${barAction ? "w-8" : "w-10"}`}
            >
              <LuChevronLeft className="h-6 w-6" aria-hidden />
            </Link>
          )}
          <BarTitle
            className={`line-clamp-2 min-w-0 flex-1 font-semibold leading-tight ${barAction ? "text-sm" : "text-lg"} ${tabPage ? "pl-5" : ""}`}
          >
            {t(phoneTitle.en, phoneTitle.bn)}
          </BarTitle>
          <LanguageToggle />
          {barAction}
          {cartIcon && (
            <Link
              href="/cart"
              aria-label={t("Cart", "কার্ট")}
              className="-mr-2 flex h-11 w-10 shrink-0 items-center justify-center"
            >
              <LuShoppingCart className="h-[22px] w-[22px]" aria-hidden />
            </Link>
          )}
        </header>
      ) : (
        <header className="flex h-14 items-center gap-2 bg-primary-deep px-4 text-white md:hidden">
          {title ? (
            <>
              <Link href="/" aria-label="FarmerBD" className="flex min-h-11 shrink-0 items-center">
                <Logo onDark />
              </Link>
              <h1 className="mr-auto pl-3 text-lg font-semibold">{t(title.en, title.bn)}</h1>
            </>
          ) : (
            <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 text-lg font-semibold">
              <Logo onDark />
              FarmerBD
            </Link>
          )}
          <LanguageToggle />
          {user && (
            <Link
              href="/notifications"
              className="relative -mr-2 flex h-11 w-11 items-center justify-center"
            >
              <LuBell className="h-[22px] w-[22px]" aria-hidden />
              <span className="sr-only">{t("Notifications", "নোটিফিকেশন")}</span>
              <UnreadBadge />
            </Link>
          )}
        </header>
      )}

      <main className="mx-auto w-full max-w-[1152px] flex-1 px-4 py-4 md:px-8 md:py-6">
        {title && desktopTitle && (
          <div className="mb-4 hidden items-center gap-4 md:flex">
            {!tabPage && (
              <Link href={backHref} className="flex min-h-11 items-center text-sm font-semibold text-primary">
                ← {t("Back", "ফিরে যান")}
              </Link>
            )}
            <h1 className="text-[28px] font-bold">{t(title.en, title.bn)}</h1>
          </div>
        )}
        {children}
      </main>

      <SiteFooter />

      {showTabs && (
        <nav aria-label={t("Buyer tabs", "ক্রেতা ট্যাব")} className="fixed inset-x-0 bottom-0 z-20 flex h-16 border-t border-border bg-white md:hidden">
          {tabs.map((tab) => {
            const active = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs ${
                  active ? "font-semibold text-primary" : "text-muted"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-primary-soft" : ""}`}
                >
                  <tab.icon className="h-[22px] w-[22px]" aria-hidden />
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
