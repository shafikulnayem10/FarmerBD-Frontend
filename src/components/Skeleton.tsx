import type { ReactNode } from "react";

export function Skeleton({ className = "" }: Readonly<{ className?: string }>) {
  return <div className={`rounded-control bg-muted-soft ${className}`} />;
}

interface SkeletonGroupProps {
  label: string;
  className?: string;
  children: ReactNode;
}

export function SkeletonGroup({ label, className = "flex flex-col gap-3", children }: Readonly<SkeletonGroupProps>) {
  return (
    <div role="status" className={`animate-pulse ${className}`}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
