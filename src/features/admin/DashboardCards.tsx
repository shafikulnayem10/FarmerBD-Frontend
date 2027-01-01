"use client";

import type { AdminDashboard, PlatformAnalytics } from "@/features/admin/dashboardTypes";
import { useFormat } from "@/features/admin/format";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

interface CardProps {
  title: string;
  note?: string;
  children: React.ReactNode;
}

export function Card({ title, note, children }: Readonly<CardProps>) {
  return (
    <section className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-border bg-white p-[18px]">
      <div>
        <h2 className="text-[15px] font-bold text-primary-deep">{title}</h2>
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

const sum = (counts: Record<string, number>) => Object.values(counts).reduce((total, count) => total + count, 0);

export function WelcomeBanner() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="flex flex-col items-start gap-2 rounded-panel bg-linear-to-br from-primary-deep to-primary p-[18px] text-white md:p-[26px]">
      <h2 className="text-xl font-bold md:text-[26px] md:leading-10">
        {t("Welcome back", "আবার স্বাগতম")}, {user?.fullName}!
      </h2>
      <p className="text-[13px] text-white/80">
        {t("Platform activity across all districts", "সব জেলার প্ল্যাটফর্ম কার্যক্রম")}
      </p>
      <p className="rounded-full bg-white/15 px-3 py-[5px] text-xs font-semibold">
        {t("Administrator", "অ্যাডমিনিস্ট্রেটর")}
      </p>
    </div>
  );
}

interface FiguresProps {
  dashboard: AdminDashboard;
  platform: PlatformAnalytics;
}

export function StatCards({ dashboard, platform }: Readonly<FiguresProps>) {
  const { t } = useLanguage();
  const { number } = useFormat();
  const { farmers, transporters } = dashboard.pendingVerifications;

  const cards = [
    {
      label: t("Users", "ব্যবহারকারী"),
      value: number(sum(dashboard.usersByRole)),
      note: t("All roles", "সব ভূমিকা"),
      color: "bg-primary",
    },
    {
      label: t("Pending verification", "যাচাই বাকি"),
      value: number(farmers + transporters),
      note: t("Farmers and drivers", "কৃষক ও চালক"),
      color: "bg-warning",
    },
    {
      label: t("Orders, 30 days", "৩০ দিনের অর্ডার"),
      value: number(platform.orders.total),
      note: t("All districts", "সব জেলা"),
      color: "bg-info",
    },
    {
      label: t("Revenue", "আয়"),
      value: `৳ ${number(platform.platformRevenue.amount)}`,
      note: t("Subscriptions only", "শুধু সাবস্ক্রিপশন"),
      color: "bg-primary-deep",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className={`flex min-w-0 flex-col gap-1 rounded-2xl p-4 text-white ${card.color}`}>
          <span className="text-xs font-medium text-white/85">{card.label}</span>
          <span className="break-words text-2xl font-bold">{card.value}</span>
          <span className="text-[11px] text-white/75">{card.note}</span>
        </div>
      ))}
    </div>
  );
}

export function MyProfileCard({ pending }: Readonly<{ pending: AdminDashboard["pendingVerifications"] }>) {
  const { t } = useLanguage();
  const { number } = useFormat();
  const { user } = useAuth();
  const rows = [
    [t("Role", "ভূমিকা"), t("Administrator", "অ্যাডমিনিস্ট্রেটর")],
    [t("Farmers to verify", "যাচাই বাকি কৃষক"), number(pending.farmers)],
    [t("Drivers to verify", "যাচাই বাকি চালক"), number(pending.transporters)],
  ];

  return (
    <Card title={t("My profile", "আমার প্রোফাইল")}>
      <div className="flex items-center gap-3">
        <span
          className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-white"
          aria-hidden
        >
          {user?.fullName.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-bold">{user?.fullName}</span>
          <span className="block truncate text-xs text-muted">{user?.email}</span>
        </span>
      </div>
      <dl className="flex flex-col gap-3.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 rounded-control bg-bg px-3 py-[9px] text-xs">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function AtAGlance({ orders }: Readonly<{ orders: AdminDashboard["ordersByStatus"] }>) {
  const { t } = useLanguage();
  const { number } = useFormat();
  const tiles = [
    { label: t("All orders", "মোট অর্ডার"), value: sum(orders) },
    { label: t("Completed", "সম্পন্ন"), value: orders.COMPLETED ?? 0 },
    { label: t("Cancelled", "বাতিল"), value: orders.CANCELLED ?? 0 },
    { label: t("Rejected", "প্রত্যাখ্যাত"), value: orders.REJECTED ?? 0 },
  ];

  return (
    <Card title={t("At a glance", "এক নজরে")}>
      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl bg-primary-soft p-3.5">
            <span className="block text-xl font-bold text-primary">{number(tile.value)}</span>
            <span className="text-[11px] text-muted">{tile.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
