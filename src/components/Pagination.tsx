"use client";

import { useLanguage } from "@/lib/language";
import type { PageMeta } from "@/types/api";

interface PaginationProps {
  meta: PageMeta | undefined;
  page: number;
  disabled?: boolean;
  onChange: (page: number) => void;
}

const BUTTON = "min-h-11 rounded-control border border-border bg-white px-4 disabled:opacity-50";

export function Pagination({ meta, page, disabled = false, onChange }: Readonly<PaginationProps>) {
  const { t } = useLanguage();
  if (!meta || meta.totalPages <= 1) return null;

  return (
    <nav aria-label={t("Pages", "পাতা")} className="flex items-center justify-center gap-4 text-sm">
      <button type="button" disabled={page <= 1 || disabled} onClick={() => onChange(page - 1)} className={BUTTON}>
        {t("Previous", "আগের")}
      </button>
      <span>
        {t("Page", "পাতা")} {page} / {meta.totalPages}
      </span>
      <button type="button" disabled={page >= meta.totalPages || disabled} onClick={() => onChange(page + 1)} className={BUTTON}>
        {t("Next", "পরের")}
      </button>
    </nav>
  );
}
