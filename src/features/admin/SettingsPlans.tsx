"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input, Select, Textarea } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { fieldError, showServerErrors } from "@/features/admin/formErrors";
import { useFormat } from "@/features/admin/format";
import { TIERS } from "@/features/admin/labels";
import { planSchema } from "@/features/admin/settingsSchema";
import type { SubscriptionPlan } from "@/features/admin/settingsTypes";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function SettingsPlans() {
  const { t } = useLanguage();
  const { number } = useFormat();
  const list = useApi<SubscriptionPlan[]>("/admin/subscription-plans");
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);

  return (
    <>
      <DataTable
        list={list}
        emptyTitle={t("No plans yet", "এখনো কোনো প্ল্যান নেই")}
        columns={[
          {
            label: t("Code", "কোড"),
            width: "w-[31%]",
            cell: (plan) => (
              <span className="inline-flex flex-wrap items-center gap-2">
                {plan.code}
                {!plan.isActive && <CodeBadge status="INACTIVE" />}
              </span>
            ),
          },
          { label: t("Name", "নাম"), width: "w-[31%]", cell: (plan) => plan.name },
          { label: t("Price", "দাম"), width: "w-[14%]", cell: (plan) => `৳ ${number(plan.priceBdt, Number.isInteger(plan.priceBdt) ? 0 : 2)}` },
          { label: t("Days", "দিন"), width: "w-[10%]", cell: (plan) => (plan.durationDays ? number(plan.durationDays) : "—") },
          {
            label: t("Action", "করণীয়"),
            width: "w-[14%]",
            cell: (plan) => (
              <Button size="small" variant="secondary" onClick={() => setEditing(plan)}>{t("Edit", "সম্পাদনা")}</Button>
            ),
          },
        ]}
      />
      {editing && <EditPlanDialog plan={editing} onClose={() => setEditing(null)} onDone={list.reload} />}
    </>
  );
}

interface EditPlanDialogProps {
  plan: SubscriptionPlan;
  onClose: () => void;
  onDone: () => void;
}

/** The backend never changes the code or the tier of a plan, so those two are read only. */
function EditPlanDialog({ plan, onClose, onDone }: Readonly<EditPlanDialogProps>) {
  const { t } = useLanguage();
  const isFree = plan.tier === "FREE";
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(planSchema(t, isFree)),
    defaultValues: {
      name: plan.name,
      priceBdt: String(plan.priceBdt),
      durationDays: String(plan.durationDays ?? ""),
      features: plan.features.join("\n"),
      isActive: plan.isActive ? "yes" : "no",
    },
  });

  const save = handleSubmit(async (values) => {
    try {
      await api.patch(`/admin/subscription-plans/${plan.id}`, values);
      showToast({ title: t("Plan saved", "প্ল্যান সংরক্ষণ হয়েছে") });
      onDone();
      onClose();
    } catch (reason) {
      showServerErrors(setError, reason);
    }
  });

  return (
    <Modal open title={t("Subscription plan", "সাবস্ক্রিপশন প্ল্যান")} busy={isSubmitting} onClose={onClose}>
      <p className="text-sm text-muted">{t("Create or edit a plan.", "প্ল্যান তৈরি বা সম্পাদনা করুন।")}</p>
      <form onSubmit={save} noValidate className="flex flex-col gap-3">
        <div className="grid items-start gap-3 md:grid-cols-2">
          <Input label={t("Code", "কোড")} value={plan.code} disabled />
          <Input label={t("Tier", "স্তর")} value={t(TIERS[plan.tier].en, TIERS[plan.tier].bn)} disabled />
        </div>
        <Input label={t("Name", "নাম")} {...register("name")} error={errors.name?.message} />
        <div className="grid items-start gap-3 md:grid-cols-2">
          <Input label={t("Price (BDT)", "দাম (টাকা)")} inputMode="decimal" {...register("priceBdt")} error={errors.priceBdt?.message} />
          {isFree ? (
            <Input label={t("Duration (days)", "মেয়াদ (দিন)")} value="—" disabled />
          ) : (
            <Input
              label={t("Duration (days)", "মেয়াদ (দিন)")}
              inputMode="numeric"
              {...register("durationDays")}
              error={errors.durationDays?.message}
            />
          )}
        </div>
        <Textarea
          label={t("Features (one per line)", "সুবিধা (প্রতি লাইনে একটি)")}
          {...register("features")}
          error={fieldError(errors, "features")}
        />
        <Select label={t("Active", "চলমান")} {...register("isActive")}>
          <option value="yes">{t("Yes", "হ্যাঁ")}</option>
          <option value="no">{t("No", "না")}</option>
        </Select>
        {errors.root && <p role="alert" className="text-sm text-danger">{errors.root.message}</p>}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onClose}>{t("Cancel", "বাতিল")}</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>{t("Save", "সংরক্ষণ")}</Button>
        </div>
      </form>
    </Modal>
  );
}
