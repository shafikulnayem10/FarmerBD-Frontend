"use client";

import type { ReactNode } from "react";
import { LuSearch } from "react-icons/lu";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { useFormat } from "@/features/admin/format";
import { PAGE_SIZE } from "@/features/admin/useAdminList";
import { useLanguage } from "@/lib/language";
import type { useApi } from "@/lib/useApi";

export interface Column<T> {
  label: string;
  width: string;
  cell: (row: T) => ReactNode;
  /** Never split a word, for names and order numbers. A narrow table then scrolls sideways. */
  keepWords?: boolean;
}

interface DataTableProps<T> {
  /** From useAdminList, or from useApi for a list without pages. The page buttons need setPage. */
  list: Omit<ReturnType<typeof useApi<T[]>>, "setData"> & { page?: number; pageSize?: number; setPage?: (page: number) => void };
  columns: Column<T>[];
  emptyTitle: string;
  emptyMessage?: string;
}

/** An admin list: a table on larger screens, cards on phones, with loading, empty, error and page buttons. */
export function DataTable<T extends { id: string }>({ list, columns, emptyTitle, emptyMessage }: Readonly<DataTableProps<T>>) {
  const { t } = useLanguage();
  const { number } = useFormat();
  const { data: rows, meta, page = 1, pageSize = PAGE_SIZE, setPage } = list;

  if (list.error) return <ErrorState message={list.error} onRetry={list.reload} />;
  if (!rows) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </SkeletonGroup>
    );
  }
  if (rows.length === 0) {
    return <EmptyState size="small" icon={<LuSearch aria-hidden />} title={emptyTitle} message={emptyMessage} />;
  }

  const first = (page - 1) * pageSize + 1;
  const range = `${number(first)}–${number(first + rows.length - 1)}`;

  return (
    <>
      <div
        aria-busy={list.loading}
        className={`md:overflow-x-auto md:rounded-card md:border md:border-border md:bg-white ${list.loading ? "opacity-60" : ""}`}
      >
        <table className="block w-full text-left text-sm md:table">
          <thead className="hidden bg-muted-soft md:table-header-group">
            <tr>
              {columns.map((column) => (
                <th key={column.label} scope="col" className={`px-3 py-2.5 text-xs font-semibold text-muted ${column.width}`}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="flex flex-col gap-2.5 md:table-row-group">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="flex flex-col gap-1 rounded-card border border-border bg-white p-3.5 md:table-row md:rounded-none md:border-0 md:border-t"
              >
                {columns.map((column, index) => (
                  <td key={column.label} className={`block md:table-cell [&_button]:whitespace-nowrap md:px-3 md:py-2.5 ${column.keepWords ? "break-words" : "[overflow-wrap:anywhere]"}`}>
                    {index > 0 && <span className="mb-1 block text-[11px] text-muted md:hidden">{column.label}</span>}
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {setPage && (
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-xs text-muted">
            {t(
              `Showing ${range} · page ${number(page)} · max ${number(pageSize)} per page`,
              `${range} দেখানো হচ্ছে · পাতা ${number(page)} · প্রতি পাতায় সর্বোচ্চ ${number(pageSize)}`,
            )}
          </p>
          <Button size="small" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            {t("Previous", "আগের")}
          </Button>
          <Button size="small" variant="secondary" disabled={page >= (meta?.totalPages ?? 1)} onClick={() => setPage(page + 1)}>
            {t("Next", "পরের")}
          </Button>
        </div>
      )}
    </>
  );
}
