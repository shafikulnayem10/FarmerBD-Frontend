"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LuMessageSquareText, LuX } from "react-icons/lu";
import { AssistantPopup } from "@/features/assistant/AssistantPopup";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const ACTION_BAR_PAGES = /^\/(farmer\/(products|orders\/[^/]+|profile)|transporter\/vehicle)(\/|$)/;

export function FloatingAssistant() {
  const { status, user } = useAuth();
  const { lang, t } = useLanguage();
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [openedAt, setOpenedAt] = useState<Date | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const ready = status === "guest" || status === "authed";
  if (!ready || pathname.startsWith("/assistant")) return null;

  const raised = ACTION_BAR_PAGES.test(pathname);

  function toggle() {
    if (!openedAt) setOpenedAt(new Date());
    setOpenOn(open ? null : pathname);
  }

  const time = openedAt?.toLocaleTimeString(lang === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });

  return (
    <>
      <AssistantPopup key={user?.id ?? "guest"} open={open} time={time ?? ""} signedIn={Boolean(user)} raised={raised} onClose={() => setOpenOn(null)} />
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? t("Close assistant", "সহায়ক বন্ধ করুন") : t("Open assistant", "সহায়ক খুলুন")}
        className={`fixed ${raised ? "bottom-36" : "bottom-19"} right-3.5 z-30 flex h-13.5 w-13.5 items-center justify-center rounded-full bg-primary text-white shadow-[0_8px_20px_rgba(15,26,8,0.3)] hover:bg-primary-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:bottom-7 md:right-7 md:h-16 md:w-16`}
      >
        {open ? <LuX className="h-6 w-6" aria-hidden /> : <LuMessageSquareText className="h-6 w-6 md:h-7 md:w-7" aria-hidden />}
      </button>
    </>
  );
}
