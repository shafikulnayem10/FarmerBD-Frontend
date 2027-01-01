"use client";

import { useUnreadCount } from "@/features/notifications/useUnreadCount";
import { useLanguage } from "@/lib/language";

export function UnreadBadge() {
  const count = useUnreadCount();
  const { t } = useLanguage();
  if (!count) return null;

  return (
    <span className="absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sun px-1 text-[11px] font-bold leading-none text-black">
      <span aria-hidden>{count > 99 ? "99+" : count}</span>
      <span className="sr-only">
        {count} {t("unread", "টি অপঠিত")}
      </span>
    </span>
  );
}
