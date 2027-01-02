"use client";

import { useEffect } from "react";
import { banglaButtonFont } from "@/app/fonts";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage, type Lang } from "@/lib/language";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "bn", label: "বাং" },
];

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
      <ThemeToggle />
      <div className="inline-flex rounded-full bg-muted-soft p-1 text-sm">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setLang(option.value)}
            aria-pressed={lang === option.value}
            className={`relative min-w-11 rounded-full px-2 py-1 font-semibold after:absolute after:inset-x-0 after:-inset-y-2 sm:px-3 ${
              lang === option.value ? "bg-primary text-white" : "text-muted"
            } ${option.value === "bn" ? banglaButtonFont.className : ""}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}