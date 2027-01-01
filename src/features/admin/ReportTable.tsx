"use client";

import { useState } from "react";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import { PAYMENT_PURPOSES, STOCK_REASONS, SUBSCRIPTION_SOURCES } from "@/features/admin/labels";
import { GROUPS, REPORTS, type ReportAnswer, type ReportRow } from "@/features/admin/reports";
import { PAGE_SIZE } from "@/features/admin/useAdminList";
import { UNIT_LABELS } from "@/features/buyer/format";
import { useLanguage } from "@/lib/language";
import type { useApi } from "@/lib/useApi";

const WIDTHS: Record<number, string> = { 3: "w-1/3", 4: "w-1/4", 5: "w-1/5", 6: "w-1/6" };
const NAMES: Record<"unit" | "purpose" | "source" | "stockReason", Record<string, { en: string; bn: string }>> = {
  unit: UNIT_LABELS,
  purpose: PAYMENT_PURPOSES,
  source: SUBSCRIPTION_SOURCES,
  stockReason: STOCK_REASONS,
};

interface ReportTableProps {
  report: string;
  answer: ReturnType<typeof useApi<ReportAnswer>>;
}

/** The rows of one report. The backend sends them all at once, so long reports are cut into pages here. */
export function ReportTable({ report, answer }: Readonly<ReportTableProps>) {
  const { t } = useLanguage();
  const { number, money, date, month, dateTime } = useFormat();
  const [position, setPosition] = useState<{ data?: ReportAnswer; page: number }>({ page: 1 });
  const { data } = answer;
  const page = position.data === data ? position.page : 1;
  const rows = data?.rows ?? [];
  const groupBy = data?.groupBy ?? "day";
  const { columns } = REPORTS[report];
  const shown = data && rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((row, index) => ({ id: String(index), row }));

  function show(value: string | number | boolean | null | undefined, kind: (typeof columns)[number]["kind"]) {
    if (value === null || value === undefined) return "—";
    const text = String(value);
    switch (kind) {
      case "number": return number(text);
      case "money": return <span className="whitespace-nowrap">{money(text)}</span>;
      case "moment": return dateTime(text);
      case "period": return groupBy === "month" ? `${month(text)} ${date(text).slice(-4)}` : date(text);
      case "status": return <CodeBadge status={text} />;
      case "text": return text;
      default: {
        const name = NAMES[kind][text];
        return name ? t(name.en, name.bn) : text;
      }
    }
  }

  return (
    <DataTable<{ id: string; row: ReportRow }>
      list={{
        ...answer,
        data: shown,
        meta: { page, limit: PAGE_SIZE, total: rows.length, totalPages: Math.ceil(rows.length / PAGE_SIZE) },
        page,
        setPage: rows.length > PAGE_SIZE ? (next) => setPosition({ data, page: next }) : undefined,
      }}
      emptyTitle={t("Nothing in this period", "এই সময়ে কিছু নেই")}
      columns={columns.map(({ key, kind, en, bn }) => ({
        label: kind === "period" ? t(GROUPS[groupBy].en, GROUPS[groupBy].bn) : t(en, bn),
        width: WIDTHS[columns.length],
        keepWords: true,
        cell: ({ row }) => show(row[key], kind),
      }))}
    />
  );
}
