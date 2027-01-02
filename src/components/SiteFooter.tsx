"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useLanguage } from "@/lib/language";

const PHONE = "+880 1XXX-XXXXXX";
const EMAIL = "support@farmerbd.example";

export function SiteFooter() {
  const { t } = useLanguage();

  const links = [
    { href: "/", label: t("Home", "হোম") },
    { href: "/marketplace", label: t("Marketplace", "মার্কেটপ্লেস") },
    { href: "/assistant", label: t("Assistant", "সহায়ক") },
  ];

  return (
    <footer className="bg-primary-deep text-white">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 text-sm md:px-8 md:py-10">
        <div className="flex flex-col gap-5 md:grid md:grid-cols-[2fr_1fr_1fr] md:gap-8">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold">
              <Logo onDark />
              <span>
                Farmer<span className="text-sun">BD</span>
              </span>
            </p>
            <p className="mt-3 hidden max-w-sm text-white/80 md:block">
              {t(
                "Fresh produce straight from verified farmers across Bangladesh, with the delivery fee shown before you order.",
                "সারা বাংলাদেশের যাচাইকৃত কৃষকদের কাছ থেকে সরাসরি তাজা পণ্য। অর্ডারের আগেই ডেলিভারি ফি দেখা যায়।",
              )}
            </p>
          </div>

          <nav aria-label={t("Quick links", "দ্রুত লিংক")}>
            <p className="mb-2 hidden font-bold md:block">{t("Quick links", "দ্রুত লিংক")}</p>
            <ul className="flex gap-5 md:flex-col md:gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="relative inline-block text-white/85 after:absolute after:-inset-x-2 after:-inset-y-3 hover:underline md:after:-inset-y-1">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="text-white/80">
            <p className="mb-2 hidden font-bold text-white md:block">{t("Contact information", "যোগাযোগ")}</p>
            <p>{t("Dhaka, Bangladesh", "ঢাকা, বাংলাদেশ")}</p>
            <p>{PHONE}</p>
            <p>{EMAIL}</p>
          </div>
        </div>

        <p className="mt-5 border-t border-white/15 pt-4 text-xs text-white/70">
          © 2026 FarmerBD. {t("All rights reserved.", "সর্বস্বত্ব সংরক্ষিত।")}
        </p>
      </div>
    </footer>
  );
}