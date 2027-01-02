"use client";

import { useState } from "react";
import { LuLoaderCircle, LuTruck } from "react-icons/lu";
import { Button } from "@/components/Button";
import { showToast } from "@/components/Toast";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface AvailabilityCardProps {
  available: boolean;
  onChange: (availability: "AVAILABLE" | "UNAVAILABLE") => void;
}

export function AvailabilityCard({ available, onChange }: Readonly<AvailabilityCardProps>) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    const next = available ? "UNAVAILABLE" : "AVAILABLE";
    setBusy(true);
    setError("");
    try {
      await api.patch("/transporters/me/availability", { availability: next });
      onChange(next);
      showToast({
        title: available ? t("You are now unavailable", "আপনি এখন কাজ নিচ্ছেন না") : t("You are now available", "আপনি এখন কাজ নিতে প্রস্তুত"),
      });
    } catch (reason) {
      setError((reason as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  const Icon = busy ? LuLoaderCircle : LuTruck;

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={available}
        aria-label={t("Available for jobs", "কাজের জন্য প্রস্তুত")}
        aria-busy={busy || undefined}
        disabled={busy}
        onClick={toggle}
        className={`flex min-h-36 flex-col items-center justify-center gap-2 rounded-panel p-4 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          available ? "bg-primary text-white" : "border border-border bg-muted-soft text-muted"
        }`}
      >
        <Icon className={`h-9 w-9 ${busy ? "animate-spin" : ""}`} aria-hidden />
        <span className="text-2xl font-bold">
          {available ? t("You are AVAILABLE", "আপনি প্রস্তুত আছেন") : t("You are UNAVAILABLE", "আপনি প্রস্তুত নেই")}
        </span>
        <span className="text-sm">
          {available ? t("Tap to go unavailable", "কাজ বন্ধ রাখতে চাপুন") : t("Tap to start receiving jobs", "কাজ পেতে চাপুন")}
        </span>
      </button>
      {!available && (
        <Button loading={busy} onClick={toggle}>
          {t("Go available", "কাজ শুরু করুন")}
        </Button>
      )}
      {error && (
        <p role="alert" className="rounded-control bg-danger-soft px-3 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );
}
