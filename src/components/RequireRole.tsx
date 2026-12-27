"use client";

// Lets only one role see the pages inside it. The backend checks the role again on every request.
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import type { Role } from "@/types/api";

export function RequireRole({ role, children }: Readonly<{ role: Role; children: React.ReactNode }>) {
  const { status, user, error, logout, refresh } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (status === "guest") router.replace("/login");
  }, [status, router]);

  const box = "mx-auto flex max-w-sm flex-col items-center gap-3 p-6 text-center";
  const button = "rounded-control bg-primary px-4 py-3 font-semibold text-white";

  if (status === "error") {
    return (
      <main className={box}>
        <p className="text-danger">{error}</p>
        <button className={button} onClick={refresh}>{t("Try again", "আবার চেষ্টা করুন")}</button>
      </main>
    );
  }

  if (status !== "authed" || !user) {
    return <main className={box}>{t("Checking your session...", "সেশন যাচাই হচ্ছে...")}</main>;
  }

  if (user.role !== role) {
    return (
      <main className={box}>
        <p>{t("This page is not for your account.", "এই পেজটি আপনার অ্যাকাউন্টের জন্য নয়।")}</p>
        <button className={button} onClick={logout}>{t("Log out", "লগ আউট")}</button>
      </main>
    );
  }

  return children;
}