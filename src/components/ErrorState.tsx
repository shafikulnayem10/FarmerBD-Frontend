"use client";

import type { ReactNode } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { useLanguage } from "@/lib/language";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  children?: ReactNode;
}

export function ErrorState({ message, onRetry, children }: Readonly<ErrorStateProps>) {
  const { t } = useLanguage();
  const detail = message.replace(/^Something went wrong\.\s*/, "");
  const throttled = /too many/i.test(message);

  return (
    <div role="alert">
      <EmptyState
        tone={throttled ? "warning" : "danger"}
        icon={<LuTriangleAlert aria-hidden />}
        title={throttled ? t("Too many attempts", "অনেকবার চেষ্টা হয়েছে") : t("Something went wrong", "কিছু একটা সমস্যা হয়েছে")}
        message={throttled ? t("Try again in a minute.", "এক মিনিট পরে আবার চেষ্টা করুন।") : detail}
        action={
          <>
            <Button className="min-w-45" onClick={onRetry}>
              {throttled ? t("OK", "ঠিক আছে") : t("Retry", "আবার চেষ্টা করুন")}
            </Button>
            {children}
          </>
        }
      />
    </div>
  );
}
