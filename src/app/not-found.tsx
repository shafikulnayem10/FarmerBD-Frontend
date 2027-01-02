"use client";

import Link from "next/link";
import { LuSearch } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { StateScreen } from "@/components/StateScreen";
import { useLanguage } from "@/lib/language";

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <StateScreen>
      <h1 className="sr-only">{t("Page not found", "পেজটি পাওয়া যায়নি")}</h1>
      <EmptyState
        tone="warning"
        icon={<LuSearch aria-hidden />}
        title={t("Page not found", "পেজটি পাওয়া যায়নি")}
        message={t("This page does not exist or is no longer available.", "পেজটি নেই বা আর পাওয়া যাচ্ছে না।")}
        action={
          <Link href="/marketplace" className={buttonClass({ className: "min-w-45" })}>
            {t("Go to marketplace", "মার্কেটপ্লেসে যান")}
          </Link>
        }
      />
    </StateScreen>
  );
}
