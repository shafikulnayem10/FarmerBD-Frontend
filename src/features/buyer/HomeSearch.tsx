"use client";

import Form from "next/form";
import { LuArrowRight } from "react-icons/lu";
import { useLanguage } from "@/lib/language";


export function HomeSearch() {
  const { t } = useLanguage();

  return (
    <Form action="/marketplace" className="flex items-end gap-2">
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">
        {t("Search", "খুঁজুন")}
        <input
          type="search"
          name="search"
          maxLength={100}
          placeholder={t("Search rice, mango, potato…", "চাল, আম, আলু খুঁজুন…")}
          className="min-h-11 w-full rounded-control border border-border bg-white px-3 text-base font-normal"
        />
      </label>
      <button
        type="submit"
        aria-label={t("Search the marketplace", "মার্কেটপ্লেসে খুঁজুন")}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary text-white hover:bg-primary-deep"
      >
        <LuArrowRight className="h-5 w-5" aria-hidden />
      </button>
    </Form>
  );
}