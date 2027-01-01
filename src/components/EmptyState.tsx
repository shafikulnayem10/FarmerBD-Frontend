import type { ReactNode } from "react";

const TONES = {
  primary: "bg-primary-soft text-primary",
  danger: "bg-danger-soft text-danger",
  warning: "bg-sun-soft text-warning",
  info: "bg-primary-soft text-info",
};
const SIZES = {
  medium: "my-[52px] h-24 w-24 [&>svg]:h-11 [&>svg]:w-11",
  small: "my-9 h-[88px] w-[88px] [&>svg]:h-10 [&>svg]:w-10",
};

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
}

export function EmptyState({ icon, title, message, action, tone = "primary", size = "medium" }: Readonly<EmptyStateProps>) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 text-center">
      <span className={`flex shrink-0 items-center justify-center rounded-full ${TONES[tone]} ${SIZES[size]}`}>{icon}</span>
      <h2 className="text-xl font-bold">{title}</h2>
      {message && <p className="text-sm text-muted">{message}</p>}
      {action}
    </div>
  );
}
