"use client";

import { useEffect } from "react";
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
    <div className="inline-flex rounded-full border border-border bg-white p-1 text-sm">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setLang(option.value)}
          aria-pressed={lang === option.value}
          className={`rounded-full px-3 py-1 font-semibold ${
            lang === option.value ? "bg-primary text-white" : "text-muted"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}