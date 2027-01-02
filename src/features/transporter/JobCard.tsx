"use client";

import { Button } from "@/components/Button";
import type { Job } from "@/features/transporter/jobs";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";

interface JobCardProps {
  job: Job;
  claiming: boolean;
  disabled: boolean;
  onClaim: () => void;
}

export function JobCard({ job, claiming, disabled, onClaim }: Readonly<JobCardProps>) {
  const { t } = useLanguage();
  const details = [job.distanceKm !== null && `${job.distanceKm} ${t("km", "কিমি")}`, job.itemSummary].filter(Boolean);

  return (
    <li className="flex flex-col gap-2 rounded-card border border-border bg-white p-3">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-sm font-semibold">{job.orderNumber}</h2>
        {job.fare !== null && <span className="shrink-0 text-lg font-bold text-primary">{formatMoney(job.fare)}</span>}
      </div>
      <div className="text-sm">
        {job.pickup && (
          <p>
            {t("Pickup", "পিকআপ")}: {job.pickup}
          </p>
        )}
        {job.drop && (
          <p>
            {t("Drop", "পৌঁছানো")}: {job.drop}
          </p>
        )}
      </div>
      {details.length > 0 && <p className="break-words text-xs text-muted">{details.join(" · ")}</p>}
      <Button
        loading={claiming}
        disabled={disabled}
        onClick={onClaim}
        aria-label={`${t("Claim job", "কাজটি নিন")}: ${job.orderNumber}`}
        className="w-full"
      >
        {t("Claim job", "কাজটি নিন")}
      </Button>
    </li>
  );
}
