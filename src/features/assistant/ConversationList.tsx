"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuMessageSquare, LuPlus } from "react-icons/lu";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { ChatOff } from "@/features/assistant/ChatOff";
import type { Conversation } from "@/features/assistant/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const PAGE_SIZE = 10;
const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" });

export function ConversationList() {
  const { t } = useLanguage();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [today] = useState(() => DAY.format(new Date()));
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<Conversation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [failure, setFailure] = useState("");
  const { data, meta, loading, error, code, reload } = useApi<Conversation[]>(
    `/chat/conversations?page=${page}&limit=${PAGE_SIZE}`,
  );

  function dateText(value: string) {
    const date = new Date(value);
    if (DAY.format(date) === today) return t("Today", "আজ");
    return new Intl.DateTimeFormat(t("en-GB", "bn-BD"), { timeZone: "Asia/Dhaka", day: "numeric", month: "short" }).format(date);
  }

  async function create() {
    setCreating(true);
    try {
      const { data: created } = await api.post<Conversation>("/chat/conversations", {});
      router.push(`/assistant/${created.id}`);
    } catch (reason) {
      showToast({ kind: "error", title: (reason as ApiError).message });
      setCreating(false);
    }
  }

  async function remove() {
    if (!removing) return;
    setDeleting(true);
    setFailure("");
    try {
      await api.delete(`/chat/conversations/${removing.id}`);
      setRemoving(null);
      showToast({ title: t("Conversation deleted", "কথোপকথন মোছা হয়েছে") });
      if (data?.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (reason) {
      setFailure((reason as ApiError).message);
    }
    setDeleting(false);
  }

  if (code === "CHAT_DISABLED") return <ChatOff />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="mx-auto flex min-h-[55vh] w-full max-w-[1120px] flex-col gap-4 md:grid md:min-h-0 md:grid-cols-[minmax(0,1fr)_252px] md:items-start">
      <div className="flex flex-col gap-3">
        {loading && !data ? (
          <SkeletonGroup label={t("Loading conversations...", "কথোপকথন লোড হচ্ছে...")}>
            <Skeleton className="h-[70px]" />
            <Skeleton className="h-[70px]" />
          </SkeletonGroup>
        ) : data?.length ? (
          <ul className="flex flex-col gap-3">
            {data.map((item) => {
              const title = item.title === "New conversation" ? t("New conversation", "নতুন কথোপকথন") : item.title;
              return (
                <li key={item.id} className="flex items-center gap-2 rounded-card border border-border bg-white pr-2">
                  <Link href={`/assistant/${item.id}`} className="flex min-w-0 flex-1 items-center gap-3 p-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                      <LuMessageSquare className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{title}</span>
                      <span className="block text-xs text-muted">{dateText(item.lastMessageAt ?? item.createdAt)}</span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setFailure("");
                      setRemoving(item);
                    }}
                    aria-label={`${t("Delete", "মুছুন")}: ${title}`}
                    className="min-h-11 shrink-0 px-3 text-sm font-semibold text-primary"
                  >
                    {t("Delete", "মুছুন")}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            size="small"
            icon={<LuMessageSquare aria-hidden />}
            title={t("No conversations yet", "এখনো কোনো কথোপকথন নেই")}
            message={t("Start one to ask a question.", "প্রশ্ন করতে একটি শুরু করুন।")}
          />
        )}
        <Pagination meta={meta} page={page} disabled={loading} onChange={setPage} />
      </div>

      <div className="sticky bottom-0 -mx-4 -mb-4 mt-auto flex justify-center border-t border-border bg-white p-4 md:static md:m-0 md:rounded-card md:border">
        <Button className="min-w-45" loading={creating} onClick={create}>
          {!creating && <LuPlus className="h-4 w-4" aria-hidden />}
          {t("New conversation", "নতুন কথোপকথন")}
        </Button>
      </div>

      <ConfirmDialog
        open={removing !== null}
        title={t("Delete this conversation?", "এই কথোপকথন মুছবেন?")}
        message={t("This cannot be undone.", "এটি আর ফেরানো যাবে না।")}
        confirmLabel={t("Delete", "মুছুন")}
        danger
        busy={deleting}
        error={failure}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
