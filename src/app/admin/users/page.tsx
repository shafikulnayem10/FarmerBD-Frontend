"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/FormFields";
import { showToast } from "@/components/Toast";
import type { AdminUser } from "@/features/admin/accountTypes";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { ROLES, STATUSES } from "@/features/admin/labels";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { useAdminList } from "@/features/admin/useAdminList";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useDebounce } from "@/lib/useDebounce";

export default function AdminUsersPage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("");
  const [busyId, setBusyId] = useState("");
  const [suspending, setSuspending] = useState<AdminUser | null>(null);
  const list = useAdminList<AdminUser>("/admin/users", { search: useDebounce(search).trim(), status, role });

  async function reactivate(user: AdminUser) {
    setBusyId(user.id);
    try {
      await api.patch(`/admin/users/${user.id}/status`, { status: "ACTIVE" });
      showToast({ title: t("User reactivated", "ব্যবহারকারী আবার চালু হয়েছে") });
      list.reload();
    } catch (reason) {
      showToast({ kind: "error", title: (reason as ApiError).message });
    } finally {
      setBusyId("");
    }
  }

  function action(user: AdminUser) {
    if (user.role === "ADMIN") return "—"; // the backend never suspends an admin
    if (user.status === "SUSPENDED") {
      return (
        <Button size="small" loading={busyId === user.id} onClick={() => reactivate(user)}>
          {t("Reactivate", "আবার চালু করুন")}
        </Button>
      );
    }
    return (
      <Button size="small" variant="secondary" onClick={() => setSuspending(user)}>{t("Suspend", "স্থগিত করুন")}</Button>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3 md:gap-3">
        <Input
          type="search"
          label={t("Search", "খুঁজুন")}
          placeholder={t("Name, email or phone", "নাম, ইমেইল বা ফোন")}
          maxLength={100}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select label={t("Status", "অবস্থা")} value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">{t("All statuses", "সব অবস্থা")}</option>
          {["ACTIVE", "SUSPENDED"].map((value) => (
            <option key={value} value={value}>{t(STATUSES[value].en, STATUSES[value].bn)}</option>
          ))}
        </Select>
        <Select label={t("Role", "ভূমিকা")} value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">{t("All roles", "সব ভূমিকা")}</option>
          {Object.entries(ROLES).map(([value, name]) => <option key={value} value={value}>{t(name.en, name.bn)}</option>)}
        </Select>
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No users found", "কোনো ব্যবহারকারী পাওয়া যায়নি")}
        emptyMessage={t("Try another search or filter.", "অন্য কিছু খুঁজুন বা ফিল্টার বদলান।")}
        columns={[
          { label: t("Name", "নাম"), width: "w-[27%]", cell: (user) => user.fullName },
          { label: t("Email", "ইমেইল"), width: "w-[28%]", cell: (user) => user.email },
          {
            label: t("Role", "ভূমিকা"),
            width: "w-[15%]",
            cell: (user) => <span className="whitespace-nowrap">{t(ROLES[user.role].en, ROLES[user.role].bn)}</span>,
          },
          { label: t("Status", "অবস্থা"), width: "w-[14%]", cell: (user) => <CodeBadge status={user.status} /> },
          { label: t("Action", "করণীয়"), width: "w-[16%]", cell: action },
        ]}
      />
      {suspending && (
        <ReasonDialog
          done={t("User suspended", "ব্যবহারকারী স্থগিত হয়েছে")}
          change={(reason) => api.patch(`/admin/users/${suspending.id}/status`, { status: "SUSPENDED", reason })}
          onDone={list.reload}
          onClose={() => setSuspending(null)}
        />
      )}
    </>
  );
}
