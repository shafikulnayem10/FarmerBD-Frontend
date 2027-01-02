"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { Card } from "@/features/admin/DashboardCards";
import type { AdminDashboard, MonthlyOrdersReport } from "@/features/admin/dashboardTypes";
import { lastMonths, useFormat } from "@/features/admin/format";
import { useLanguage } from "@/lib/language";
import { useTheme } from "@/lib/theme";
import { useApi } from "@/lib/useApi";

const OPEN_STATUSES = [
  { key: "PENDING", en: "Pending", bn: "নতুন" },
  { key: "ACCEPTED", en: "Accepted", bn: "গৃহীত" },
  { key: "PREPARING", en: "Preparing", bn: "প্রস্তুতি" },
  { key: "READY_FOR_PICKUP", en: "Ready", bn: "তৈরি" },
  { key: "IN_TRANSIT", en: "Transit", bn: "পথে" },
  { key: "DELIVERED", en: "Delivered", bn: "পৌঁছেছে" },
];

const AXIS_TICK = { fontSize: 10, fill: "var(--muted)" };

export function OpenOrdersChart({ orders }: Readonly<{ orders: AdminDashboard["ordersByStatus"] }>) {
  const { t } = useLanguage();
  const { number } = useFormat();
  const bars = OPEN_STATUSES.map((status) => ({ name: t(status.en, status.bn), count: orders[status.key] ?? 0 }));

  return (
    <Card title={t("Open orders by status", "অবস্থা অনুযায়ী চলমান অর্ডার")} note={t("Right now", "এই মুহূর্তে")}>
      <div className="h-[170px]" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart accessibilityLayer={false} data={bars} margin={{ top: 20, right: 0, bottom: 0, left: 0 }}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} interval={0} height={20} tick={AXIS_TICK} />
            <YAxis hide domain={[0, (max: number) => Math.max(max, 1)]} />
            <Bar dataKey="count" fill="var(--color-primary)" radius={6} maxBarSize={34} minPointSize={2}>
              <LabelList
                dataKey="count"
                position="top"
                formatter={(value) => number(Number(value))}
                style={{ fontSize: 11, fontWeight: 600, fill: "var(--foreground)" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {bars.map((bar) => (
          <li key={bar.name}>
            {bar.name}: {number(bar.count)}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function UsersByRoleChart({ users }: Readonly<{ users: AdminDashboard["usersByRole"] }>) {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { number } = useFormat();

  const slices = [
    { name: t("Farmers", "কৃষক"), count: users.FARMER, color: theme === "dark" ? "#8fd15f" : "var(--color-primary)" },
    { name: t("Buyers", "ক্রেতা"), count: users.BUYER, color: "var(--color-sun)" },
    { name: t("Transporters", "পরিবহন"), count: users.TRANSPORTER, color: "var(--color-info)" },
    { name: t("Admins", "অ্যাডমিন"), count: users.ADMIN, color: "var(--warning)" },
  ];
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);

  return (
    <Card title={t("Users by role", "ভূমিকা অনুযায়ী ব্যবহারকারী")} note={t("All accounts", "সব অ্যাকাউন্ট")}>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
        <div className="relative h-[150px] w-[150px] shrink-0" aria-hidden>
          <PieChart accessibilityLayer={false} width={150} height={150}>
            <Pie rootTabIndex={-1} data={slices} dataKey="count" innerRadius={47} outerRadius={75} startAngle={90} endAngle={-270} stroke="none">
              {slices.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
          </PieChart>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold leading-tight text-primary-deep">{number(total)}</span>
            <span className="text-[10px] text-muted">{t("users", "জন")}</span>
          </div>
        </div>
        <ul className="flex w-full min-w-0 flex-1 flex-col gap-[7px] text-xs">
          {slices.map((slice) => (
            <li key={slice.name} className="flex items-center gap-2">
              <span className="h-[9px] w-[9px] shrink-0 rounded-[3px]" style={{ background: slice.color }} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{slice.name}</span>
              <span className="font-semibold text-primary-deep">{number(slice.count)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function MonthlyOrdersChart() {
  const { t } = useLanguage();
  const { number, month } = useFormat();
  const months = lastMonths(6);
  const { data, error, reload } = useApi<MonthlyOrdersReport>(`/admin/reports/orders?groupBy=month&from=${months[0]}-01`);

  // The report leaves out months without orders.
  const points = months.map((key) => ({
    name: month(key),
    orders: Number(data?.rows.find((row) => row.period.startsWith(key))?.orders ?? 0),
  }));

  const highest = Math.max(1, ...points.map((point) => point.orders));

  let content = <Skeleton className="h-[172px] animate-pulse" />;
  if (error) content = <ErrorState message={error} onRetry={reload} />;
  else if (data) {
    content = (
      <>
        <div className="h-[172px]" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart accessibilityLayer={false} data={points} margin={{ top: 22, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                interval={0}
                height={20}
                padding={{ left: 20, right: 20 }}
                tick={AXIS_TICK}
              />
              <YAxis hide domain={[0, highest]} ticks={[0, highest / 3, (highest * 2) / 3, highest]} />
              <Area
                dataKey="orders"
                type="linear"
                stroke="var(--color-primary)"
                strokeWidth={2}
                fill="var(--color-primary-soft)"
                fillOpacity={1}
                dot={{ r: 4, fill: "var(--color-primary)", fillOpacity: 1, strokeWidth: 0 }}
              >
                <LabelList
                  dataKey="orders"
                  position="top"
                  offset={8}
                  formatter={(value) => number(Number(value))}
                  style={{ fontSize: 10, fontWeight: 600, fill: "var(--foreground)" }}
                />
              </Area>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {points.map((point) => (
            <li key={point.name}>
              {point.name}: {number(point.orders)}
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <Card title={t("Monthly orders", "মাসিক অর্ডার")} note={t("Last 6 months", "গত ৬ মাস")}>
      {content}
    </Card>
  );
}
