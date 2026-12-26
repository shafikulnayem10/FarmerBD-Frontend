"use client";

// Temporary page to test login. The real design comes with issue #2.
import { useState } from "react";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { status, user, error, login, logout, refresh } = useAuth();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await login(String(form.get("email")), String(form.get("password")));
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  const input = "rounded-control border border-border bg-white px-3 py-2";
  const button = "rounded-control bg-primary px-4 py-2 font-semibold text-white disabled:opacity-60";

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Login</h1>

      {status === "loading" && <p className="text-muted">Checking your session...</p>}

      {status === "error" && (
        <>
          <p className="text-danger">{error}</p>
          <button className={button} onClick={refresh}>Try again</button>
          <button className={button} onClick={logout}>Log out</button>
        </>
      )}

      {status === "authed" && user && (
        <>
          <p>
            Logged in as <strong>{user.fullName}</strong> ({user.role})
          </p>
          <button className={button} onClick={logout}>Log out</button>
        </>
      )}

      {status === "guest" && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            Email
            <input className={input} name="email" type="email" autoComplete="email" required />
          </label>
          <label className="flex flex-col gap-1">
            Password
            <input className={input} name="password" type="password" autoComplete="current-password" required />
          </label>
          {message && <p className="text-danger">{message}</p>}
          <button className={button} type="submit" disabled={busy}>
            {busy ? "Please wait..." : "Log in"}
          </button>
        </form>
      )}
    </main>
  );
}