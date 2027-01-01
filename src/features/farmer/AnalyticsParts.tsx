"use client";

import Link from "next/link";
import { LuLock } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import type { DemandClass } from "@/features/farmer/analyticsTypes";
import { useLanguage } from "@/lib/language";

export const PAGE = "mx-auto flex w-full max-w-[920px] flex-col gap-3";

export function Card({ title, children }: Readonly<{ title?: string; children: React.ReactNode }>) {
  return (
    <section className="rounded-card border border-border bg-white p-3 md:p-4">
      {title && <h2 className="mb-2 text-sm font-bold">{title}</h2>}
      {children}
    </section>
  );
}

export function Figure({ label, value, note }: Readonly<{ label: string; value: string | number; note: string }>) {
  return (
    <div className="flex h-full flex-col gap-1 rounded-card border border-border bg-white p-3">
      <span className="text-xs text-muted">{label}</span>
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-[11px] text-muted">{note}</span>
    </div>
  );
}

export function Loading() {
  const { t } = useLanguage();
  return (
    <SkeletonGroup label={t("Loading insights...", "বিশ্লেষণ লোড হচ্ছে...")}>
      <Skeleton className="h-24" />
      <Skeleton className="h-52" />
      <Skeleton className="h-28" />
    </SkeletonGroup>
  );
}

export function UpgradeCard() {
  const { t } = useLanguage();
  return (
    <Card>
      <p className="flex items-center gap-3 text-sm font-semibold">
        <LuLock className="h-5 w-5 shrink-0 text-muted" aria-hidden />
        {t("Demand, price trends, seasonality and recommendations", "চাহিদা, দামের ধারা, মৌসুম ও পরামর্শ")}
      </p>
      <div className="mt-2 flex justify-center">
        <Link href="/farmer/subscription" className={buttonClass({ variant: "secondary" })}>
          {t("See Premium analytics", "প্রিমিয়াম বিশ্লেষণ দেখুন")}
        </Link>
      </div>
    </Card>
  );
}

export function PremiumLock() {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full flex-col items-center gap-2 rounded-card border border-sun bg-sun-soft p-4 text-center">
        <LuLock className="h-7 w-7" aria-hidden />
        <h2 className="text-lg font-bold">{t("This is a Premium feature", "এটি একটি প্রিমিয়াম সুবিধা")}</h2>
        <p className="text-xs text-muted">
          {t(
            "Sales analytics up to 24 months, demand and price trends, seasonality, recommendations and CSV export.",
            "২৪ মাস পর্যন্ত বিক্রি বিশ্লেষণ, চাহিদা ও দামের ধারা, মৌসুম, পরামর্শ এবং CSV এক্সপোর্ট।",
          )}
        </p>
      </div>
      <Link href="/farmer/subscription" className={buttonClass({ className: "min-w-45" })}>
        {t("View plans", "প্ল্যান দেখুন")}
      </Link>
    </div>
  );
}

interface ChipsProps {
  label: string;
  options: { value: number; label: string }[];
  value: number;
  onChange: (value: number) => void;
}

export function Chips({ label, options, value, onChange }: Readonly<ChipsProps>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`relative min-h-9 rounded-full border px-3 text-sm after:absolute after:inset-x-0 after:-inset-y-[5px] ${
            value === option.value ? "border-primary bg-primary font-semibold text-white" : "border-border bg-white"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface BarChartProps {
  bars: { label: string; value: number; text: string }[];
  labelEvery?: number;
  highlight?: "last" | "all";
}

export function BarChart({ bars, labelEvery = 1, highlight = "last" }: Readonly<BarChartProps>) {
  const max = Math.max(...bars.map((bar) => bar.value), 0);
  return (
    <ul className="flex h-36 items-stretch gap-1">
      {bars.map((bar, index) => (
        <li key={index} title={`${bar.label}: ${bar.text}`} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="sr-only">
            {bar.label}: {bar.text}
          </span>
          <span className="flex w-full flex-1 items-end" aria-hidden>
            <span
              className={`w-full rounded-sm ${highlight === "all" || index === bars.length - 1 ? "bg-primary" : "bg-primary/25"}`}
              style={{ height: max > 0 ? `${Math.max((bar.value / max) * 100, bar.value > 0 ? 3 : 0)}%` : 0 }}
            />
          </span>
          <span className="h-4 whitespace-nowrap text-[11px] text-muted" aria-hidden>
            {(bars.length - 1 - index) % labelEvery === 0 ? bar.label : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function useMonthNames() {
  const { t } = useLanguage();
  return [
    t("Jan", "জানু"),
    t("Feb", "ফেব"),
    t("Mar", "মার্চ"),
    t("Apr", "এপ্রি"),
    t("May", "মে"),
    t("Jun", "জুন"),
    t("Jul", "জুলা"),
    t("Aug", "আগ"),
    t("Sep", "সেপ্টে"),
    t("Oct", "অক্টো"),
    t("Nov", "নভে"),
    t("Dec", "ডিসে"),
  ];
}

export function useDemandLabel() {
  const { t } = useLanguage();
  const labels: Record<DemandClass, string> = {
    HIGH: t("HIGH", "বেশি"),
    MODERATE: t("MEDIUM", "মাঝারি"),
    LOW: t("LOW", "কম"),
  };
  return (value: DemandClass) => labels[value];
}
