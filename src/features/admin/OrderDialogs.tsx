"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { Skeleton } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import type { AdminOrder, AvailableDriver } from "@/features/admin/dashboardTypes";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const VEHICLES: Record<string, { en: string; bn: string }> = {
  PICKUP: { en: "PICKUP", bn: "পিকআপ" },
  TRUCK: { en: "TRUCK", bn: "ট্রাক" },
  COVERED_VAN: { en: "COVERED VAN", bn: "কাভার্ড ভ্যান" },
};

interface DialogProps {
  order: AdminOrder;
  onClose: () => void;
  onDone: () => void;
}

/** Runs one change, then closes the dialog. The server message stays in the dialog if it fails. */
function useSave({ onClose, onDone }: Pick<DialogProps, "onClose" | "onDone">) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(change: () => Promise<unknown>, done: string) {
    setBusy(true);
    setError("");
    try {
      await change();
      showToast({ title: done });
      onDone();
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("Something went wrong", "কিছু একটা সমস্যা হয়েছে"));
      setBusy(false);
    }
  }

  return { busy, error, setError, save };
}

export function AssignTransporterDialog({ order, onClose, onDone }: Readonly<DialogProps>) {
  const { t } = useLanguage();
  const { busy, error, save } = useSave({ onClose, onDone });
  const district = encodeURIComponent(order.pickupDistrict);
  const drivers = useApi<AvailableDriver[]>(
    `/admin/transporters?verificationStatus=VERIFIED&availability=AVAILABLE&district=${district}&limit=50`,
  );

  const assign = (transporterId: string) =>
    save(
      () => api.patch(`/admin/orders/${order.id}/assign-transporter`, { transporterId }),
      t("Transporter assigned", "পরিবহনকারী বরাদ্দ হয়েছে"),
    );

  return (
    <Modal open title={t("Assign transporter", "পরিবহনকারী বরাদ্দ")} busy={busy} onClose={onClose}>
      <p className="text-sm text-muted">
        {t(
          `Verified and available drivers in ${order.pickupDistrict}.`,
          `${order.pickupDistrict} জেলার যাচাইকৃত ও সক্রিয় চালক।`,
        )}
      </p>
      {drivers.error && (
        <div className="flex flex-col items-start gap-2">
          <p role="alert" className="text-sm text-danger">{drivers.error}</p>
          <Button size="small" variant="secondary" onClick={drivers.reload}>{t("Retry", "আবার চেষ্টা করুন")}</Button>
        </div>
      )}
      {!drivers.data && !drivers.error && <Skeleton className="h-14 animate-pulse" />}
      {drivers.data?.length === 0 && (
        <p className="py-4 text-center text-sm text-muted">
          {t("No driver is available in this district.", "এই জেলায় কোনো সক্রিয় চালক নেই।")}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {drivers.data?.map((driver, index) => {
          const vehicle = VEHICLES[driver.vehicleType];
          return (
            <li key={driver.id} className="flex items-center gap-2 rounded-card border border-border p-3">
              <span className="min-w-0 flex-1 text-sm font-semibold">
                {driver.fullName} · {vehicle ? t(vehicle.en, vehicle.bn) : driver.vehicleType}
              </span>
              <Button size="small" variant={index === 0 ? "primary" : "secondary"} disabled={busy} onClick={() => assign(driver.id)}>
                {t("Assign", "বরাদ্দ দিন")}
              </Button>
            </li>
          );
        })}
      </ul>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button variant="ghost" disabled={busy} onClick={onClose}>{t("Cancel", "বাতিল")}</Button>
    </Modal>
  );
}

export function RecordRefundDialog({ order, onClose, onDone }: Readonly<DialogProps>) {
  const { t } = useLanguage();
  const { busy, error, setError, save } = useSave({ onClose, onDone });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const refundRef = String(new FormData(event.currentTarget).get("refundRef")).trim();
    if (!refundRef) return setError(t("Enter the refund reference.", "রিফান্ড রেফারেন্স লিখুন।"));
    return save(
      () => api.post(`/admin/orders/${order.id}/refund`, { refundRef }),
      t("Refund recorded", "রিফান্ড নথিভুক্ত হয়েছে"),
    );
  }

  return (
    <Modal open title={t("Record refund", "রিফান্ড নথিভুক্ত")} busy={busy} onClose={onClose}>
      <p className="text-sm text-muted">
        {t(
          "Refund in the Stripe test dashboard first, then record it here.",
          "আগে Stripe টেস্ট ড্যাশবোর্ডে রিফান্ড করুন, তারপর এখানে নথিভুক্ত করুন।",
        )}
      </p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <Input
          label={t("Gateway refund reference", "গেটওয়ে রিফান্ড রেফারেন্স")}
          name="refundRef"
          placeholder="re_..."
          maxLength={100}
          autoComplete="off"
          error={error}
        />
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={busy} onClick={onClose}>{t("Cancel", "বাতিল")}</Button>
          <Button type="submit" className="flex-1" loading={busy}>{t("Save refund", "রিফান্ড সংরক্ষণ")}</Button>
        </div>
      </form>
    </Modal>
  );
}
