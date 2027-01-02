"use client";

import { Bar, BarChart, Cell, LabelList, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { TopProduct } from "@/features/farmer/dashboardTypes";
import { useLanguage } from "@/lib/language";

// The API returns at most this many top products.
const TOP_LIMIT = 5;

const CARD = "rounded-card border border-border bg-white p-4";


function short(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(Math.round(value));
}

export default function DashboardCharts({
  products,
  totalRevenue,
}: Readonly<{ products: TopProduct[]; totalRevenue: number }>) {
  const { t } = useLanguage();

  const colors = [
    "var(--color-primary)",
    "var(--color-sun)",
    "var(--color-info)",
    "var(--chart-4)",
    "var(--chart-5)",
  ];
  const empty = (
    <p className="py-10 text-center text-sm text-muted">
      {t("No completed orders in the last 30 days.", "গত ৩০ দিনে কোনো সম্পন্ন অর্ডার নেই।")}
    </p>
  );

  const complete = products.length < TOP_LIMIT;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className={CARD}>
        <h2 className="font-semibold">{t("Orders by product", "পণ্য অনুযায়ী অর্ডার")}</h2>
        <p className="text-xs text-muted">{t("Last 30 days", "গত ৩০ দিন")}</p>

        {products.length === 0 ? (
          empty
        ) : (
          <>
            <div className="mt-3 h-44" aria-hidden>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart accessibilityLayer={false} data={products} margin={{ top: 20, right: 0, bottom: 0, left: 0 }}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                    tickFormatter={(name: string) => (name.length > 8 ? `${name.slice(0, 7)}…` : name)}
                  />
                  <YAxis hide domain={[0, "dataMax"]} />
                  <Bar dataKey="orders" fill="var(--color-primary)" radius={[6, 6, 6, 6]} maxBarSize={34}>
                    <LabelList dataKey="orders" position="top" style={{ fontSize: 11, fill: "var(--foreground)" }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className="sr-only">
              {products.map((product) => (
                <li key={product.productId}>
                  {product.name}: {product.orders} {t("orders", "অর্ডার")}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={CARD}>
        <h2 className="font-semibold">{t("Sales by product", "পণ্য অনুযায়ী বিক্রি")}</h2>
        <p className="text-xs text-muted">{t("Share of revenue", "আয়ের ভাগ")}</p>

        {products.length === 0 ? (
          empty
        ) : (
          <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-[150px] w-[150px] shrink-0" aria-hidden>
              <PieChart accessibilityLayer={false} width={150} height={150}>
                <Pie
                  rootTabIndex={-1}
                  data={products}
                  dataKey="revenue"
                  nameKey="name"
                  innerRadius={47}
                  outerRadius={75}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {products.map((product, index) => (
                    <Cell key={product.productId} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold">
                  {complete ? short(totalRevenue) : t("Top 5", "সেরা ৫")}
                </span>
                <span className="text-[10px] text-muted">
                  {complete ? t("total ৳", "মোট ৳") : t("products", "পণ্য")}
                </span>
              </div>
            </div>
            <ul className="w-full min-w-0 flex-1">
              {products.map((product, index) => (
                <li key={product.productId} className="flex items-center gap-2 py-1 text-xs">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: colors[index % colors.length] }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate">{product.name}</span>
                  <span className="font-semibold">৳ {short(product.revenue)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
