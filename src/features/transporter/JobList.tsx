"use client";

import Link from "next/link";
import { useState } from "react";
import { LuSearch, LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { JobCard } from "@/features/transporter/JobCard";
import { readJob, type Job, type JobAnswer } from "@/features/transporter/jobs";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const NOTICE = "flex items-center gap-2 rounded-control bg-warning-soft px-3 py-3 text-sm";

export function JobList({ available }: Readonly<{ available: boolean }>) {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [claiming, setClaiming] = useState("");
  const [failure, setFailure] = useState<ApiError | null>(null);
  const { data, meta, loading, error, reload } = useApi<JobAnswer[]>(`/transporters/me/available-jobs?page=${page}&limit=10`);

  function refresh() {
    setFailure(null);
    setPage(1);
    reload();
  }

  /** The job is gone from the list. If it was the last one on this page, go back a page. */
  function reloadWithoutJob() {
    if (data?.length === 1 && page > 1) setPage(page - 1);
    else reload();
  }

  async function claim(job: Job) {
    setClaiming(job.orderId);
    setFailure(null);
    try {
      await api.post(`/transporters/me/jobs/${encodeURIComponent(job.orderId)}/claim`);
      showToast({ title: t("Job claimed", "কাজটি আপনার হয়েছে"), message: job.orderNumber });
      reloadWithoutJob();
    } catch (reason) {
      const failed = reason as ApiError;
      setFailure(failed);
      if (failed.status === 409) reloadWithoutJob(); // the list on screen is out of date
    } finally {
      setClaiming("");
    }
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) {
    return (
      <SkeletonGroup label={t("Loading jobs...", "কাজ লোড হচ্ছে...")} className="flex max-w-[720px] flex-col gap-3">
        {[1, 2, 3].map((card) => (
          <Skeleton key={card} className="h-40" />
        ))}
      </SkeletonGroup>
    );
  }

  const jobs = data.map(readJob);

  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      {!available && (
        <p className={NOTICE}>
          <LuTriangleAlert className="h-5 w-5 shrink-0 text-warning" aria-hidden />
          <span>
            {t("You are unavailable.", "আপনি এখন কাজ নিচ্ছেন না।")}{" "}
            <Link href="/transporter" className="font-semibold underline">
              {t("Go available on Home", "হোম থেকে কাজ শুরু করুন")}
            </Link>
          </span>
        </p>
      )}
      {failure && (
        <p role="alert" className={NOTICE}>
          <LuTriangleAlert className="h-5 w-5 shrink-0 text-warning" aria-hidden />
          {failure.code === "JOB_ALREADY_TAKEN"
            ? t("This job was just taken by another driver.", "কাজটি এইমাত্র অন্য চালক নিয়ে নিয়েছেন।")
            : failure.message}
        </p>
      )}

      {jobs.length === 0 ? (
        <EmptyState
          size="small"
          icon={<LuSearch aria-hidden />}
          title={t("No open jobs", "কোনো খালি কাজ নেই")}
          message={t("New jobs in your service districts will appear here.", "আপনার সেবার জেলায় নতুন কাজ এলে এখানে দেখা যাবে।")}
          action={
            <Button variant="secondary" className="w-full" loading={loading} onClick={refresh}>
              {t("Refresh", "রিফ্রেশ করুন")}
            </Button>
          }
        />
      ) : (
        <ul aria-busy={loading} className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
          {jobs.map((job) => (
            <JobCard
              key={job.orderId}
              job={job}
              claiming={claiming === job.orderId}
              disabled={loading || claiming !== ""}
              onClaim={() => claim(job)}
            />
          ))}
        </ul>
      )}
      <Pagination meta={meta} page={page} disabled={loading || claiming !== ""} onChange={setPage} />
    </div>
  );
}
