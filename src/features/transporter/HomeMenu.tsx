"use client";

import Link from "next/link";
import { LuChevronRight, LuGlobe, LuLock, LuMessageSquare, LuTruck } from "react-icons/lu";
import { Button } from "@/components/Button";
import { VEHICLES, type TransporterProfile } from "@/features/transporter/types";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

export function HomeMenu({ profile }: Readonly<{ profile: TransporterProfile }>) {
  const { t } = useLanguage();
  const { logout } = useAuth();

  const vehicle = VEHICLES[profile.vehicleType ?? ""];
  const summary = [vehicle && t(vehicle.en, vehicle.bn), profile.serviceDistricts?.map((name) => t(name, placeBn(name))).join(", ")].filter(Boolean).join(" · ");

  const items = [
    { href: "/", icon: LuGlobe, label: t("Website home", "ওয়েবসাইটের হোম") },
    {
      href: "/transporter/vehicle",
      icon: LuTruck,
      label: t("Vehicle profile", "গাড়ির প্রোফাইল"),
      note: summary || t("Not filled in yet", "এখনো পূরণ করা হয়নি"),
    },
    { href: "/assistant", icon: LuMessageSquare, label: t("Assistant chat", "সহকারী চ্যাট") },
    { href: "/transporter/password", icon: LuLock, label: t("Change password", "পাসওয়ার্ড বদলান") },
  ];

  return (
    <>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex min-h-[66px] items-center gap-3 rounded-card border border-border bg-white p-3 hover:border-primary"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
            <item.icon className="h-5 w-5" aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-semibold">{item.label}</span>
            {item.note && <span className="truncate text-xs text-muted">{item.note}</span>}
          </span>
          <LuChevronRight className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden />
        </Link>
      ))}
      <Button variant="secondary" onClick={logout}>
        {t("Log out", "লগ আউট")}
      </Button>
    </>
  );
}
