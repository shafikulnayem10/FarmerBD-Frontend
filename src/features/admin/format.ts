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
    /** "2026-12-01" → "01 Dec 2026" */
    date: (key: string) => {
      const digits = (text: string) => (lang === "bn" ? text.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]) : text);
      return `${digits(key.slice(8, 10))} ${MONTHS[lang][Number(key.slice(5, 7)) - 1]} ${digits(key.slice(0, 4))}`;
    },
  };
}

/** Today in Bangladesh, as "2026-12-01". */
export const todayInDhaka = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

/** The last `count` months in Bangladesh time, oldest first, as "2026-12". */
export function lastMonths(count: number) {
  const [year, month] = todayInDhaka().split("-").map(Number);
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(year, month - count + index, 1)).toISOString().slice(0, 7),
  );
}
