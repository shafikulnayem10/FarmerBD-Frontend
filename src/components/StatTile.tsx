import Link from "next/link";
import type { ReactNode } from "react";

const TONES = {
  primary: "bg-primary",
  warning: "bg-warning",
  info: "bg-info",
};

interface StatTileProps {
  label: string;
  value: ReactNode;
  note: ReactNode;
  tone: keyof typeof TONES;
  href?: string;
}

export function StatTile({ label, value, note, tone, href }: Readonly<StatTileProps>) {
  const className = `flex flex-col gap-1 rounded-2xl p-4 text-white ${TONES[tone]}`;
  const content = (
    <>
      <span className="text-xs font-medium opacity-85">{label}</span>
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-[11px] opacity-75">{note}</span>
    </>
  );

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
