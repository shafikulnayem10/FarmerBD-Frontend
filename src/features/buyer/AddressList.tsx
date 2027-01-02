"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import type { DeliveryAddress } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";

const fullAddress = (address: DeliveryAddress) =>
  [address.addressLine, address.upazila, address.district].join(", ");

export function AddressList() {
  const { t } = useLanguage();
  const { data: addresses, loading, error, reload } = useApi<DeliveryAddress[]>("/buyers/me/addresses");
  const [selected, setSelected] = useState<DeliveryAddress | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function askDelete(address: DeliveryAddress) {
    setSelected(address);
    setDeleteError("");
    setOpen(true);
  }

  async function remove() {
    if (!selected) return;
    setBusy(true);
    setDeleteError("");
    try {
      await api.delete(`/buyers/me/addresses/${selected.id}`);
      setOpen(false);
      showToast({ title: t("Address deleted", "ঠিকানা মুছে ফেলা হয়েছে") });
      reload(); // the backend may have chosen a new default address
    } catch (reason) {
      setDeleteError(errorText(reason, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("Addresses", "ঠিকানা")}</h2>
        <Link
          href="/account/addresses/new"
          className="relative text-sm font-semibold text-primary after:absolute after:-inset-3"
        >
          + {t("Add", "যোগ করুন")}
        </Link>
      </div>

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && !addresses && (
        <SkeletonGroup label={t("Loading addresses...", "ঠিকানা লোড হচ্ছে...")}>
          <Skeleton className="h-[115px]" />
          <Skeleton className="h-[115px]" />
        </SkeletonGroup>
      )}

      {addresses?.length === 0 && (
        <p className="rounded-card border border-border bg-white p-6 text-center text-sm text-muted">
          {t("No saved address yet. Add one to get deliveries.", "এখনো কোনো ঠিকানা নেই। ডেলিভারি পেতে একটি যোগ করুন।")}
        </p>
      )}

      {addresses && addresses.length > 0 && (
        <ul className="flex flex-col gap-3">
          {addresses.map((address) => (
            <li key={address.id} className="flex flex-col gap-2 rounded-card border border-border bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 text-sm font-bold break-words">{address.label}</h3>
                {address.isDefault && <StatusBadge tone="primary">{t("DEFAULT", "ডিফল্ট")}</StatusBadge>}
              </div>
              <p className="text-sm break-words text-muted">{t(fullAddress(address), placeBn(fullAddress(address)))}</p>
              <div className="flex gap-2">
                <Link
                  href={`/account/addresses/${address.id}`}
                  aria-label={`${t("Edit", "সম্পাদনা")}: ${address.label}`}
                  className={buttonClass({ variant: "ghost", size: "small" })}
                >
                  {t("Edit", "সম্পাদনা")}
                </Link>
                <Button
                  variant="ghost"
                  size="small"
                  aria-label={`${t("Delete", "মুছুন")}: ${address.label}`}
                  onClick={() => askDelete(address)}
                >
                  {t("Delete", "মুছুন")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={open}
        title={t("Delete this address?", "এই ঠিকানাটি মুছবেন?")}
        message={selected ? fullAddress(selected) : ""}
        confirmLabel={t("Delete", "মুছুন")}
        danger
        busy={busy}
        error={deleteError}
        onConfirm={remove}
        onCancel={() => setOpen(false)}
      />
    </section>
  );
}
