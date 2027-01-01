import type { ReactNode } from "react";

const TONES = {
  primary: "bg-primary-soft text-primary",
  warning: "bg-warning-soft text-warning",
  info: "bg-info-soft text-info",
  danger: "bg-danger-soft text-danger",
  muted: "bg-muted-soft text-muted",
};

export type BadgeTone = keyof typeof TONES;

export function StatusBadge({ tone, children }: Readonly<{ tone: BadgeTone; children: ReactNode }>) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>
  );
}
