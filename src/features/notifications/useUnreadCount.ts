"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const CHANGED = "farmerbd:notifications";

export function announceNotificationsChanged() {
  window.dispatchEvent(new Event(CHANGED));
}

export function useUnreadCount() {
  const { user } = useAuth();
  const userId = user?.id;
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const load = () => {
      api
        .get<{ unread: number }>("/notifications/unread-count")
        .then((result) => {
          if (active) setCount(result.data.unread);
        })
        .catch(() => {});
    };
    load();
    window.addEventListener(CHANGED, load);
    return () => {
      active = false;
      window.removeEventListener(CHANGED, load);
    };
  }, [userId, pathname]);

  return userId ? count : 0;
}
