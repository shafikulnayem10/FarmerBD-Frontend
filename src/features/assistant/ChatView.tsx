"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { LuLoaderCircle, LuMessageSquare, LuSend } from "react-icons/lu";
import { z } from "zod";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { ChatOff } from "@/features/assistant/ChatOff";
import type { ChatMessage, ChatReply } from "@/features/assistant/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

const PAGE_SIZE = 50;
const MAX_LENGTH = 1000;
const BUBBLE = "whitespace-pre-wrap break-words rounded-card px-4 py-3 text-sm";

interface History {
  messages: ChatMessage[];
  oldestPage: number;
}

async function loadLatest(path: string): Promise<History> {
  const first = await api.get<ChatMessage[]>(`${path}?page=1&limit=${PAGE_SIZE}`);
  const pages = first.meta?.totalPages ?? 1;
  if (pages <= 1) return { messages: first.data, oldestPage: 1 };

  let oldestPage = pages;
  let messages = (await api.get<ChatMessage[]>(`${path}?page=${pages}&limit=${PAGE_SIZE}`)).data;
  if (messages.length < 20) {
    oldestPage = pages - 1;
    const previous = await api.get<ChatMessage[]>(`${path}?page=${oldestPage}&limit=${PAGE_SIZE}`);
    messages = [...previous.data, ...messages];
  }
  return { messages, oldestPage };
}

export function ChatView({ id }: Readonly<{ id: string }>) {
  const { t } = useLanguage();
  const path = `/chat/conversations/${encodeURIComponent(id)}/messages`;
  const inputId = useId();
  const end = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [history, setHistory] = useState<History | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  const schema = z.object({
    content: z
      .string()
      .trim()
      .min(1, t("Type your question first", "আগে প্রশ্ন লিখুন"))
      .max(MAX_LENGTH, t("At most 1000 characters", "সর্বোচ্চ ১০০০ অক্ষর")),
  });
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { content: "" },
  });

  useEffect(() => {
    let active = true;
    loadLatest(path)
      .then((result) => {
        if (active) setHistory(result);
      })
      .catch((reason: ApiError) => {
        if (active) setLoadError(reason);
      });
    return () => {
      active = false;
    };
  }, [path, attempt]);

  const lastId = history?.messages.at(-1)?.id;
  useEffect(() => {
    if (lastId) end.current?.scrollIntoView({ block: "end" });
  }, [lastId, pending]);

  async function loadOlder() {
    if (!history) return;
    setLoadingOlder(true);
    try {
      const page = history.oldestPage - 1;
      const older = await api.get<ChatMessage[]>(`${path}?page=${page}&limit=${PAGE_SIZE}`);
      setHistory((current) => current && { messages: [...older.data, ...current.messages], oldestPage: page });
    } catch (reason) {
      setNotice((reason as ApiError).message);
    }
    setLoadingOlder(false);
  }

  const send = handleSubmit(async ({ content }) => {
    const mine: ChatMessage = { id: `local-${history?.messages.length ?? 0}`, role: "USER", content };
    const append = (message: ChatMessage) =>
      setHistory((current) => current && { ...current, messages: [...current.messages, message] });

    setNotice("");
    setPending(true);
    append(mine);
    reset();
    try {
      const { data } = await api.post<ChatReply>(path, { content });
      append({ id: data.messageId, role: "ASSISTANT", content: data.reply });
    } catch (reason) {
      const failed = reason as ApiError;
      if (failed.code === "CHAT_PROVIDER_UNAVAILABLE") {
        setNotice(
          t(
            "The assistant could not answer right now. Your message was saved, please try again later.",
            "সহায়ক এখন উত্তর দিতে পারছে না। আপনার বার্তা সংরক্ষিত আছে, পরে আবার চেষ্টা করুন।",
          ),
        );
      } else {
        setHistory((current) => current && { ...current, messages: current.messages.filter((item) => item.id !== mine.id) });
        reset({ content });
        if (failed.code === "CHAT_DAILY_LIMIT") setLimitReached(true);
        else if (failed.status === 429) {
          setNotice(t("Too many messages. Wait a minute and send again.", "অনেক বেশি বার্তা। এক মিনিট পরে আবার পাঠান।"));
        } else setNotice(failed.message);
      }
    }
    setPending(false);
  });

  const back = (
    <Link href="/assistant" className={buttonClass({ variant: "secondary", className: "min-w-45" })}>
      {t("Back to conversations", "কথোপকথনে ফিরে যান")}
    </Link>
  );

  if (limitReached) {
    return (
      <EmptyState
        tone="warning"
        icon={<LuMessageSquare aria-hidden />}
        title={t("Daily limit reached", "আজকের সীমা শেষ")}
        message={t("You can ask more questions tomorrow.", "আগামীকাল আবার প্রশ্ন করতে পারবেন।")}
        action={back}
      />
    );
  }

  if (loadError) {
    if (loadError.code === "CHAT_DISABLED") return <ChatOff />;
    if (loadError.status === 404 || loadError.status === 400) {
      return (
        <EmptyState
          icon={<LuMessageSquare aria-hidden />}
          title={t("Conversation not found", "কথোপকথন পাওয়া যায়নি")}
          action={back}
        />
      );
    }
    return (
      <ErrorState
        message={loadError.message}
        onRetry={() => {
          setLoadError(null);
          setAttempt(attempt + 1);
        }}
      />
    );
  }

  const error = formState.errors.content?.message;

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[1120px] flex-col gap-3 md:grid md:min-h-0 md:grid-cols-[minmax(0,1fr)_252px] md:items-start">
      <div role="log" aria-live="polite" className="flex flex-col gap-2">
        {history && history.oldestPage > 1 && (
          <Button variant="ghost" className="self-center" loading={loadingOlder} onClick={loadOlder}>
            {t("Show earlier messages", "আগের বার্তা দেখুন")}
          </Button>
        )}
        <p className={`${BUBBLE} mr-4 border border-border bg-muted-soft`}>
          {t(
            "Hi! Ask me about orders, delivery fees or selling on FarmerBD.",
            "হাই! অর্ডার, ডেলিভারি ফি বা FarmerBD-তে বিক্রি নিয়ে প্রশ্ন করুন।",
          )}
        </p>
        {!history && (
          <SkeletonGroup label={t("Loading messages...", "বার্তা লোড হচ্ছে...")}>
            <Skeleton className="h-12" />
            <Skeleton className="h-20" />
          </SkeletonGroup>
        )}
        {history?.messages.map((message) => (
          <p
            key={message.id}
            className={`${BUBBLE} ${
              message.role === "USER" ? "ml-8 self-end bg-primary text-white" : "mr-4 border border-border bg-muted-soft"
            }`}
          >
            <span className="sr-only">{message.role === "USER" ? t("You:", "আপনি:") : t("Assistant:", "সহায়ক:")} </span>
            {message.content}
          </p>
        ))}
        {pending && (
          <p className={`${BUBBLE} mr-4 flex items-center gap-2 self-start border border-border bg-muted-soft text-muted`}>
            <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            {t("Writing a reply...", "উত্তর লেখা হচ্ছে...")}
          </p>
        )}
        {notice && (
          <p role="alert" className="rounded-card bg-danger-soft p-3 text-sm text-danger">
            {notice}
          </p>
        )}
        <div ref={end} className="scroll-mb-32" />
      </div>

      <form
        noValidate
        onSubmit={send}
        className="sticky bottom-0 -mx-4 -mb-4 mt-auto border-t border-border bg-white p-3 md:top-20 md:bottom-auto md:m-0 md:rounded-card md:border"
      >
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium">
          {t("Message", "বার্তা")}
        </label>
        <div className="flex items-center gap-2">
          <input
            {...register("content")}
            id={inputId}
            autoComplete="off"
            maxLength={MAX_LENGTH}
            placeholder={t("Type your question...", "আপনার প্রশ্ন লিখুন...")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className="h-11 min-w-0 flex-1 rounded-control border border-border bg-white px-3 text-base placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          <Button type="submit" aria-label={t("Send", "পাঠান")} className="h-11 w-11 shrink-0 px-0!" disabled={!history || pending}>
            <LuSend className="h-5 w-5" aria-hidden />
          </Button>
        </div>
        {error && (
          <p id={`${inputId}-error`} role="alert" className="mt-1 text-sm text-danger">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
