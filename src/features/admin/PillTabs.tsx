"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language";

interface PillTabsProps {
  tabs: { key: string; href: string; en: string; bn: string }[];
  current: string;
}

export function PillTabs({ tabs, current }: Readonly<PillTabsProps>) {
  const { t } = useLanguage();
  return (
    <nav aria-label={t("Sections", "বিভাগসমূহ")} className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.key === current ? "page" : undefined}
          className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
            tab.key === current ? "border-primary bg-primary text-white" : "border-border bg-white hover:bg-primary-soft!"
          }`}
        >
          {t(tab.en, tab.bn)}
        </Link>
      ))}
    </nav>
  );
}
