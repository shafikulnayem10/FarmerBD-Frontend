"use client";

import { LuMoon, LuSun } from "react-icons/lu";
import { useLanguage } from "@/lib/language";
import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? t("Switch to light theme", "লাইট থিম চালু করুন") : t("Switch to dark theme", "ডার্ক থিম চালু করুন")}
      className="relative flex h-8 w-8 shrink-0 after:absolute after:-inset-[7px] sm:h-9 sm:w-9 items-center justify-center rounded-full border border-border bg-muted-soft"
    >
      {dark ? (
        <LuSun className="h-[18px] w-[18px] text-sun" aria-hidden />
      ) : (
        <LuMoon className="h-[18px] w-[18px] text-primary-deep" aria-hidden />
      )}
    </button>
  );
}