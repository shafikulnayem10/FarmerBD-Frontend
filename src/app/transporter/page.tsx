"use client";

import { LuTruck } from "react-icons/lu";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { RequireRole } from "@/components/RequireRole";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export default function TransporterPage() {
  const { t } = useLanguage();
  const { logout } = useAuth();

  return (
    <RequireRole role="TRANSPORTER">
      <div className="flex min-h-screen flex-col">
        <SiteNavbar className="hidden md:block" />
        <header className="flex h-14 items-center gap-2 border-b border-border bg-white px-3 md:hidden">
          <Logo />
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{t("Transporter", "পরিবহনকারী")}</h1>
          <LanguageToggle />
        </header>
        <main className="mx-auto flex w-full max-w-[656px] flex-1 flex-col justify-center gap-3 px-4 py-8">
          <EmptyState
            icon={<LuTruck aria-hidden />}
            title={t("Coming soon", "শীঘ্রই আসছে")}
            message={t("The transporter pages are not ready yet.", "পরিবহনকারীর পেজগুলো এখনো তৈরি হয়নি।")}
          />
          <Button variant="secondary" onClick={logout}>
            {t("Log out", "লগ আউট")}
          </Button>
        </main>
        <SiteFooter />
      </div>
    </RequireRole>
  );
}
