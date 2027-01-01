"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/FormFields";
import { Pagination } from "@/components/Pagination";
import { showToast } from "@/components/Toast";
import { DataTable } from "@/features/admin/DataTable";
import { showServerErrors } from "@/features/admin/formErrors";
import { todayInDhaka, useFormat } from "@/features/admin/format";
import { FUELS } from "@/features/admin/labels";
import { fuelPriceSchema } from "@/features/admin/settingsSchema";
import type { FuelPrice } from "@/features/admin/settingsTypes";
import { useAdminList } from "@/features/admin/useAdminList";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

export function SettingsFuelPrice() {
  const { t } = useLanguage();
  const { money, date } = useFormat();
  const { setPage, ...list } = useAdminList<FuelPrice>("/admin/fuel-prices");
  const fuelName = (code: string) => (FUELS[code] ? t(FUELS[code].en, FUELS[code].bn) : code);

  // Newest first, so if nothing on page 1 has started yet, no price is in use today.
  const noPrice = !list.error && list.page === 1 && list.data?.every((price) => price.effectiveFrom > todayInDhaka());

  return (
    <>
      {noPrice && (
        <p className="flex items-start gap-2 rounded-control bg-warning-soft p-3 text-sm font-medium">
          <LuTriangleAlert className="h-[18px] w-[18px] shrink-0 text-warning" aria-hidden />
          {t(
            "Delivery fees can’t be calculated until a diesel price is set.",
            "ডিজেলের দাম সেট না করা পর্যন্ত ডেলিভারি ফি হিসাব করা যাবে না।",
          )}
        </p>
      )}
      <FuelPriceForm onDone={list.reload} />
      <DataTable
        list={list}
        emptyTitle={t("No fuel price yet", "এখনো জ্বালানির দাম নেই")}
        columns={[
          { label: t("Fuel", "জ্বালানি"), width: "w-1/3", cell: (price) => fuelName(price.fuelType) },
          { label: t("Price per liter", "লিটার প্রতি দাম"), width: "w-1/3", cell: (price) => money(price.pricePerLiter) },
          { label: t("Effective from", "কার্যকর তারিখ"), width: "w-1/3", cell: (price) => date(price.effectiveFrom) },
        ]}
      />
      <Pagination meta={list.meta} page={list.page} disabled={list.loading} onChange={setPage} />
    </>
  );
}

function FuelPriceForm({ onDone }: Readonly<{ onDone: () => void }>) {
  const { t } = useLanguage();
  const { register, handleSubmit, resetField, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(fuelPriceSchema(t)),
    defaultValues: { fuelType: "DIESEL", pricePerLiter: "", effectiveFrom: todayInDhaka() },
  });

  const save = handleSubmit(async (values) => {
    try {
      await api.post("/admin/fuel-prices", values);
      showToast({ title: t("Price saved", "দাম সংরক্ষণ হয়েছে") });
      resetField("pricePerLiter");
      onDone();
    } catch (reason) {
      showServerErrors(setError, reason);
    }
  });

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-3">
      <div className="mx-auto grid w-full max-w-[858px] items-start gap-4 md:grid-cols-2 md:gap-3 lg:grid-cols-[1fr_1fr_1fr_180px]">
        <Select label={t("Fuel type", "জ্বালানির ধরন")} {...register("fuelType")} error={errors.fuelType?.message}>
          {Object.entries(FUELS).map(([value, name]) => <option key={value} value={value}>{t(name.en, name.bn)}</option>)}
        </Select>
        <Input
          label={t("Price per liter (৳)", "লিটার প্রতি দাম (৳)")}
          placeholder={t("Enter current price", "বর্তমান দাম লিখুন")}
          inputMode="decimal"
          {...register("pricePerLiter")}
          error={errors.pricePerLiter?.message}
        />
        <Input
          type="date"
          label={t("Effective from", "কার্যকর তারিখ")}
          {...register("effectiveFrom")}
          error={errors.effectiveFrom?.message}
        />
        <Button type="submit" className="w-[180px] justify-self-center md:mt-6 md:w-full" loading={isSubmitting}>
          {t("Save price", "দাম সংরক্ষণ")}
        </Button>
      </div>
      {errors.root && <p role="alert" className="text-center text-sm text-danger">{errors.root.message}</p>}
    </form>
  );
}
