"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { profileSchema, type ProfileFormValues } from "@/features/farmer/profileSchema";
import type { FarmerProfile } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { BD_LOCATIONS } from "@/lib/locations";

const INPUT = "w-full rounded-control border border-border bg-white px-3 py-3 aria-invalid:border-danger";

function Field({ label, error, children }: Readonly<{ label: string; error?: string; children: React.ReactNode }>) {
  return (
    <label className="flex flex-col gap-1">
      {label}
      {children}
      {error && <span role="alert" className="text-sm text-danger">{error}</span>}
    </label>
  );
}

interface ProfileFormProps {
  profile: FarmerProfile;
  onSaved: (profile: FarmerProfile) => void;
}

export function ProfileForm({ profile, onSaved }: Readonly<ProfileFormProps>) {
  const { t } = useLanguage();
  const [saved, setSaved] = useState(false);
  const schema = profileSchema(t);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      farmName: profile.farmName ?? "",
      division: profile.division ?? "",
      district: profile.district ?? "",
      upazila: profile.upazila ?? "",
      addressLine: profile.addressLine ?? "",
      farmSizeAcres: profile.farmSizeAcres?.toString() ?? "",
      primaryCrops: profile.primaryCrops.join(", "),
      bio: profile.bio ?? "",
    },
  });
  const division = useWatch({ control, name: "division" });

  
  const save = handleSubmit(async (values) => {
    setSaved(false);
    try {
      const result = await api.patch<FarmerProfile>("/farmers/me", values);
      onSaved(result.data);
      setSaved(true);
    } catch (reason) {
      const failure = reason as ApiError;
      setError("root", { message: failure.message });
      for (const item of failure.details) {
        setError(item.field as keyof ProfileFormValues, { message: item.errors.join(", ") });
      }
    }
  });

 
  const bind = (field: keyof ProfileFormValues) => ({
    className: INPUT,
    "aria-invalid": Boolean(errors[field]),
    ...register(field, {
      onChange: () => {
        setSaved(false);
        if (field === "division") setValue("district", "");
      },
    }),
  });

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-4">
      <Field label={t("Farm name", "খামারের নাম")} error={errors.farmName?.message}>
        <input {...bind("farmName")} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("Division", "বিভাগ")} error={errors.division?.message}>
          <select {...bind("division")}>
            <option value="">{t("Select", "বাছাই করুন")}</option>
            {Object.keys(BD_LOCATIONS).map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </Field>

        <Field label={t("District", "জেলা")} error={errors.district?.message}>
          <select {...bind("district")}>
            <option value="">{division ? t("Select", "বাছাই করুন") : t("Select a division first", "আগে বিভাগ বাছাই করুন")}</option>
            {(BD_LOCATIONS[division] ?? []).map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label={t("Upazila", "উপজেলা")} error={errors.upazila?.message}>
        <input {...bind("upazila")} />
      </Field>

      <Field label={t("Address line", "ঠিকানা")} error={errors.addressLine?.message}>
        <input {...bind("addressLine")} />
      </Field>

      <Field label={t("Farm size (acres)", "খামারের আয়তন (একর)")} error={errors.farmSizeAcres?.message}>
        <input {...bind("farmSizeAcres")} inputMode="decimal" />
      </Field>

      <Field label={t("Primary crops (separate with commas)", "প্রধান ফসল (কমা দিয়ে আলাদা করুন)")} error={errors.primaryCrops?.message}>
        <input {...bind("primaryCrops")} />
      </Field>

      <Field label={t("About the farm", "খামার সম্পর্কে")} error={errors.bio?.message}>
        <textarea {...bind("bio")} rows={4} />
      </Field>

      {errors.root && <p role="alert" className="text-danger">{errors.root.message}</p>}
      {saved && (
        <p role="status" className="rounded-card bg-primary-soft p-4 text-primary">
          {t("Profile saved.", "প্রোফাইল সেভ হয়েছে।")}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className="rounded-control bg-primary px-4 py-3 font-semibold text-white disabled:opacity-60">
        {isSubmitting ? t("Saving...", "সেভ হচ্ছে...") : t("Save profile", "প্রোফাইল সেভ করুন")}
      </button>
    </form>
  );
}