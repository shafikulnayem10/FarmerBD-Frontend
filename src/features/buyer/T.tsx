"use client";

import { useLanguage } from "@/lib/language";

export function T({ en, bn }: Readonly<{ en: string; bn: string }>) {
  const { t } = useLanguage();
  return t(en, bn);
}