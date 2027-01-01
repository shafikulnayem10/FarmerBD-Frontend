"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonClass } from "@/components/Button";
import { Input } from "@/components/FormFields";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export default function LoginPage() {
  const { status, user, error, login, logout, refresh } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const loggedIn = await login(String(form.get("email")), String(form.get("password")));
      router.push(ROLE_HOME[loggedIn.role]);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : t("Login failed", "লগইন হয়নি"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-6">
      <Logo size={64} />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("Login", "লগইন")}</h1>
        <LanguageToggle />
      </div>

      {status === "loading" && <p className="text-muted">{t("Checking your session...", "সেশন যাচাই হচ্ছে...")}</p>}

      {status === "error" && (
        <>
          <p className="text-danger">{error}</p>
          <Button onClick={refresh}>{t("Try again", "আবার চেষ্টা করুন")}</Button>
          <Button variant="secondary" onClick={logout}>{t("Log out", "লগ আউট")}</Button>
        </>
      )}

      {status === "authed" && user && (
        <>
          <p>
            {t("Logged in as", "লগইন আছেন:")} <strong>{user.fullName}</strong> ({user.role})
          </p>
          <Link href={ROLE_HOME[user.role]} className={buttonClass()}>
            {t("Open my page", "আমার পেজ খুলুন")}
          </Link>
          <Button variant="secondary" onClick={logout}>{t("Log out", "লগ আউট")}</Button>
        </>
      )}

      {status === "guest" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            label={t("Email", "ইমেইল")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
          <Input
            label={t("Password", "পাসওয়ার্ড")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          {message && (
            <p role="alert" className="text-danger">
              {message}
            </p>
          )}
          <Button type="submit" loading={busy}>
            {busy ? t("Please wait...", "অপেক্ষা করুন...") : t("Log in", "লগ ইন")}
          </Button>
        </form>
      )}
    </main>
  );
}