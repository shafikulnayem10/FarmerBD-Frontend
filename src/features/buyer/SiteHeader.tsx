"use client";

import Link from "next/link";
import { LuUser } from "react-icons/lu";
import { usePathname } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";


export function SiteHeader() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const pathname = usePathname();
  const inMarketplace = pathname.startsWith("/marketplace");

  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-2 px-3 md:h-16 md:gap-6 md:px-8">
        <Link href="/" className="mr-auto flex min-h-11 shrink-0 items-center gap-1.5 text-lg font-bold text-primary md:gap-2 md:text-xl">
          <Logo />
          FarmerBD
        </Link>
        <Link
          href="/marketplace"
          aria-current={inMarketplace ? "page" : undefined}
          className={`hidden min-h-11 items-center text-[15px] md:flex ${
            inMarketplace ? "font-semibold text-primary" : "font-medium text-muted hover:text-primary"
          }`}
        >
          {t("Marketplace", "মার্কেটপ্লেস")}
        </Link>
        <LanguageToggle />
        <Link
          href={user ? ROLE_HOME[user.role] : "/login"}
          className={`flex min-h-11 shrink-0 items-center text-[15px] font-medium text-primary ${user ? "min-w-9 justify-center" : "whitespace-nowrap"}`}
        >
          {user ? (
            <>
              <LuUser className="h-5 w-5 md:hidden" aria-hidden />
              <span className="sr-only md:not-sr-only">{t("My page", "আমার পেজ")}</span>
            </>
          ) : (
            t("Log in", "লগ ইন")
          )}
        </Link>
      </div>
    </header>
  );
}