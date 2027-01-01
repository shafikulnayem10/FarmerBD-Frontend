"use client";

import { useLanguage } from "@/lib/language";

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  bn: ["জানু", "ফেব", "মার্চ", "এপ্রি", "মে", "জুন", "জুল", "আগ", "সেপ", "অক্টো", "নভে", "ডিসে"],
};

/** Numbers, money and months in the chosen language. Bangla uses Bangla digits, as in the design. */
export function useFormat() {
  const { lang } = useLanguage();
  const locale = lang === "bn" ? "bn-BD" : "en-IN";

  const number = (value: number | string, decimals = 0) =>
    Number(value).toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: 2 });

  return {
    number,
    money: (value: number | string) => `৳ ${number(value, 2)}`,
    /** "2026-12" → "Dec" */
    month: (key: string) => MONTHS[lang][Number(key.slice(5, 7)) - 1],
  };
}

/** The last `count` months in Bangladesh time, oldest first, as "2026-12". */
export function lastMonths(count: number) {
  const [year, month] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }).split("-").map(Number);
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(year, month - count + index, 1)).toISOString().slice(0, 7),
  );
}
