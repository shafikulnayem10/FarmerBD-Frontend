"use client";

import Link from "next/link";
import { LuChevronLeft } from "react-icons/lu";
import { Logo } from "@/components/Logo";
import { ADMIN_LINKS } from "@/features/admin/navigation";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const ROW = "flex min-h-9 w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm font-medium text-white/80";

export default function AdminMenuPage() {
  const { logout } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-1 rounded-card bg-primary-deep md:p-4">
      <p className="flex h-11 items-center gap-2 text-lg font-bold text-white/90">
        <Logo onDark />
        {t("FarmerBD Admin", "FarmerBD অ্যাডমিন")}
      </p>
      {ADMIN_LINKS.map((link) => (
        <Link key={link.key} href={link.href} className={ROW}>
          <link.icon className="h-5 w-5 shrink-0" aria-hidden />
          {t(link.en, link.bn)}
        </Link>
      ))}
      <button type="button" onClick={logout} className={ROW}>
        <LuChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
        {t("Log out", "লগ আউট")}
      </button>
    </div>
  );
}
