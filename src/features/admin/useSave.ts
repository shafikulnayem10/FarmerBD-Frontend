"use client";

import { useState } from "react";
import { showToast } from "@/components/Toast";
import { useLanguage } from "@/lib/language";

/** Runs one change and shows a toast when it worked. `error` holds the server message when it did not. */
export function useSave() {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save<T>(change: () => Promise<T>, done: string | ((answer: T) => string)) {
    setBusy(true);
    setError("");
    try {
      const answer = await change();
      showToast({ title: typeof done === "string" ? done : done(answer) });
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("Something went wrong", "কিছু একটা সমস্যা হয়েছে"));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, setError, save };
}
