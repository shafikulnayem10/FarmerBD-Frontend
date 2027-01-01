"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/FormFields";
import { showToast } from "@/components/Toast";
import { BUYER_TYPES, errorText, profileSchema } from "@/features/buyer/accountSchema";
import type { BuyerProfile } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

export function ProfileForm({ profile }: Readonly<{ profile: BuyerProfile }>) {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema(t)),
    defaultValues: {
      businessName: profile.businessName ?? "",
      buyerType: profile.buyerType,
      phone: profile.phone,
    },
  });

  const save = handleSubmit(async (values) => {
    try {
      const { data } = await api.patch<BuyerProfile>("/buyers/me", values);
      reset({ businessName: data.businessName ?? "", buyerType: data.buyerType, phone: data.phone });
      showToast({ title: t("Profile saved", "প্রোফাইল সেভ হয়েছে") });
    } catch (reason) {
      setError("root", { message: errorText(reason, t) });
    }
  });

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-3">
      <Input
        label={t("Business name (optional)", "ব্যবসার নাম (ঐচ্ছিক)")}
        placeholder={t("Shop or restaurant name", "দোকান বা রেস্টুরেন্টের নাম")}
        autoComplete="organization"
        error={errors.businessName?.message}
        {...register("businessName")}
      />
      <Select label={t("Buyer type", "ক্রেতার ধরন")} error={errors.buyerType?.message} {...register("buyerType")}>
        {Object.entries(BUYER_TYPES).map(([value, label]) => (
          <option key={value} value={value}>
            {t(label.en, label.bn)}
          </option>
        ))}
      </Select>
      <Input
        label={t("Phone", "ফোন")}
        type="tel"
        autoComplete="tel"
        placeholder="01700000000"
        error={errors.phone?.message}
        {...register("phone")}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-danger">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={isSubmitting} className="min-w-45 self-center">
        {t("Save profile", "প্রোফাইল সেভ করুন")}
      </Button>
    </form>
  );
}
