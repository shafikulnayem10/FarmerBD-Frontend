"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuBell } from "react-icons/lu";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { UnreadBadge } from "@/features/notifications/UnreadBadge";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const AVATAR =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary";

export function SiteNavbar({ className = "" }: Readonly<{ className?: string }>) {
  const { t } = useLanguage();
  const { status, user, logout } = useAuth();
  const pathname = usePathname();

  const links = [
    { href: "/", label: t("Home", "হোম") },
    { href: "/marketplace", label: t("Marketplace", "মার্কেটপ্লেস") },
  ];
  if (user?.role === "BUYER") {
    links.push(
      { href: "/cart", label: t("Cart", "কার্ট") },
      { href: "/orders", label: t("Orders", "অর্ডার") },
      { href: "/saved", label: t("Saved", "সেভ করা") },
    );
  } else if (user) {
    links.push({ href: ROLE_HOME[user.role], label: t("Dashboard", "ড্যাশবোর্ড") });
  }
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-30 border-b border-border bg-white ${className}`}>
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center gap-3 px-4 lg:px-8">
        <Link href="/" className="mr-auto flex items-center gap-2 text-lg font-bold text-primary-deep">
          <Logo />
          <span>
            Farmer<span className="text-primary">BD</span>
          </span>
        </Link>

        <nav aria-label={t("Main menu", "প্রধান মেনু")} className="hidden items-center gap-1 rounded-full border border-border bg-bg p-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-2 py-1.5 text-[13px] font-semibold lg:px-4 lg:text-sm ${
                isActive(link.href) ? "bg-primary text-white" : "hover:bg-primary-soft"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <LanguageToggle />

        {user && (
          <>
            <Link
              href="/notifications"
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-primary-soft"
            >
              <LuBell className="h-5 w-5" aria-hidden />
              <span className="sr-only">{t("Notifications", "নোটিফিকেশন")}</span>
              <UnreadBadge />
            </Link>
            {user.role === "BUYER" ? (
              <Link href="/account" aria-label={t("My account", "আমার অ্যাকাউন্ট")} className={AVATAR}>
                {user.fullName.charAt(0).toUpperCase()}
              </Link>
            ) : (
              <span className={AVATAR}>{user.fullName.charAt(0).toUpperCase()}</span>
            )}
            <span className="hidden text-sm font-semibold text-primary lg:inline">
              {t("Hi", "হ্যালো")}, {user.fullName.split(" ")[0]}!
            </span>
            <button type="button" onClick={logout} className="whitespace-nowrap text-sm font-semibold text-danger">
              {t("Sign out", "সাইন আউট")}
            </button>
          </>
        )}

        {status === "guest" && (
          <>
            <Link href="/login" className="text-sm font-semibold text-primary">
              {t("Log in", "লগ ইন")}
            </Link>
            <Link href="/register" className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white sm:block">
              {t("Register", "রেজিস্টার")}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
