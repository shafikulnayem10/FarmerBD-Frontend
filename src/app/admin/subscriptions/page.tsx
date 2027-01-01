"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import { GrantPremiumDialog } from "@/features/admin/GrantPremiumDialog";
import { SUBSCRIPTION_SOURCES } from "@/features/admin/labels";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { useAdminList } from "@/features/admin/useAdminList";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface Subscription {
  id: string;
  farmName: string | null;
  plan: { name: string };
  source: string;
  status: string;
  durationDays: number;
  expiresAt: string | null;
}

const PATH = "/admin/subscriptions";

export default function AdminSubscriptionsPage() {
  const { t } = useLanguage();
  const { number, day } = useFormat();
  const list = useAdminList<Subscription>(PATH);
  const [granting, setGranting] = useState(false);
  const [revoking, setRevoking] = useState("");

  return (
    <>
      <div className="flex justify-end">
        <Button size="small" onClick={() => setGranting(true)}>{t("Grant Premium", "প্রিমিয়াম দিন")}</Button>
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No subscriptions yet", "এখনো কোনো সাবস্ক্রিপশন নেই")}
        columns={[
          { label: t("Farm", "খামার"), width: "w-[22%]", keepWords: true, cell: (row) => row.farmName || t("No farm name yet", "খামারের নাম নেই") },
          {
            label: t("Plan", "প্ল্যান"),
            width: "w-[22%]",
            keepWords: true,
            // A grant is attached to the 30-day plan whatever its length, so the plan name would be wrong.
            cell: (row) =>
              row.source === "ADMIN_GRANT"
                ? t(`Premium (${number(row.durationDays)} days)`, `প্রিমিয়াম (${number(row.durationDays)} দিন)`)
                : row.plan.name,
          },
          {
            label: t("Source", "উৎস"),
            width: "w-[15%]",
            keepWords: true,
            cell: ({ source }) => {
              const name = SUBSCRIPTION_SOURCES[source];
              return name ? t(name.en, name.bn) : source;
            },
          },
          { label: t("Ends", "শেষ"), width: "w-[13%]", keepWords: true, cell: (row) => (row.expiresAt ? day(row.expiresAt) : "—") },
          { label: t("Status", "অবস্থা"), width: "w-[14%]", cell: (row) => <CodeBadge status={row.status} /> },
          {
            label: t("Action", "করণীয়"),
            width: "w-[14%]",
            cell: (row) =>
              row.status === "ACTIVE" ? (
                <Button size="small" variant="secondary" onClick={() => setRevoking(row.id)}>{t("Revoke", "প্রত্যাহার")}</Button>
              ) : (
                "—"
              ),
          },
        ]}
      />
      {granting && <GrantPremiumDialog onDone={list.reload} onClose={() => setGranting(false)} />}
      {revoking && (
        <ReasonDialog
          done={t("Premium revoked", "প্রিমিয়াম প্রত্যাহার হয়েছে")}
          change={(reason) => api.patch(`${PATH}/${revoking}/revoke`, { reason })}
          onDone={list.reload}
          onClose={() => setRevoking("")}
        />
      )}
    </>
  );
}
