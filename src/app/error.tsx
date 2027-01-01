"use client";

import { useEffect } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { StateScreen } from "@/components/StateScreen";
import { useLanguage } from "@/lib/language";

export default function ErrorPage({ error, retry }: Readonly<{ error: Error & { digest?: string }; retry: () => void }>) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const reference = error.digest ? ` ${t("Reference", "রেফারেন্স")}: ${error.digest}` : "";

  return (
    <StateScreen>
      <div role="alert">
        <EmptyState
          tone="danger"
          icon={<LuTriangleAlert aria-hidden />}
          title={t("Something went wrong", "কিছু একটা সমস্যা হয়েছে")}
          message={t("Please try again.", "আবার চেষ্টা করুন।") + reference}
          action={
            <Button className="min-w-45" onClick={() => retry()}>
              {t("Retry", "আবার চেষ্টা করুন")}
            </Button>
          }
        />
      </div>
    </StateScreen>
  );
}
