"use client";

import Link from "next/link";
import { useState } from "react";
import { LuDownload, LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { formatDate, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import type { ProductUnit } from "@/features/buyer/types";
import type { InventoryReport, SalesReport, StockReport } from "@/features/farmer/reports";
import type { FarmerProduct } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

const PAGE_SIZE = 50;

interface ListProps {
  query: string;
  premium?: boolean;
}

interface Line {
  key: string;
  label: string;
  value: string;
}

function CsvExport({ path, premium, empty }: Readonly<{ path: string; premium?: boolean; empty: boolean }>) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function save() {
    setBusy(true);
    setFailure("");
    try {
      const { blob, name } = await api.download(path);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name ?? "farmerbd-report.csv";
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setFailure((reason as ApiError).message);
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-3">
      {premium === false && (
        <div className="flex items-start gap-2 rounded-card bg-sun-soft p-3 text-sm">
          <LuTriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
          <p>
            {t("CSV export is a Premium feature (5 per hour).", "CSV এক্সপোর্ট প্রিমিয়াম সুবিধা (ঘণ্টায় ৫ বার)।")}{" "}
            <Link href="/farmer/subscription" className="font-semibold underline">
              {t("View plans", "প্ল্যান দেখুন")}
            </Link>
          </p>
        </div>
      )}
      {failure && (
        <p role="alert" className="rounded-card bg-danger-soft p-3 text-sm text-danger">
          {failure}
        </p>
      )}
      <div className="flex justify-center">
        <Button variant="secondary" className="min-w-45" loading={busy} disabled={!premium || empty} onClick={save}>
          <LuDownload className="h-4 w-4" aria-hidden />
          {t("Download CSV", "CSV ডাউনলোড")}
        </Button>
      </div>
    </div>
  );
}

function Loading() {
  const { t } = useLanguage();
  return (
    <SkeletonGroup label={t("Loading report...", "রিপোর্ট লোড হচ্ছে...")}>
      <Skeleton className="h-40" />
    </SkeletonGroup>
  );
}

function Lines({ lines, empty, total }: Readonly<{ lines: Line[]; empty: string; total?: Line }>) {
  const { t } = useLanguage();
  const [shown, setShown] = useState(PAGE_SIZE);

  return (
    <div className="rounded-card border border-border bg-white p-3">
      {lines.length === 0 && <p className="text-sm text-muted">{empty}</p>}
      <ul className="flex flex-col gap-2 text-sm">
        {lines.slice(0, shown).map((line) => (
          <li key={line.key} className="flex justify-between gap-3">
            <span className="min-w-0 break-words text-muted">{line.label}</span>
            <span className="shrink-0">{line.value}</span>
          </li>
        ))}
      </ul>
      {lines.length > shown && (
        <div className="mt-2 flex justify-center">
          <Button variant="ghost" onClick={() => setShown((count) => count + PAGE_SIZE)}>
            {t("Show more", "আরও দেখুন")}
          </Button>
        </div>
      )}
      {total && (
        <p className="mt-2 flex justify-between gap-3 text-base font-bold">
          <span>{total.label}</span>
          <span>{total.value}</span>
        </p>
      )}
    </div>
  );
}

export function SalesList({ query, premium }: Readonly<ListProps>) {
  const { t, lang } = useLanguage();
  const { data, loading, error, reload } = useApi<SalesReport>(`/reports/me/sales?${query}`);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} onRetry={reload} />;

  const lines = data.rows.map((row) => {
    const date = formatDate(`${row.period}T00:00:00+06:00`, lang);
    const label = data.groupBy === "month" ? date.slice(date.indexOf(" ") + 1) : date;
    return {
      key: row.period,
      label: `${label} · ${row.orders} ${t(row.orders === 1 ? "order" : "orders", "অর্ডার")}`,
      value: formatMoney(row.revenue),
    };
  });

  return (
    <>
      <Lines
        lines={lines}
        empty={t("No completed sales in this period.", "এই সময়ে কোনো সম্পন্ন বিক্রি নেই।")}
        total={{
          key: "total",
          label: t(`Total (${data.window.days} days)`, `মোট (${data.window.days} দিন)`),
          value: formatMoney(data.summary.revenue),
        }}
      />
      <CsvExport path={`/reports/me/sales?${query}&format=csv`} premium={premium} empty={lines.length === 0} />
    </>
  );
}

export function InventoryList({ premium }: Readonly<{ premium?: boolean }>) {
  const { t, lang } = useLanguage();
  const { data, loading, error, reload } = useApi<InventoryReport>("/reports/me/inventory");

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} onRetry={reload} />;

  const lines = data.rows.map((row) => {
    const flag = row.outOfStock ? t("out", "শেষ") : row.lowStock ? t("low", "কম") : "";
    const unit = UNIT_LABELS[row.unit as ProductUnit];
    return {
      key: row.productId,
      label: flag ? `${row.product} · ${flag}` : row.product,
      value: `${formatQuantity(row.stock)} ${unit ? unit[lang] : row.unit}`,
    };
  });

  return (
    <>
      <Lines lines={lines} empty={t("No products yet.", "এখনো কোনো পণ্য নেই।")} />
      <CsvExport path="/reports/me/inventory?format=csv" premium={premium} empty={lines.length === 0} />
    </>
  );
}

export function StockList({ query, premium }: Readonly<ListProps>) {
  const { t, lang } = useLanguage();
  const { data, loading, error, reload } = useApi<StockReport>(`/reports/me/stock-adjustments?${query}`);
  const products = useApi<FarmerProduct[]>("/farmers/me/products?limit=50");

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error} onRetry={reload} />;

  const unitOf = (name: string) => {
    const units = new Set(products.data?.filter((item) => item.name === name).map((item) => item.unit));
    const [only] = units;
    const label = units.size === 1 ? UNIT_LABELS[only as ProductUnit] : undefined;
    return label ? ` ${label[lang]}` : "";
  };

  const lines = data.rows.map((row, index) => ({
    key: `${row.createdAt}-${index}`,
    label: `${formatDate(row.createdAt, lang)} · ${row.product}`,
    value: `${row.change > 0 ? "+" : "−"}${formatQuantity(Math.abs(row.change))}${unitOf(row.product)}`,
  }));

  return (
    <>
      <Lines lines={lines} empty={t("No stock changes in this period.", "এই সময়ে স্টকের কোনো পরিবর্তন নেই।")} />
      <CsvExport path={`/reports/me/stock-adjustments?${query}&format=csv`} premium={premium} empty={lines.length === 0} />
    </>
  );
}
