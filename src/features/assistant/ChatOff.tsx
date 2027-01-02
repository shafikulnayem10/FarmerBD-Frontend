"use client";

import { LuMessageSquare } from "react-icons/lu";
import { EmptyState } from "@/components/EmptyState";
import { useLanguage } from "@/lib/language";

export function ChatOff() {
  const { t } = useLanguage();

  return (
    <EmptyState
      tone="warning"
      icon={<LuMessageSquare aria-hidden />}
      title={t("Assistant is turned off", "সহায়ক এখন বন্ধ আছে")}
      message={t("Please try again later.", "পরে আবার চেষ্টা করুন।")}
    />
  );
}
