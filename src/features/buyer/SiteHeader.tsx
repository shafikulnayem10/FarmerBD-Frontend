"use client";

import Link from "next/link";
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
      <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-3 px-4 md:h-16 md:gap-6 md:px-8">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 text-xl font-bold text-primary">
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
          className="flex min-h-11 items-center text-[15px] font-medium text-primary"
        >
          {user ? t("My page", "আমার পেজ") : t("Log in", "লগ ইন")}
        </Link>
      </div>
    </header>
  );
}