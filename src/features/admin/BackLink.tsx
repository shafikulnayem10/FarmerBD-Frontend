"use client";

import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { useLanguage } from "@/lib/language";

export function BackLink({ href, label }: Readonly<{ href: string; label?: string }>) {
  const { t } = useLanguage();
  return (
    <div>
      <Link href={href} className={buttonClass({ variant: "ghost", size: "small" })}>← {label ?? t("Back", "ফিরুন")}</Link>
    </div>
  );
}
