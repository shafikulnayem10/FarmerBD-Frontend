"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/Button";
import { Input, Select, Textarea } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { showToast } from "@/components/Toast";
import type { AdminFarmer } from "@/features/admin/accountTypes";
import { showServerErrors } from "@/features/admin/formErrors";
import { PAGE_SIZE } from "@/features/admin/useAdminList";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

/** The same rules as the backend's GrantSubscriptionDto. */
function grantSchema(t: (en: string, bn: string) => string) {
  return z.object({
    farmerId: z.string().min(1, t("Select a farmer", "কৃষক বাছাই করুন")),
    days: z
      .string()
      .trim()
      .refine((value) => /^\d{1,3}$/.test(value) && Number(value) >= 1 && Number(value) <= 365, t("Enter 1 to 365", "১ থেকে ৩৬৫ লিখুন"))
      .transform(Number),
    reason: z.string().trim().min(1, t("Write a reason.", "কারণ লিখুন।")).max(500),
  });
}

/** Every farmer, for the list in the form. The backend sends 50 at a time. */
function useFarmers() {
  const [farmers, setFarmers] = useState<AdminFarmer[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const all: AdminFarmer[] = [];
      for (let page = 1, pages = 1; page <= pages && active; page += 1) {
        const { data, meta } = await api.get<AdminFarmer[]>(`/admin/farmers?page=${page}&limit=${PAGE_SIZE}`);
        all.push(...data);
        pages = meta?.totalPages ?? 1;
      }
      if (active) setFarmers(all);
    }
    load().catch((reason: Error) => active && setError(reason.message));
    return () => {
      active = false;
    };
  }, []);

  return { farmers, error };
}

export function GrantPremiumDialog({ onDone, onClose }: Readonly<{ onDone: () => void; onClose: () => void }>) {
  const { t } = useLanguage();
  const { farmers, error } = useFarmers();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(grantSchema(t)),
    defaultValues: { farmerId: "", days: "30", reason: "" },
  });

  const grant = handleSubmit(async (values) => {
    try {
      await api.post("/admin/subscriptions/grant", values);
      showToast({ title: t("Premium granted", "প্রিমিয়াম দেওয়া হয়েছে") });
      onDone();
      onClose();
    } catch (reason) {
      showServerErrors(setError, reason);
    }
  });

  return (
    <Modal open title={t("Grant Premium", "প্রিমিয়াম দিন")} busy={isSubmitting} onClose={onClose}>
      <p className="text-sm text-muted">{t("Give a farmer Premium without payment.", "পেমেন্ট ছাড়াই একজন কৃষককে প্রিমিয়াম দিন।")}</p>
      <form onSubmit={grant} noValidate className="flex flex-col gap-3">
        <Select label={t("Farmer", "কৃষক")} {...register("farmerId")} error={error || errors.farmerId?.message}>
          <option value="">{farmers || error ? t("Select", "বাছাই করুন") : t("Loading...", "লোড হচ্ছে...")}</option>
          {farmers?.map((farmer) => (
            <option key={farmer.id} value={farmer.id}>{farmer.farmName ? `${farmer.farmName} · ${farmer.fullName}` : farmer.fullName}</option>
          ))}
        </Select>
        <Input label={t("Days", "দিন")} inputMode="numeric" {...register("days")} error={errors.days?.message} />
        <Textarea
          label={t("Reason (required)", "কারণ (আবশ্যক)")}
          placeholder={t("Why grant Premium?", "কেন প্রিমিয়াম দিচ্ছেন?")}
          maxLength={500}
          {...register("reason")}
          error={errors.reason?.message}
        />
        {errors.root && <p role="alert" className="text-sm text-danger">{errors.root.message}</p>}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onClose}>{t("Cancel", "বাতিল")}</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>{t("Grant", "দিন")}</Button>
        </div>
      </form>
    </Modal>
  );
}
