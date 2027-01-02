"use client";

import { LuPhone } from "react-icons/lu";
import type { Stop } from "@/features/transporter/deliveries";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

/** Where to pick up or drop the goods, with the phone number. Only for an active job. */
export function StopCard({ label, stop }: Readonly<{ label: string; stop: Stop }>) {
  const { t } = useLanguage();

  return (
    <section className="flex flex-col gap-1 rounded-card border border-border bg-white p-3">
      <h2 className="text-xs uppercase text-muted">{label}</h2>
      {stop.name && <p className="break-words text-sm font-semibold">{stop.name}</p>}
      <p className="break-words text-sm text-muted">{stop.address ? t(stop.address, placeBn(stop.address)) : "—"}</p>
      {stop.phone && (
        <a href={`tel:${stop.phone}`} className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-primary hover:underline">
          <LuPhone className="h-4 w-4" aria-hidden />
          {t("Call", "কল করুন")} {stop.phone}
        </a>
      )}
    </section>
  );
}
