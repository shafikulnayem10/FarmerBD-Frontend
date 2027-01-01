import { lastMonths } from "@/features/admin/format";

interface Name {
  en: string;
  bn: string;
}
export type ReportRow = Record<string, string | number | boolean | null>;
export type GroupBy = "day" | "week" | "month";

/** GET /admin/reports/{report} */
export interface ReportAnswer {
  window: { from: string; to: string } | null;
  groupBy: GroupBy | null;
  rows: ReportRow[];
}

/** How a value is shown. */
type Kind = "text" | "number" | "money" | "moment" | "period" | "status" | "unit" | "purpose" | "source" | "stockReason";

interface ReportInfo extends Name {
  /** Has one row per day, week or month. */
  grouped?: boolean;
  /** A picture of today, without a period. */
  snapshot?: boolean;
  columns: (Name & { key: string; kind: Kind })[];
}

const column = (key: string, kind: Kind, en = "", bn = "") => ({ key, kind, en, bn });

/** The reports of the backend, in the order of the tabs. The key is the last part of the address. */
export const REPORTS: Record<string, ReportInfo> = {
  sales: {
    en: "Sales", bn: "বিক্রি", grouped: true,
    columns: [
      column("period", "period"),
      column("orders", "number", "Orders", "অর্ডার"),
      column("quantity", "number", "Quantity", "পরিমাণ"),
      column("revenue", "money", "Items value", "পণ্যের মূল্য"),
    ],
  },
  orders: {
    en: "Orders", bn: "অর্ডার", grouped: true,
    columns: [
      column("period", "period"),
      column("orders", "number", "Orders", "অর্ডার"),
      column("goods", "money", "Items value", "পণ্যের মূল্য"),
      column("deliveryFees", "money", "Delivery value", "ডেলিভারি মূল্য"),
      column("total", "money", "Total", "মোট"),
    ],
  },
  inventory: {
    en: "Inventory", bn: "মজুদ", snapshot: true,
    columns: [
      column("product", "text", "Product", "পণ্য"),
      column("farm", "text", "Farm", "খামার"),
      column("stock", "number", "Stock", "স্টক"),
      column("unit", "unit", "Unit", "একক"),
      column("stockValue", "money", "Stock value", "স্টকের মূল্য"),
      column("status", "status", "Status", "অবস্থা"),
    ],
  },
  "stock-adjustments": {
    en: "Stock adjustments", bn: "স্টক সমন্বয়",
    columns: [
      column("createdAt", "moment", "Date", "তারিখ"),
      column("product", "text", "Product", "পণ্য"),
      column("reason", "stockReason", "Reason", "কারণ"),
      column("oldQuantity", "number", "Before", "আগে"),
      column("newQuantity", "number", "After", "পরে"),
    ],
  },
  deliveries: {
    en: "Deliveries", bn: "ডেলিভারি",
    columns: [
      column("from", "text", "From", "শুরু"),
      column("to", "text", "To", "শেষ"),
      column("deliveries", "number", "Deliveries", "ডেলিভারি"),
      column("delivered", "number", "Delivered", "পৌঁছেছে"),
      column("earnings", "money", "Fare", "ভাড়া"),
    ],
  },
  "district-supply": {
    en: "District supply", bn: "জেলাভিত্তিক সরবরাহ",
    columns: [
      column("from", "text", "From", "শুরু"),
      column("to", "text", "To", "শেষ"),
      column("orders", "number", "Orders", "অর্ডার"),
      column("quantity", "number", "Quantity", "পরিমাণ"),
      column("value", "money", "Items value", "পণ্যের মূল্য"),
    ],
  },
  "platform-revenue": {
    en: "Revenue", bn: "আয়", grouped: true,
    columns: [
      column("period", "period"),
      column("subscriptionPayments", "number", "Subscriptions", "সাবস্ক্রিপশন"),
      column("subscriptionRevenue", "money", "Revenue", "আয়"),
    ],
  },
  subscriptions: {
    en: "Subscriptions", bn: "সাবস্ক্রিপশন",
    columns: [
      column("plan", "text", "Plan", "প্ল্যান"),
      column("source", "source", "Source", "উৎস"),
      column("subscriptions", "number", "Subscriptions", "সাবস্ক্রিপশন"),
      column("revenue", "money", "Revenue", "আয়"),
    ],
  },
  payments: {
    en: "Payments", bn: "পেমেন্ট",
    columns: [
      column("purpose", "purpose", "Purpose", "উদ্দেশ্য"),
      column("status", "status", "Status", "অবস্থা"),
      column("transactions", "number", "Transactions", "লেনদেন"),
      column("amount", "money", "Amount", "পরিমাণ"),
    ],
  },
};

/** Without a query the backend uses the last 30 days. */
export const PERIODS: Record<string, Name & { query: () => Record<string, string> }> = {
  days30: { en: "Last 30 days", bn: "শেষ ৩০ দিন", query: () => ({}) },
  thisMonth: { en: "This month", bn: "এই মাস", query: () => ({ preset: "THIS_MONTH" }) },
  lastMonth: { en: "Last month", bn: "গত মাস", query: () => ({ preset: "LAST_MONTH" }) },
  months12: { en: "Last 12 months", bn: "শেষ ১২ মাস", query: () => ({ from: `${lastMonths(12)[0]}-01` }) },
};

export const GROUPS: Record<GroupBy, Name> = {
  day: { en: "Day", bn: "দিন" },
  week: { en: "Week", bn: "সপ্তাহ" },
  month: { en: "Month", bn: "মাস" },
};

export function reportPath(report: string, period: string, groupBy?: string) {
  const { snapshot, grouped } = REPORTS[report];
  const query = new URLSearchParams(snapshot ? {} : PERIODS[period].query());
  if (grouped && groupBy) query.set("groupBy", groupBy);
  return `/admin/reports/${report}${query.size ? `?${query}` : ""}`;
}

/** One CSV cell. A leading =, +, - or @ is made harmless, because Excel would run it as a formula. */
function csvCell(value: ReportRow[string]) {
  let text = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text) && Number.isNaN(Number(text))) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Saves the loaded rows in the same form as the backend's own CSV. */
export function downloadCsv(report: string, { rows, window: period }: ReportAnswer) {
  const keys = Object.keys(rows[0] ?? {});
  const lines = [keys, ...rows.map((row) => keys.map((key) => row[key]))].map((cells) => cells.map(csvCell).join(","));
  // The first character tells Excel that the file is UTF-8, which Bangla needs.
  const url = URL.createObjectURL(new Blob([`\uFEFF${lines.join("\r\n")}\r\n`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `farmerbd-${report}-${period ? `${period.from}_${period.to}` : "current"}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
