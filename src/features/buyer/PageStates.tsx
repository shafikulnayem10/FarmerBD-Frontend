"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuSearchX } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { useLanguage } from "@/lib/language";

export function ServerError({ message }: Readonly<{ message: string }>) {
  const router = useRouter();
  return <ErrorState message={message} onRetry={() => router.refresh()} />;
}

export function NotFoundMessage({ title }: Readonly<{ title: { en: string; bn: string } }>) {
  const { t } = useLanguage();
  return (
    <EmptyState
      icon={<LuSearchX aria-hidden />}
      title={t(title.en, title.bn)}
      message={t("It may have been removed.", "এটি হয়তো সরিয়ে ফেলা হয়েছে।")}
      action={
        <Link href="/marketplace" className={buttonClass()}>
          {t("Browse marketplace", "মার্কেটপ্লেস দেখুন")}
        </Link>
      }
    />
  );
}