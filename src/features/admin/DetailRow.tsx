import type { ReactNode } from "react";

/** A name and its value in a card. Use inside <dl>. */
export function DetailRow({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="flex gap-2">
      <dt className="min-w-0 flex-1 text-muted [overflow-wrap:anywhere]">{label}</dt>
      <dd className="max-w-[65%] text-right font-medium [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}
