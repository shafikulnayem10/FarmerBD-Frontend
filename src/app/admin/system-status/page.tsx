"use client";

import { Button } from "@/components/Button";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

type State = "checking" | "up" | "down" | "unknown";

const COLORS: Record<State, string> = {
  checking: "text-muted",
  up: "text-primary",
  down: "text-danger",
  unknown: "text-muted",
};

export default function AdminSystemStatusPage() {
  const { t } = useLanguage();
  const server = useApi("/health");
  const database = useApi("/health/ready");
  const checking = server.loading || database.loading;

  let serverState: State = "checking";
  let databaseState: State = "checking";
  if (!checking) {
    serverState = server.error ? "down" : "up";
    // Only the API server can tell if the database answers.
    if (server.error) databaseState = "unknown";
    else databaseState = database.error ? "down" : "up";
  }

  function refresh() {
    server.reload();
    database.reload();
  }

  const names = { checking: t("Checking...", "দেখা হচ্ছে..."), unknown: t("Unknown", "জানা যায়নি") };
  const tiles = [
    {
      label: t("API server", "API সার্ভার"),
      state: serverState,
      name: { ...names, up: t("Online", "চালু"), down: t("Offline", "বন্ধ") }[serverState],
      path: "/api/health",
    },
    {
      label: t("Database", "ডেটাবেস"),
      state: databaseState,
      name: { ...names, up: t("Connected", "সংযুক্ত"), down: t("Not connected", "সংযুক্ত নয়") }[databaseState],
      path: "/api/health/ready",
    },
  ];

  return (
    <div className="flex flex-col items-start gap-4 md:items-center">
      <h2 className="text-xl font-bold">{t("Is FarmerBD running?", "FarmerBD কি ঠিকমতো চলছে?")}</h2>
      <div role="status" className="flex w-full flex-col gap-4 md:flex-row">
        {tiles.map((tile) => (
          <div key={tile.path} className="flex flex-col gap-1 rounded-card border border-border bg-white px-4 py-3.5 md:w-[300px]">
            <span className="text-sm text-muted">{tile.label}</span>
            <span className={`text-[22px] font-bold ${COLORS[tile.state]}`}>
              <span aria-hidden>● </span>
              {tile.name}
            </span>
            <span className="text-xs text-muted">GET {tile.path}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted">{t("Press Refresh to check again.", "আবার দেখতে রিফ্রেশ চাপুন।")}</p>
      <Button className="w-40" loading={checking} onClick={refresh}>{t("Refresh", "রিফ্রেশ")}</Button>
    </div>
  );
}
