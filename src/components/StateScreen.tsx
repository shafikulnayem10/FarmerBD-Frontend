"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { LuChevronLeft } from "react-icons/lu";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { useLanguage } from "@/lib/language";

export function StateScreen({ children }: Readonly<{ children: ReactNode }>) {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center gap-1 border-b border-border bg-white px-2 md:px-8">
        <Link href="/" aria-label={t("Back to home", "হোমে ফিরে যান")} className="flex h-11 w-11 shrink-0 items-center justify-center">
          <LuChevronLeft className="h-[22px] w-[22px]" aria-hidden />
        </Link>
        <Link href="/" className="relative mr-auto flex items-center gap-1 text-lg font-bold text-primary after:absolute after:inset-x-0 after:-inset-y-1.5">
          <Logo />
          FarmerBD
        </Link>
        <LanguageToggle />
      </header>
      <main className="flex-1 px-4 pb-10 pt-3">{children}</main>
      <SiteFooter />
    </div>
  );
}
