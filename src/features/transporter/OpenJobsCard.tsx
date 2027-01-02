"use client";

import Link from "next/link";
import type { JobAnswer } from "@/features/transporter/jobs";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function OpenJobsCard() {
  const { t } = useLanguage();
  const { data, meta, loading, error } = useApi<JobAnswer[]>("/transporters/me/available-jobs?limit=1");
  const total = meta?.total ?? data?.length;

  return (
    <Link href="/transporter/jobs" className="flex flex-col gap-1 rounded-card border border-border bg-white p-3 hover:border-primary">
      <span className="text-xs text-muted">{t("Open jobs", "খালি কাজ")}</span>
      <span className="text-2xl font-bold">{loading ? "…" : (total ?? "—")}</span>
      <span className={`text-xs ${error ? "text-danger" : "text-muted"}`}>{error || t("your districts", "আপনার জেলায়")}</span>
    </Link>
  );
}
