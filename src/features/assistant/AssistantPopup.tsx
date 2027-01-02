"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { LuLoaderCircle, LuMessageSquareText, LuSend } from "react-icons/lu";
import { z } from "zod";
import { buttonClass } from "@/components/Button";
import type { ChatMessage, ChatReply, Conversation } from "@/features/assistant/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

const MAX_LENGTH = 1000;
const BUBBLE = "whitespace-pre-wrap break-words rounded-panel px-3.5 py-3 text-[13px] leading-5";

interface Props {
  open: boolean;
  time: string;
  signedIn: boolean;
  raised: boolean;
  onClose: () => void;
}

export function AssistantPopup({ open, time, signedIn, raised, onClose }: Readonly<Props>) {
  const { t } = useLanguage();
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (open) box.current?.focus();
  }, [open]);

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
    if (open && (messages.length > 0 || notice)) end.current?.scrollIntoView({ block: "nearest" });
  }, [open, messages.length, pending, notice]);

  function explain(failed: ApiError) {
    if (failed.code === "CHAT_PROVIDER_UNAVAILABLE") {
      return t(
        "The assistant could not answer right now. Your message was saved, please try again later.",
        "সহায়ক এখন উত্তর দিতে পারছে না। আপনার বার্তা সংরক্ষিত আছে, পরে আবার চেষ্টা করুন।",
      );
    }
    if (failed.code === "CHAT_DISABLED") return t("The assistant is turned off. Please try again later.", "সহায়ক এখন বন্ধ আছে। পরে আবার চেষ্টা করুন।");
    if (failed.code === "CHAT_DAILY_LIMIT") return t("Daily limit reached. You can ask more questions tomorrow.", "আজকের সীমা শেষ। আগামীকাল আবার প্রশ্ন করতে পারবেন।");
    if (failed.status === 429) return t("Too many messages. Wait a minute and send again.", "অনেক বেশি বার্তা। এক মিনিট পরে আবার পাঠান।");
    return failed.message;
  }

  const send = handleSubmit(async ({ content }) => {
    const mine: ChatMessage = { id: `local-${messages.length}`, role: "USER", content };
    setNotice("");
    setPending(true);
    setMessages((current) => [...current, mine]);
    reset();
    try {
      let id = conversationId;
      if (!id) {
        id = (await api.post<Conversation>("/chat/conversations", {})).data.id;
        setConversationId(id);
      }
      const { data } = await api.post<ChatReply>(`/chat/conversations/${id}/messages`, { content });
      setMessages((current) => [...current, { id: data.messageId, role: "ASSISTANT", content: data.reply }]);
    } catch (reason) {
      const failed = reason as ApiError;
      if (failed.status === 404) setConversationId(null);
      if (failed.code !== "CHAT_PROVIDER_UNAVAILABLE") {
        setMessages((current) => current.filter((item) => item.id !== mine.id));
        reset({ content });
      }
      setNotice(explain(failed));
    }
    setPending(false);
  });

  const topics = [
    t("Products, prices and stock", "পণ্য, দাম আর স্টক"),
    t("Your order status", "আপনার অর্ডারের অবস্থা"),
    t("Delivery progress", "ডেলিভারির অগ্রগতি"),
    t("Which page to use", "কোন পেজে কী করবেন"),
  ];
  const error = formState.errors.content?.message;

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-label={t("FarmerBD Assistant", "FarmerBD সহায়ক")}
      hidden={!open}
      className={`fixed ${raised ? "bottom-52" : "bottom-36"} right-3.5 z-30 w-[min(328px,calc(100vw-1.75rem))] overflow-hidden rounded-panel border border-border bg-white text-text outline-none shadow-[0_16px_40px_rgba(15,26,8,0.25)] md:bottom-26.5 md:right-7 md:w-90`}
    >
      <div className={`flex ${raised ? "max-h-[calc(100dvh-14rem)]" : "max-h-[calc(100dvh-10rem)]"} flex-col md:max-h-[calc(100dvh-8rem)]`}>
        <div className="flex shrink-0 items-center gap-3 bg-primary px-4 py-3.5 text-white">
          <span className="flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-full bg-primary-deep">
            <LuMessageSquareText className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold">{t("FarmerBD Assistant", "FarmerBD সহায়ক")}</span>
            <span className="block text-xs">{t("FarmerBD · Always here", "FarmerBD · সবসময় আছি")}</span>
          </span>
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#8fed6b]" aria-hidden />
        </div>

        <div role="log" aria-live="polite" className="flex min-h-0 flex-1 gap-2.5 overflow-y-auto bg-bg p-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <LuMessageSquareText className="h-4 w-4" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-muted">
              {t("Assistant", "সহায়ক")} · {time}
            </span>
            <div className={`${BUBBLE} flex flex-col gap-2 whitespace-normal bg-primary-soft text-primary-deep`}>
              <p className="text-[15px] font-bold">{t("Hello!", "হ্যালো!")}</p>
              <p>{t("Welcome to FarmerBD. You can ask me about:", "FarmerBD-তে স্বাগতম। আমাকে জিজ্ঞেস করতে পারেন:")}</p>
              <ul className="flex list-inside list-disc flex-col gap-2">
                {topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
              {signedIn ? (
                <>
                  <p className="font-medium text-primary">{t("What would you like to know?", "কী জানতে চান?")}</p>
                  <Link
                    href={conversationId ? `/assistant/${conversationId}` : "/assistant"}
                    onClick={onClose}
                    className="self-start text-xs font-bold text-primary hover:underline"
                  >
                    {t("Open full chat", "পুরো চ্যাট খুলুন")}
                  </Link>
                </>
              ) : (
                <>
                  <p className="font-medium text-primary">{t("Please log in to start chatting.", "চ্যাট শুরু করতে লগইন করুন।")}</p>
                  <Link href="/login" onClick={onClose} className={buttonClass({ className: "text-sm" })}>
                    {t("Log in", "লগ ইন")}
                  </Link>
                </>
              )}
            </div>
            {messages.map((message) => (
              <p
                key={message.id}
                className={`${BUBBLE} ${message.role === "USER" ? "self-end bg-primary text-white" : "bg-primary-soft text-primary-deep"}`}
              >
                <span className="sr-only">{message.role === "USER" ? t("You:", "আপনি:") : t("Assistant:", "সহায়ক:")} </span>
                {message.content}
              </p>
            ))}
            {pending && (
              <p className={`${BUBBLE} flex items-center gap-2 self-start bg-primary-soft text-muted`}>
                <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                {t("Writing a reply...", "উত্তর লেখা হচ্ছে...")}
              </p>
            )}
            {notice && (
              <p role="alert" className="rounded-card bg-danger-soft p-3 text-[13px] text-danger">
                {notice}
              </p>
            )}
            <div ref={end} />
          </div>
        </div>

        <form noValidate onSubmit={send} className="shrink-0 border-t border-border bg-white px-3.5 py-3">
          <div className="flex items-center gap-2">
            <input
              {...register("content")}
              autoComplete="off"
              maxLength={MAX_LENGTH}
              disabled={!signedIn}
              aria-label={t("Message", "বার্তা")}
              aria-invalid={error ? true : undefined}
              placeholder={signedIn ? t("Type your question...", "আপনার প্রশ্ন লিখুন...") : t("Log in to type", "লিখতে লগইন করুন")}
              className="h-11 min-w-0 flex-1 rounded-control border border-border bg-white px-3 text-base placeholder:text-[13px] placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            <button
              type="submit"
              aria-label={t("Send", "পাঠান")}
              disabled={!signedIn || pending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary text-white hover:bg-primary-deep disabled:cursor-not-allowed disabled:bg-muted-soft disabled:text-muted"
            >
              <LuSend className="h-5 w-5" aria-hidden />
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-1 text-xs text-danger">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
