"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/lib/language";

const ICONS = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  leaf: "M5 19C5 10 11 5 20 5c0 9-5 15-14 15M5 19l8-8",
  box: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  chart: "M4 20h16M7 17v-5M12 17V6M17 17v-8",
  menu: "M4 6h16M4 12h16M4 18h16",
};

export function FarmerShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { t } = useLanguage();
  const pathname = usePathname();

  const links = [
    { href: "/farmer", icon: ICONS.home, tab: t("Home", "হোম"), menu: t("Overview", "সারসংক্ষেপ") },
    { href: "/farmer/products", icon: ICONS.leaf, tab: t("Products", "পণ্য"), menu: t("Products", "পণ্য") },
    { href: "/farmer/orders", icon: ICONS.box, tab: t("Orders", "অর্ডার"), menu: t("Orders", "অর্ডার") },
    { href: "/farmer/analytics", icon: ICONS.chart, tab: t("Insights", "বিশ্লেষণ"), menu: t("Analytics", "বিশ্লেষণ") },
    { href: "/farmer/more", icon: ICONS.menu, tab: t("More", "আরও"), menu: t("More", "আরও") },
  ];

  
  const main = links.find((link) => link.href !== "/farmer" && pathname.startsWith(link.href));
  const active = pathname === "/farmer" ? "/farmer" : (main?.href ?? "/farmer/more");

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header className="flex h-14 items-center justify-between border-b border-border bg-white px-4 md:h-16 md:px-8">
        <Link href="/farmer" className="text-lg font-bold text-primary">FarmerBD</Link>
        <div className="flex items-center gap-2">
          <nav className="hidden md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active === link.href ? "page" : undefined}
                className={`rounded-control px-3 py-3 ${active === link.href ? "font-semibold text-primary" : ""}`}
              >
                {link.menu}
              </Link>
            ))}
          </nav>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] p-4 md:p-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 flex h-16 border-t border-border bg-white md:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active === link.href ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${
              active === link.href ? "font-semibold text-primary" : "text-muted"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={link.icon} />
            </svg>
            {link.tab}
          </Link>
        ))}
      </nav>
    </div>
  );
}