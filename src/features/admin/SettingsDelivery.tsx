"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { showServerErrors } from "@/features/admin/formErrors";
import { deliverySettingsSchema } from "@/features/admin/settingsSchema";
import type { DeliverySettings } from "@/features/admin/settingsTypes";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function SettingsDelivery() {
  const { t } = useLanguage();
  const { data, error, reload } = useApi<DeliverySettings>("/admin/delivery-settings");

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </SkeletonGroup>
    );
  }
  return <DeliveryForm saved={data} />;
}

const toText = (settings: DeliverySettings) => ({
  mileageKmPerLiter: String(settings.mileageKmPerLiter),
  operatingFactor: String(settings.operatingFactor),
  roadDistanceFactor: String(settings.roadDistanceFactor),
  baseFare: String(settings.baseFare),
  minFare: String(settings.minFare),
});

function DeliveryForm({ saved }: Readonly<{ saved: DeliverySettings }>) {
  const { t } = useLanguage();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(deliverySettingsSchema(t)),
    defaultValues: toText(saved),
  });

  const save = handleSubmit(async (values) => {
    try {
      const result = await api.patch<DeliverySettings>("/admin/delivery-settings", values);
      reset(toText(result.data));
      showToast({ title: t("Settings saved", "সেটিংস সংরক্ষণ হয়েছে") });
    } catch (reason) {
      showServerErrors(setError, reason);
    }
  });

  const field = (name: keyof DeliverySettings) => ({
    ...register(name),
    inputMode: "decimal" as const,
    error: errors[name]?.message,
  });

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-4">
      <div className="grid items-start gap-4 md:grid-cols-3 md:gap-3">
        <Input label={t("Mileage (km per liter)", "মাইলেজ (লিটারে কিমি)")} {...field("mileageKmPerLiter")} />
        <Input label={t("Operating factor", "পরিচালন গুণক")} {...field("operatingFactor")} />
        <Input label={t("Road distance factor", "সড়ক দূরত্ব গুণক")} {...field("roadDistanceFactor")} />
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2 md:gap-3">
        <Input label={t("Base fare (৳)", "মূল ভাড়া (৳)")} {...field("baseFare")} />
        <Input label={t("Minimum fare (৳)", "সর্বনিম্ন ভাড়া (৳)")} {...field("minFare")} />
      </div>
      {errors.root && <p role="alert" className="text-sm text-danger">{errors.root.message}</p>}
      <Button type="submit" className="self-start" loading={isSubmitting}>{t("Save settings", "সেটিংস সংরক্ষণ")}</Button>
    </form>
  );
}
