"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { VEHICLES } from "@/features/admin/labels";
import { transporterSchema, type TransporterFormValues } from "@/features/admin/transporterSchema";
import { api, type ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { BD_LOCATIONS, placeBn } from "@/lib/locations";

const DISTRICTS = Object.values(BD_LOCATIONS).flat().sort();

export function AddTransporterDialog({ onClose, onDone }: Readonly<{ onClose: () => void; onDone: () => void }>) {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(transporterSchema(t)),
    defaultValues: {
      fullName: "", phone: "", email: "", password: "", vehicleType: "PICKUP", vehicleNumber: "",
      capacityKg: "", licenseNumber: "", baseDistrict: "", serviceDistricts: [] as string[],
    },
  });
  const serviceDistricts = useWatch({ control, name: "serviceDistricts" });

  const create = handleSubmit(async (values) => {
    try {
      await api.post("/admin/transporters", values);
      showToast({ title: t("Transporter added", "পরিবহনকারী যোগ হয়েছে") });
      onDone();
      onClose();
    } catch (reason) {
      const failure = reason as ApiError;
      setError("root", { message: failure.message });
      for (const item of failure.details) {
        setError(item.field as keyof TransporterFormValues, { message: item.errors.join(", ") });
      }
    }
  });

  function toggleDistrict(district: string) {
    const next = serviceDistricts.includes(district)
      ? serviceDistricts.filter((item) => item !== district)
      : [...serviceDistricts, district];
    setValue("serviceDistricts", next, { shouldValidate: true });
  }

  const field = (name: keyof TransporterFormValues) => ({ ...register(name), error: errors[name]?.message });

  return (
    <Modal open title={t("Add transporter", "পরিবহনকারী যোগ করুন")} busy={isSubmitting} onClose={onClose}>
      <p className="text-sm text-muted">{t("Creates a driver account.", "একটি চালক অ্যাকাউন্ট তৈরি হবে।")}</p>
      <form onSubmit={create} noValidate className="flex flex-col gap-3">
        <div className="grid items-start gap-3 md:grid-cols-2">
          <Input label={t("Full name", "পুরো নাম")} placeholder={t("Driver name", "চালকের নাম")} {...field("fullName")} />
          <Input label={t("Phone", "ফোন")} type="tel" placeholder="01XXXXXXXXX" {...field("phone")} />
          <Input label={t("Email", "ইমেইল")} type="email" autoComplete="off" placeholder="driver@example.com" {...field("email")} />
          <Input
            label={t("Password", "পাসওয়ার্ড")}
            type="password"
            autoComplete="new-password"
            placeholder={t("Temporary password", "অস্থায়ী পাসওয়ার্ড")}
            {...field("password")}
          />
          <Select label={t("Vehicle type", "গাড়ির ধরন")} {...field("vehicleType")}>
            {Object.entries(VEHICLES).map(([value, name]) => <option key={value} value={value}>{t(name.en, name.bn)}</option>)}
          </Select>
          <Input label={t("Vehicle number", "গাড়ির নম্বর")} placeholder={t("Number", "নম্বর")} {...field("vehicleNumber")} />
          <Input label={t("Capacity (kg)", "ধারণক্ষমতা (কেজি)")} inputMode="decimal" placeholder={t("1200", "১২০০")} {...field("capacityKg")} />
          <Input label={t("Licence number", "লাইসেন্স নম্বর")} placeholder={t("Licence", "লাইসেন্স")} {...field("licenseNumber")} />
          <Select label={t("Base district", "মূল জেলা")} {...field("baseDistrict")}>
            <option value="">{t("Select", "বাছাই করুন")}</option>
            {DISTRICTS.map((district) => <option key={district} value={district}>{t(district, placeBn(district))}</option>)}
          </Select>
          <Select
            label={t("Service districts", "সেবার জেলা")}
            value=""
            error={errors.serviceDistricts?.message}
            hint={t("Choose again to add or remove.", "যোগ বা বাদ দিতে আবার বাছাই করুন।")}
            onChange={(event) => toggleDistrict(event.target.value)}
          >
            <option value="" disabled>{serviceDistricts.map((name) => t(name, placeBn(name))).join(", ") || t("Select", "বাছাই করুন")}</option>
            {DISTRICTS.map((district) => (
              <option key={district} value={district}>{serviceDistricts.includes(district) ? `✓ ${t(district, placeBn(district))}` : t(district, placeBn(district))}</option>
            ))}
          </Select>
        </div>
        {errors.root && <p role="alert" className="text-sm text-danger">{errors.root.message}</p>}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onClose}>{t("Cancel", "বাতিল")}</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>{t("Create", "তৈরি করুন")}</Button>
        </div>
      </form>
    </Modal>
  );
}
