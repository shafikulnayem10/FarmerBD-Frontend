"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLanguage } from "@/lib/language";


export function RefreshButton() {
  const { t } = useLanguage();
  const router = useRouter();
  const [busy, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => startTransition(() => router.refresh())}
      className="min-h-11 rounded-control bg-primary px-5 font-semibold text-white hover:bg-primary-deep disabled:opacity-60"
    >
      {busy ? t("Please wait...", "অপেক্ষা করুন...") : t("Try again", "আবার চেষ্টা করুন")}
    </button>
  );
}