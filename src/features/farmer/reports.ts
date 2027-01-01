import { z } from "zod";

export type Translate = (en: string, bn: string) => string;

export const PERIODS = [
  { key: "30d", en: "Last 30 days", bn: "গত ৩০ দিন", query: "" },
  { key: "week", en: "This week", bn: "এই সপ্তাহ", query: "preset=THIS_WEEK" },
  { key: "lastWeek", en: "Last week", bn: "গত সপ্তাহ", query: "preset=LAST_WEEK" },
  { key: "month", en: "This month", bn: "এই মাস", query: "preset=THIS_MONTH" },
  { key: "lastMonth", en: "Last month", bn: "গত মাস", query: "preset=LAST_MONTH" },
  { key: "custom", en: "Choose dates", bn: "তারিখ বাছাই করুন", query: "" },
];

export const rangeSchema = (t: Translate) =>
  z
    .object({
      from: z.string().min(1, t("Choose the start date", "শুরুর তারিখ দিন")),
      to: z.string().min(1, t("Choose the end date", "শেষের তারিখ দিন")),
    })
    .refine((range) => !range.from || !range.to || range.from <= range.to, {
      path: ["to"],
      message: t("The end date cannot be before the start date", "শেষের তারিখ শুরুর তারিখের আগে হতে পারে না"),
    });

export interface SalesReport {
  window: { days: number };
  groupBy: "day" | "week" | "month";
  summary: { revenue: number };
  rows: { period: string; orders: number; revenue: number }[];
}

export interface InventoryReport {
  rows: { productId: string; product: string; unit: string; stock: number; lowStock: boolean; outOfStock: boolean }[];
}

export interface StockReport {
  rows: { createdAt: string; product: string; change: number }[];
}
