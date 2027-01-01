"use client";

import Link from "next/link";
import { LuChevronLeft, LuTriangleAlert } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNavbar } from "@/components/SiteNavbar";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export function AuthAlert({ tone = "danger", children }: Readonly<{ tone?: "danger" | "warning"; children: React.ReactNode }>) {
  const look = tone === "danger" ? { box: "bg-danger-soft", icon: "text-danger" } : { box: "bg-warning-soft", icon: "text-warning" };
  return (
    <p role="alert" className={`flex gap-2 rounded-control p-3 text-sm font-medium ${look.box}`}>
      <LuTriangleAlert className={`h-[18px] w-[18px] shrink-0 ${look.icon}`} aria-hidden />
      {children}
    </p>
  );
}

export function SwitchLink({ text, href, label }: Readonly<{ text: string; href: string; label: string }>) {
  return (
    <p className="flex flex-wrap justify-center gap-x-1.5 py-1 text-[13px] text-muted">
      {text}
      <Link href={href} className="relative inline-block font-bold text-primary after:absolute after:-inset-x-1 after:-inset-y-3">
        {label}
      </Link>
    </p>
  );
}

interface AuthShellProps {
  title: string;
  heading: [string, string];
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, heading, subtitle, children }: Readonly<AuthShellProps>) {
  const { status, user, error, logout, refresh } = useAuth();
  const { t } = useLanguage();
  const roleNames = {
    FARMER: t("Farmer", "কৃষক"),
    BUYER: t("Buyer", "ক্রেতা"),
    TRANSPORTER: t("Transporter", "পরিবহনকারী"),
    ADMIN: t("Admin", "অ্যাডমিন"),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar className="hidden md:block" />
      <header className="flex h-14 items-center gap-2 border-b border-border bg-white px-3 md:hidden">
        <Logo />
        <Link href="/" aria-label={t("Back to home", "হোমে ফিরে যান")} className="flex h-11 w-11 shrink-0 items-center justify-center">
          <LuChevronLeft className="h-[22px] w-[22px]" aria-hidden />
        </Link>
        <p className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</p>
        <LanguageToggle />
      </header>

      <main className="flex-1 bg-primary-soft px-4 py-5 md:py-7">
        <div className="mx-auto flex w-full max-w-[430px] flex-col gap-3.5 rounded-panel border border-border bg-white p-5 md:p-8 md:shadow-lg">
          <h1 className="text-center text-[28px] font-bold text-primary-deep">
            {heading[0]}
            <span className="text-primary">{heading[1]}</span>
          </h1>
          <p className="text-center text-[13px] text-muted">{subtitle}</p>

          {status === "loading" && (
            <SkeletonGroup label={t("Checking your session...", "সেশন যাচাই হচ্ছে...")} className="flex flex-col gap-3">
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
            </SkeletonGroup>
          )}

          {status === "error" && (
            <>
              <AuthAlert>{t(error ?? "", "সার্ভারের সাথে যোগাযোগ হচ্ছে না। আবার চেষ্টা করুন।")}</AuthAlert>
              <Button onClick={refresh}>{t("Try again", "আবার চেষ্টা করুন")}</Button>
              <Button variant="secondary" onClick={logout}>{t("Log out", "লগ আউট")}</Button>
            </>
          )}

          {status === "authed" && user && (
            <>
              <p className="text-center text-sm">
                {t("Logged in as", "লগইন আছেন:")} <strong>{user.fullName}</strong> ({roleNames[user.role]})
              </p>
              <Link href={ROLE_HOME[user.role]} className={buttonClass()}>
                {t("Open my page", "আমার পেজ খুলুন")}
              </Link>
              <Button variant="secondary" onClick={logout}>{t("Log out", "লগ আউট")}</Button>
            </>
          )}

          {status === "guest" && children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
