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

  return (
    <div role="alert">
      <EmptyState
        tone="danger"
        icon={<LuTriangleAlert aria-hidden />}
        title={t("Something went wrong", "কিছু একটা সমস্যা হয়েছে")}
        message={detail}
        action={
          <>
            <Button className="min-w-45" onClick={onRetry}>
              {t("Retry", "আবার চেষ্টা করুন")}
            </Button>
            {children}
          </>
        }
      />
    </div>
  );
}
