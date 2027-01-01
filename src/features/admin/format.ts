"use client";

import { useLanguage } from "@/lib/language";

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  bn: ["জানু", "ফেব", "মার্চ", "এপ্রি", "মে", "জুন", "জুল", "আগ", "সেপ", "অক্টো", "নভে", "ডিসে"],
};

/** "2026-12-23 10:12:00" */
const inDhaka = (at: string) => new Date(at).toLocaleString("sv-SE", { timeZone: "Asia/Dhaka" });

/** Numbers, money and months in the chosen language. Bangla uses Bangla digits, as in the design. */
export function useFormat() {
  const { lang } = useLanguage();
  const locale = lang === "bn" ? "bn-BD" : "en-IN";

  const digits = (text: string) => (lang === "bn" ? text.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]) : text);
  const monthName = (key: string) => MONTHS[lang][Number(key.slice(5, 7)) - 1];
  const day = (at: string) => `${digits(inDhaka(at).slice(8, 10))} ${monthName(inDhaka(at))}`;
  const number = (value: number | string, decimals = 0) =>
    Number(value).toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: 2 });

  const moneyShort = (value: number | string) => {
    const amount = Number(value);
    if (amount < 1e5) return `৳ ${number(amount)}`;
    const [size, name] = amount < 1e7 ? [1e5, lang === "bn" ? "লক্ষ" : "lakh"] : [1e7, lang === "bn" ? "কোটি" : "crore"];
    return `৳ ${(amount / size).toLocaleString(locale, { maximumFractionDigits: 1 })} ${name}`;
  };

  return {
    number,
    money: (value: number | string) => `৳ ${number(value, 2)}`,
    /** Large sums in short: "৳ 18.4 lakh" */
    moneyShort,
    /** "2026-12" → "Dec" */
    month: monthName,
    /** "2026-12-01" → "01 Dec 2026" */
    date: (key: string) => `${digits(key.slice(8, 10))} ${monthName(key)} ${digits(key.slice(0, 4))}`,
    /** The day of a moment in Bangladesh time: "23 Dec" */
    day,
    /** A moment in Bangladesh time: "23 Dec, 10:12" */
    dateTime: (at: string) => `${day(at)}, ${digits(inDhaka(at).slice(11, 16))}`,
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
