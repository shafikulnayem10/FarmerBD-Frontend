"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney, MONTHS } from "@/features/buyer/format";
import { ORDER_STATUS } from "@/features/buyer/orderStatus";
import type { ChartPoint } from "@/features/buyer/purchases";
import type { PurchasesAnswer } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";

const CARD = "min-w-0 rounded-card border border-border bg-white p-3 md:p-4";
const TICK = { fontSize: 11, fill: "var(--muted)" };
const LABEL = { fontSize: 11, fontWeight: 600, fill: "var(--foreground)" };
const TOOLTIP = {
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    color: "var(--foreground)",
    fontSize: 12,
  },
  itemStyle: { color: "var(--foreground)" },
  cursor: { fill: "var(--border)", opacity: 0.5 },
};

/** 12500 becomes "12.5k" */
const short = (value: number) => (value >= 1000 ? `${Math.round(value / 100) / 10}k` : String(Math.round(value)));

interface PurchasesChartsProps {
  points: ChartPoint[];
  byMonth: boolean;
  byStatus: PurchasesAnswer["summary"]["byStatus"];
}

/** Loaded only in the browser, because recharts is big and needs the screen size. */
export default function PurchasesCharts({ points, byMonth, byStatus }: Readonly<PurchasesChartsProps>) {
  const { t, lang } = useLanguage();

  function periodName(period: string) {
    const month = MONTHS[lang][Number(period.slice(5, 7)) - 1];
    return byMonth ? month : `${Number(period.slice(8, 10))} ${month}`;
  }

  const statuses = byStatus
    .map((item) => ({ ...item, name: t(ORDER_STATUS[item.status].en, ORDER_STATUS[item.status].bn) }))
    .sort((a, b) => b.orders - a.orders);

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className={CARD}>
        <h2 className="text-sm font-bold">{t("Order value", "অর্ডারের মূল্য")}</h2>
        <p className="text-xs text-muted">
          {byMonth ? t("Every month, all orders", "প্রতি মাসে, সব অর্ডার") : t("Every day, all orders", "প্রতিদিন, সব অর্ডার")}
        </p>
        <div className="mt-3 h-48" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer={false}
              data={points}
              margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
              barCategoryGap="20%"
            >
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="period"
                axisLine={false}
                tickLine={false}
                tick={TICK}
                minTickGap={12}
                tickFormatter={periodName}
              />
              <YAxis width={40} axisLine={false} tickLine={false} tick={TICK} tickFormatter={short} />
              <Tooltip
                {...TOOLTIP}
                labelFormatter={(period) => periodName(String(period))}
                formatter={(value) => [formatMoney(Number(value)), t("Order value", "অর্ডারের মূল্য")]}
              />
              <Bar dataKey="total" fill="var(--color-primary)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {points
            .filter((point) => point.orders > 0)
            .map((point) => (
              <li key={point.period}>
                {periodName(point.period)}: {formatMoney(point.total)}
              </li>
            ))}
        </ul>
      </section>

      <section className={CARD}>
        <h2 className="text-sm font-bold">{t("Orders by status", "অবস্থা অনুযায়ী অর্ডার")}</h2>
        <p className="text-xs text-muted">{t("Number of orders", "অর্ডারের সংখ্যা")}</p>
        <div className="mt-3" style={{ height: Math.max(96, statuses.length * 36) }} aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer={false}
              data={statuses}
              layout="vertical"
              margin={{ top: 0, right: 28, bottom: 0, left: 0 }}
            >
              <XAxis type="number" hide domain={[0, "dataMax"]} />
              <YAxis type="category" dataKey="name" width={96} axisLine={false} tickLine={false} tick={TICK} />
              <Tooltip {...TOOLTIP} formatter={(value) => [String(value), t("Orders", "অর্ডার")]} />
              <Bar dataKey="orders" fill="var(--color-primary)" radius={[0, 4, 4, 0]} maxBarSize={20} isAnimationActive={false}>
                <LabelList dataKey="orders" position="right" style={LABEL} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {statuses.map((item) => (
            <li key={item.status}>
              {item.name}: {item.orders}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
