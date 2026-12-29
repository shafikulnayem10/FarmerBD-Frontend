"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  LuCircleCheck,
  LuMapPin,
  LuSave,
  LuSprout,
  LuLoaderCircle,
} from "react-icons/lu";
import { profileSchema, type ProfileFormValues } from "@/features/farmer/profileSchema";
import type { FarmerProfile } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { BD_LOCATIONS } from "@/lib/locations";

const INPUT =
  "w-full min-h-11 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-all duration-150 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 aria-invalid:border-danger aria-invalid:focus:ring-danger/15";

function Field({
  label,
  error,
  hint,
  children,
}: Readonly<{
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-gray-700">{label}</span>
      {children}
      {hint && !error && <span className="text-xs text-gray-500">{hint}</span>}
      {error && (
        <span role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

interface ProfileFormProps {
  profile: FarmerProfile;
  onSaved: (profile: FarmerProfile) => void;
  /** Photo and status, shown above the fields */
  children?: React.ReactNode;
}

export function ProfileForm({ profile, onSaved, children }: Readonly<ProfileFormProps>) {
  const { t } = useLanguage();
  const [saved, setSaved] = useState(false);
  const schema = profileSchema(t);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty },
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

  // Hide the "saved" message after a few seconds
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 4000);
    return () => clearTimeout(timer);
  }, [saved]);

  const save = handleSubmit(async (values) => {
    setSaved(false);
    try {
      const result = await api.patch<FarmerProfile>("/farmers/me", values);
      onSaved(result.data);
      reset(getValues()); // what is on screen is now the saved data
      setSaved(true);
    } catch (reason) {
      const failure = reason as ApiError;
      setError("root", { message: failure.message });
      for (const item of failure.details) {
        setError(item.field as keyof ProfileFormValues, {
          message: item.errors.join(", "),
        });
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
    <form onSubmit={save} noValidate className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Photo & Status Slot */}
      {children}

      {/* Section 1: Basic Farm Details */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-border/70 pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuSprout className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {t("Farm details", "খামারের তথ্য")}
            </h2>
            <p className="text-xs text-gray-500">
              {t(
                "Basic information buyers will see on your farm profile.",
                "ক্রেতারা আপনার প্রোফাইলে যে মৌলিক তথ্যগুলো দেখতে পাবেন।"
              )}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("Farm name", "খামারের নাম")} error={errors.farmName?.message}>
            <input
              {...bind("farmName")}
              placeholder={t("e.g. Green Valley Farm", "যেমন: সবুজ বাংলা খামার")}
            />
          </Field>

          <Field
            label={t("Farm size (acres)", "খামারের আয়তন (একর)")}
            error={errors.farmSizeAcres?.message}
          >
            <input
              {...bind("farmSizeAcres")}
              inputMode="decimal"
              placeholder={t("e.g. 12.5", "যেমন: ১২.৫")}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field
              label={t("Primary crops", "প্রধান ফসল")}
              hint={t("Separate multiple crops with commas", "একাধিক ফসল কমা দিয়ে আলাদা করুন")}
              error={errors.primaryCrops?.message}
            >
              <input
                {...bind("primaryCrops")}
                placeholder={t("e.g. Mango, Chili, Rice", "যেমন: আম, মরিচ, ধান")}
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label={t("About the farm", "খামার সম্পর্কে")} error={errors.bio?.message}>
              <textarea
                {...bind("bio")}
                rows={4}
                className={`${INPUT} resize-y`}
                placeholder={t(
                  "Describe your farming methods, history, or specialties...",
                  "আপনার চাষাবাদ পদ্ধতি, অভিজ্ঞতা বা খামারের বিশেষত্ব লিখুন..."
                )}
              />
            </Field>
          </div>
        </div>
      </section>

      {/* Section 2: Location */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-border/70 pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuMapPin className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {t("Location & address", "অবস্থান ও ঠিকানা")}
            </h2>
            <p className="text-xs text-gray-500">
              {t(
                "Help local buyers and delivery partners find your farm.",
                "ক্রেতা ও ডেলিভারি পার্টনারদের আপনার খামার খুঁজে পেতে সাহায্য করুন।"
              )}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label={t("Division", "বিভাগ")} error={errors.division?.message}>
            <select {...bind("division")}>
              <option value="">{t("Select division", "বিভাগ বাছাই করুন")}</option>
              {Object.keys(BD_LOCATIONS).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </Field>

          <Field label={t("District", "জেলা")} error={errors.district?.message}>
            <select {...bind("district")}>
              <option value="">
                {division
                  ? t("Select district", "জেলা বাছাই করুন")
                  : t("Select division first", "আগে বিভাগ বাছাই করুন")}
              </option>
              {(BD_LOCATIONS[division] ?? []).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </Field>

          <Field label={t("Upazila", "উপজেলা")} error={errors.upazila?.message}>
            <input {...bind("upazila")} placeholder={t("Enter upazila", "উপজেলার নাম লিখুন")} />
          </Field>

          <div className="sm:col-span-3">
            <Field label={t("Address line", "বিস্তারিত ঠিকানা")} error={errors.addressLine?.message}>
              <input
                {...bind("addressLine")}
                placeholder={t("Village, road, or landmark", "গ্রাম, রাস্তা বা পরিচিত স্থান")}
              />
            </Field>
          </div>
        </div>
      </section>

      {errors.root && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger"
        >
          {errors.root.message}
        </div>
      )}

      {/* Sticky Action Bar */}
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-3 border-t border-border bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between md:bottom-4 md:mx-0 md:rounded-xl md:border md:px-6 md:shadow-sm">
        <p className="hidden text-xs text-gray-500 sm:block">
          {isDirty
            ? t("You have unsaved changes.", "আপনার কিছু পরিবর্তন এখনো সেভ করা হয়নি।")
            : t("All changes are up to date.", "সব তথ্য আপডেট আছে।")}
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-primary to-primary-deep px-8 text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
              {t("Saving...", "সেভ হচ্ছে...")}
            </>
          ) : (
            <>
              <LuSave className="h-4 w-4" aria-hidden />
              {t("Save profile", "প্রোফাইল সেভ করুন")}
            </>
          )}
        </button>
      </div>

      {/* Toast Notification */}
      {saved && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-20 flex items-center gap-3 rounded-xl border border-border bg-white p-4 text-sm font-semibold text-gray-900 shadow-[0_8px_24px_rgba(8,87,58,0.18)] md:bottom-24 md:left-auto md:right-6 md:w-80"
        >
          <LuCircleCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden />
          {t("Profile saved successfully.", "প্রোফাইল সফলভাবে সেভ হয়েছে।")}
        </div>
      )}
    </form>
  );
}