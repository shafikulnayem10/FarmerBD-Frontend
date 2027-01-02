"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  LuBell,
  LuCheck,
  LuChevronRight,
  LuLeaf,
  LuPackage,
  LuStar,
  LuTriangleAlert,
  LuTruck,
  LuUser,
  LuWallet,
} from "react-icons/lu";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { type AppNotification, notificationLink } from "@/features/notifications/types";
import { announceNotificationsChanged, useUnreadCount } from "@/features/notifications/useUnreadCount";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { notificationText } from "@/features/notifications/translate";

const PAGE_SIZE = 10;

function iconFor(type: string) {
  if (type.startsWith("DELIVERY")) return LuTruck;
  if (type === "ORDER_CANCELLED" || type === "PAYMENT_FAILED" || type === "PAYMENT_ATTENTION") return LuTriangleAlert;
  if (type === "PRODUCT_REPORT") return LuTriangleAlert;
  if (type.startsWith("ORDER")) return LuPackage;
  if (type.startsWith("PAYMENT") || type.startsWith("REFUND") || type.startsWith("SUBSCRIPTION")) return LuWallet;
  if (type === "PRODUCT_MODERATION") return LuLeaf;
  if (type === "REVIEW_RECEIVED") return LuStar;
  if (type === "VERIFICATION") return LuUser;
  return LuCheck;
}

export function NotificationList() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const unread = useUnreadCount();
  const [page, setPage] = useState(1);
  const [marking, setMarking] = useState(false);
  const [now] = useState(() => Date.now());
  const { data, meta, loading, error, reload, setData } = useApi<AppNotification[]>(
    `/notifications?page=${page}&limit=${PAGE_SIZE}`,
  );

  function timeAgo(value: string) {
    const minutes = Math.floor((now - new Date(value).getTime()) / 60000);
    if (minutes < 1) return t("just now", "এইমাত্র");
    if (minutes < 60) return `${minutes} ${t("min", "মিনিট")}`;
    if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} ${t("h", "ঘণ্টা")}`;
    return `${Math.floor(minutes / (60 * 24))} ${t("d", "দিন")}`;
  }

  function fail(reason: unknown) {
    showToast({ kind: "error", title: (reason as ApiError).message });
  }

  async function open(item: AppNotification) {
    const link = user ? notificationLink(item, user.role) : null;
    if (!item.isRead) {
      try {
        await api.patch(`/notifications/${item.id}/read`);
        setData((data ?? []).map((row) => (row.id === item.id ? { ...row, isRead: true } : row)));
        announceNotificationsChanged();
      } catch (reason) {
        fail(reason);
      }
    }
    if (link) router.push(link);
  }

  async function markAll() {
    setMarking(true);
    try {
      await api.patch("/notifications/read-all");
      setData((data ?? []).map((row) => ({ ...row, isRead: true })));
      announceNotificationsChanged();
    } catch (reason) {
      fail(reason);
    } finally {
      setMarking(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (!data || (loading && data.length === 0)) {
    return (
      <SkeletonGroup
        label={t("Loading notifications...", "নোটিফিকেশন লোড হচ্ছে...")}
        className="mx-auto flex w-full max-w-[720px] flex-col gap-3"
      >
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-20" />
        ))}
      </SkeletonGroup>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={<LuBell aria-hidden />}
        title={t("No notifications yet", "এখনো কোনো নোটিফিকেশন নেই")}
        message={t("Order and account updates show here.", "অর্ডার ও অ্যাকাউন্টের আপডেট এখানে দেখা যাবে।")}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-3">
      <div className="flex min-h-11 items-center justify-between gap-3 text-sm">
        <p className="text-muted" role="status">
          {unread} {t("unread", "টি অপঠিত")}
        </p>
        <button
          type="button"
          onClick={markAll}
          disabled={marking || unread === 0}
          aria-busy={marking || undefined}
          className="min-h-11 font-semibold text-primary disabled:text-muted"
        >
          {t("Mark all read", "সব পঠিত করুন")}
        </button>
      </div>

      <ul className="flex flex-col gap-3">
        {data.map((item) => {
          const Icon = iconFor(item.type);
          const link = user ? notificationLink(item, user.role) : null;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => open(item)}
                className="flex w-full items-center gap-3 rounded-card border border-border bg-white p-3 text-left hover:border-primary"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${
                    item.isRead ? "bg-muted-soft text-muted" : "bg-primary-soft text-primary"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 break-words">
                  <span className={`block text-sm ${item.isRead ? "font-medium" : "font-semibold"}`}>
                    {notificationText(item, lang).title}
                    {!item.isRead && <span className="sr-only"> ({t("unread", "অপঠিত")})</span>}
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    {notificationText(item, lang).message} · {timeAgo(item.createdAt)}
                  </span>
                </span>
                {link && <LuChevronRight className="h-[18px] w-[18px] shrink-0" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>

      <Pagination meta={meta} page={page} disabled={loading} onChange={setPage} />
    </div>
  );
}
