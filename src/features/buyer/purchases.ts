import type { PurchasesAnswer } from "@/features/buyer/types";

export const PERIODS = [
  { key: "7d", en: "7 days", bn: "৭ দিন", last: { en: "last 7 days", bn: "গত ৭ দিন" } },
  { key: "30d", en: "30 days", bn: "৩০ দিন", last: { en: "last 30 days", bn: "গত ৩০ দিন" } },
  { key: "12m", en: "12 months", bn: "১২ মাস", last: { en: "last 12 months", bn: "গত ১২ মাস" } },
] as const;

export type PeriodKey = (typeof PERIODS)[number]["key"];

const DAY = 24 * 60 * 60 * 1000;
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** First and last day of a period in Bangladesh time, like "2026-12-04". */
export function periodRange(period: PeriodKey, now: number) {
  const today = new Date(now + 6 * 60 * 60 * 1000);
  let first = new Date(today.getTime() - (period === "7d" ? 6 : 29) * DAY);
  if (period === "12m") first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11, 1));
  return { from: isoDate(first), to: isoDate(today) };
}

export interface ChartPoint {
  period: string;
  orders: number;
  total: number;
}

/** The backend leaves out days and months without an order. The chart needs them as zero. */
export function fillGaps({ window, rows }: PurchasesAnswer, byMonth: boolean): ChartPoint[] {
  const found = new Map(rows.map((row) => [row.period, row]));
  const points: ChartPoint[] = [];
  const date = new Date(`${window.from}T00:00:00Z`);
  if (byMonth) date.setUTCDate(1);
  while (isoDate(date) <= window.to) {
    const period = isoDate(date);
    points.push({ period, orders: found.get(period)?.orders ?? 0, total: found.get(period)?.total ?? 0 });
    if (byMonth) date.setUTCMonth(date.getUTCMonth() + 1);
    else date.setUTCDate(date.getUTCDate() + 1);
  }
  return points;
}

/** Cancelled and rejected orders are not paid, so they are not part of the money spent. */
export function moneySpent({ summary }: PurchasesAnswer) {
  const spent = summary.byStatus
    .filter((item) => item.status !== "CANCELLED" && item.status !== "REJECTED")
    .reduce((sum, item) => sum + item.total, 0);
  return Math.round(spent * 100) / 100;
}
