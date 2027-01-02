"use client";

import { Button } from "@/components/Button";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import Link from "next/link";
import { LuPackage } from "react-icons/lu";
import type { AnalyticsOverview } from "@/features/farmer/dashboardTypes";
import { ORDER_STATUS } from "@/features/farmer/OrderCard";
import type { FarmerOrder } from "@/features/farmer/orderTypes";
import { UNITS } from "@/features/farmer/ProductCard";
import type { FarmerProduct } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";

const CARD = "rounded-card border border-border bg-white p-4";

interface ProfileCardProps {
  name: string;
  email: string;
  district: string | null;
  tier: AnalyticsOverview["tier"];
}

export function MyProfileCard({ name, email, district, tier }: Readonly<ProfileCardProps>) {
  const { t } = useLanguage();
  const rows = [
    [t("Role", "ভূমিকা"), t("Farmer", "কৃষক")],
    [t("District", "জেলা"), district ? t(district, placeBn(district)) : "—"],
    [t("Plan", "প্ল্যান"), tier === "PREMIUM" ? t("Premium", "প্রিমিয়াম") : t("Free", "ফ্রি")],
  ];

  return (
    <section className={`min-w-0 ${CARD}`}>
      <h2 className="font-semibold">{t("My profile", "আমার প্রোফাইল")}</h2>
      <div className="mt-3 flex items-center gap-3">
        <span
          className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-white"
          aria-hidden
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted">{email}</span>
        </span>
      </div>
      <dl className="mt-3 flex flex-col gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 rounded-control bg-background px-3 py-2 text-xs">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AtAGlance({ overview }: Readonly<{ overview: AnalyticsOverview }>) {
  const { t } = useLanguage();
  const { meta } = useApi<FarmerProduct[]>("/farmers/me/products?status=ACTIVE&limit=1");
  const low = overview.lowStock.length;

  const tiles = [
    { label: t("Active products", "চালু পণ্য"), value: meta ? meta.total : "—" },
    { label: t("Low stock", "কম স্টক"), value: low >= 20 ? "20+" : low },
    { label: t("Orders, 30 days", "৩০ দিনের অর্ডার"), value: overview.sales.orders },
    {
      label: t("Average order", "গড় অর্ডার"),
      value: formatMoney(overview.sales.averageOrderValue, { whole: true }),
    },
  ];

  return (
    <section className={CARD}>
      <h2 className="font-semibold">{t("At a glance", "এক নজরে")}</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-control bg-primary-soft p-3">
            <span className="block text-xl font-bold text-primary">{tile.value}</span>
            <span className="text-xs text-muted">{tile.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

interface PendingOrdersProps {
  orders: FarmerOrder[] | undefined;
  loading: boolean;
  error: string;
  onRetry: () => void;
}

export function PendingOrders({ orders, loading, error, onRetry }: Readonly<PendingOrdersProps>) {
  const { t } = useLanguage();
  const status = ORDER_STATUS.PENDING;

  let content;
  if (error) {
    content = (
      <div className={`${CARD} flex flex-col items-start gap-2`}>
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
        <Button size="small" onClick={onRetry}>
          {t("Retry", "আবার চেষ্টা করুন")}
        </Button>
      </div>
    );
  } else if (!orders || loading) {
    content = (
      <SkeletonGroup label={t("Loading orders...", "অর্ডার লোড হচ্ছে...")}>
        <Skeleton className="h-16" />
      </SkeletonGroup>
    );
  } else if (orders.length === 0) {
    content = <p className={`${CARD} text-sm text-muted`}>{t("No pending orders.", "কোনো অপেক্ষমাণ অর্ডার নেই।")}</p>;
  } else {
    content = (
      <ul className="flex flex-col gap-3">
        {orders.map((order) => {
          const [first, ...others] = order.items;
          return (
            <li key={order.id}>
              <Link
                href={`/farmer/orders/${order.id}`}
                className="flex items-center gap-3 rounded-card border border-border bg-white p-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <LuPackage className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {order.orderNumber} · {order.shipping.recipientName}
                  </span>
                  <span className="block text-xs text-muted">
                    {first && `${first.productName} ${first.quantity} ${t(UNITS[first.unit].en, UNITS[first.unit].bn)}`}
                    {others.length > 0 && ` +${others.length}`} · {formatMoney(order.subtotal)}
                  </span>
                </span>
                <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t("Pending orders", "অপেক্ষমাণ অর্ডার")}</h2>
        <Link href="/farmer/orders" className="py-3 pl-4 text-sm font-semibold text-primary">
          {t("See all", "সব দেখুন")}
        </Link>
      </div>
      {content}
    </section>
  );
}
