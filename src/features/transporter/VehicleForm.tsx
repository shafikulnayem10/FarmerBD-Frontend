"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { LuPlus, LuX } from "react-icons/lu";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/FormFields";
import { showToast } from "@/components/Toast";
import { VEHICLES, type TransporterProfile } from "@/features/transporter/types";
import { vehicleSchema, type VehicleFormValues } from "@/features/transporter/vehicleSchema";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { BD_LOCATIONS, placeBn } from "@/lib/locations";

const DISTRICTS = Object.values(BD_LOCATIONS).flat().sort();

export function VehicleForm({ profile }: Readonly<{ profile: TransporterProfile }>) {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(vehicleSchema(t)),
    defaultValues: {
      vehicleType: profile.vehicleType ?? "",
      vehicleNumber: profile.vehicleNumber ?? "",
      capacityKg: String(profile.capacityKg ?? ""),
      licenseNumber: profile.licenseNumber ?? "",
      baseDistrict: profile.baseDistrict ?? "",
      serviceDistricts: profile.serviceDistricts ?? [],
    },
  });
  const [baseDistrict, serviceDistricts] = useWatch({ control, name: ["baseDistrict", "serviceDistricts"] });

  const save = handleSubmit(async (values) => {
    try {
      await api.patch("/transporters/me", values);
      showToast({ title: t("Vehicle profile saved", "গাড়ির প্রোফাইল সেভ হয়েছে") });
    } catch (reason) {
      const failure = reason as ApiError;
      setError("root", { message: failure.message });
      for (const item of failure.details) {
        setError(item.field as keyof VehicleFormValues, { message: item.errors.join(", ") });
      }
    }
  });

  const setDistricts = (next: string[]) =>
    setValue("serviceDistricts", next, { shouldValidate: true, shouldDirty: true });
  const field = (name: keyof VehicleFormValues) => ({ ...register(name), error: errors[name]?.message });

  return (
    <form onSubmit={save} noValidate className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_200px] lg:grid-cols-[minmax(0,1fr)_312px]">
      <div className="flex min-w-0 flex-col gap-3">
        <Select label={t("Vehicle type", "গাড়ির ধরন")} {...field("vehicleType")}>
          <option value="">{t("Select", "বাছাই করুন")}</option>
          {Object.entries(VEHICLES).map(([value, name]) => (
            <option key={value} value={value}>
              {t(name.en, name.bn)}
            </option>
          ))}
        </Select>
        <Input label={t("Vehicle number", "গাড়ির নম্বর")} placeholder={t("Rajshahi Metro 11-0000", "রাজশাহী মেট্রো ১১-০০০০")} {...field("vehicleNumber")} />
        <Input label={t("Capacity (kg)", "ধারণক্ষমতা (কেজি)")} inputMode="decimal" placeholder="1200" {...field("capacityKg")} />
        <Input label={t("Driving licence number", "ড্রাইভিং লাইসেন্স নম্বর")} placeholder={t("Licence number", "লাইসেন্স নম্বর")} {...field("licenseNumber")} />
        <Select label={t("Base district", "মূল জেলা")} {...field("baseDistrict")}>
          <option value="">{t("Select", "বাছাই করুন")}</option>
          {DISTRICTS.map((district) => (
            <option key={district} value={district}>{t(district, placeBn(district))}</option>
          ))}
        </Select>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-medium">{t("Service districts", "সেবার জেলা")}</legend>
          <div className="flex flex-wrap gap-2">
            {serviceDistricts.map((district) => (
              <button
                key={district}
                type="button"
                onClick={() => setDistricts(serviceDistricts.filter((item) => item !== district))}
                aria-label={`${t("Remove", "বাদ দিন")}: ${t(district, placeBn(district))}`}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  district === baseDistrict ? "border-primary bg-primary text-white" : "border-border bg-white"
                }`}
              >
                {t(district, placeBn(district))}
                <LuX className="h-4 w-4" aria-hidden />
              </button>
            ))}
            <span className="relative inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-white px-4 text-sm font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
              <LuPlus className="h-4 w-4" aria-hidden />
              {t("Add", "যোগ করুন")}
              <select
                aria-label={t("Add a service district", "সেবার জেলা যোগ করুন")}
                aria-invalid={errors.serviceDistricts ? true : undefined}
                aria-describedby={errors.serviceDistricts ? "service-districts-error" : undefined}
                value=""
                onChange={(event) => setDistricts([...serviceDistricts, event.target.value])}
                className="absolute inset-0 w-full cursor-pointer bg-white text-base text-text opacity-0"
              >
                <option value="" disabled>
                  {t("Select", "বাছাই করুন")}
                </option>
                {DISTRICTS.filter((district) => !serviceDistricts.includes(district)).map((district) => (
                  <option key={district} value={district}>{t(district, placeBn(district))}</option>
                ))}
              </select>
            </span>
          </div>
          {errors.serviceDistricts && (
            <p id="service-districts-error" role="alert" className="mt-2 text-xs text-danger">
              {errors.serviceDistricts.message}
            </p>
          )}
        </fieldset>

        {errors.root && (
          <p role="alert" className="rounded-control bg-danger-soft px-3 py-3 text-sm text-danger">
            {errors.root.message}
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-white p-3 md:sticky md:top-6 md:rounded-card md:border">
        <Button type="submit" loading={isSubmitting} className="w-full">
          {t("Save", "সেভ করুন")}
        </Button>
      </div>
    </form>
  );
}
