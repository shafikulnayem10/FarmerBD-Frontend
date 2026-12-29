"use client";

// Temporary page to test login. The real design comes with issue #2.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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

  const input = "rounded-control border border-border bg-white px-3 py-2";
  const button = "rounded-control bg-primary px-4 py-2 font-semibold text-white disabled:opacity-60";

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
          <button className={button} onClick={refresh}>{t("Try again", "আবার চেষ্টা করুন")}</button>
          <button className={button} onClick={logout}>{t("Log out", "লগ আউট")}</button>
        </>
      )}

      {status === "authed" && user && (
        <>
          <p>
            {t("Logged in as", "লগইন আছেন:")} <strong>{user.fullName}</strong> ({user.role})
          </p>
          <Link href={ROLE_HOME[user.role]} className={`${button} text-center`}>
            {t("Open my page", "আমার পেজ খুলুন")}
          </Link>
          <button className={button} onClick={logout}>{t("Log out", "লগ আউট")}</button>
        </>
      )}

      {status === "guest" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            {t("Email", "ইমেইল")}
            <input className={input} name="email" type="email" autoComplete="email" required />
          </label>
          <label className="flex flex-col gap-1">
            {t("Password", "পাসওয়ার্ড")}
            <input className={input} name="password" type="password" autoComplete="current-password" required />
          </label>
          {message && <p className="text-danger">{message}</p>}
          <button className={button} type="submit" disabled={busy}>
            {busy ? t("Please wait...", "অপেক্ষা করুন...") : t("Log in", "লগ ইন")}
          </button>
        </form>
      )}
    </main>
  );
}