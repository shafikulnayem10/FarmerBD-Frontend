"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { STATUSES } from "@/features/admin/labels";
import { useLanguage } from "@/lib/language";

/** The badge for a status code, for example PENDING. */
export function CodeBadge({ status }: Readonly<{ status: string }>) {
  const { t } = useLanguage();
  const label = STATUSES[status];
  return (
    <span className="whitespace-nowrap">
      <StatusBadge tone={label?.tone ?? "muted"}>{label ? t(label.en, label.bn) : status}</StatusBadge>
    </span>
  );
}
