"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input, Select, Textarea } from "@/components/FormFields";
import { StatusBadge } from "@/components/StatusBadge";
import { showToast } from "@/components/Toast";
import { addressSchema, errorText } from "@/features/buyer/accountSchema";
import type { DeliveryAddress } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { BD_LOCATIONS, placeBn } from "@/lib/locations";

interface AddressFormProps {
  address?: DeliveryAddress;
  /** The page to open after saving. */
  nextPage: string;
}

/** Adds a new address, or changes the given one. */
export function AddressForm({ address, nextPage }: Readonly<AddressFormProps>) {
  const { t } = useLanguage();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addressSchema(t)),
    defaultValues: {
      label: address?.label ?? "",
      recipientName: address?.recipientName ?? "",
      phone: address?.phone ?? "",
      division: address?.division ?? "",
      district: address?.district ?? "",
      upazila: address?.upazila ?? "",
      addressLine: address?.addressLine ?? "",
      isDefault: address?.isDefault ?? true,
    },
  });
  const [division, isDefault] = useWatch({ control, name: ["division", "isDefault"] });
  // The backend does not let a buyer switch the default off: another address must be made default.
  const locked = address?.isDefault === true;

  const save = handleSubmit(async (values) => {
    try {
      if (address) await api.patch(`/buyers/me/addresses/${address.id}`, values);
      else await api.post("/buyers/me/addresses", values);
      showToast({ title: t("Address saved", "ঠিকানা সেভ হয়েছে") });
      router.push(nextPage);
    } catch (reason) {
      setError("root", { message: errorText(reason, t) });
    }
  });

  return (
    <form onSubmit={save} noValidate className="flex max-w-[720px] flex-col gap-3">
      <Input
        label={t("Label", "নাম (যেমন বাসা)")}
        placeholder={t("Home", "বাসা")}
        error={errors.label?.message}
        {...register("label")}
      />
      <Input
        label={t("Recipient name", "প্রাপকের নাম")}
        placeholder={t("Nusrat Jahan", "নুসরাত জাহান")}
        autoComplete="name"
        error={errors.recipientName?.message}
        {...register("recipientName")}
      />
      <Input
        label={t("Phone", "ফোন")}
        type="tel"
        autoComplete="tel"
        placeholder="01700000000"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Select
        label={t("Division", "বিভাগ")}
        error={errors.division?.message}
        {...register("division", { onChange: () => setValue("district", "") })}
      >
        <option value="">{t("Select division", "বিভাগ বাছাই করুন")}</option>
        {Object.keys(BD_LOCATIONS).map((name) => (
          <option key={name} value={name}>{t(name, placeBn(name))}</option>
        ))}
      </Select>
      <Select label={t("District", "জেলা")} error={errors.district?.message} {...register("district")}>
        <option value="">
          {division ? t("Select district", "জেলা বাছাই করুন") : t("Select division first", "আগে বিভাগ বাছাই করুন")}
        </option>
        {(BD_LOCATIONS[division] ?? []).map((name) => (
          <option key={name} value={name}>{t(name, placeBn(name))}</option>
        ))}
      </Select>
      <Input
        label={t("Upazila", "উপজেলা")}
        placeholder={t("Boalia", "বোয়ালিয়া")}
        error={errors.upazila?.message}
        {...register("upazila")}
      />
      <Textarea
        label={t("Address line", "বিস্তারিত ঠিকানা")}
        placeholder={t("House, road, area", "বাসা, রাস্তা, এলাকা")}
        autoComplete="street-address"
        error={errors.addressLine?.message}
        {...register("addressLine")}
      />
      <button
        type="button"
        role="switch"
        aria-checked={isDefault}
        disabled={locked}
        onClick={() => setValue("isDefault", !isDefault)}
        className="flex min-h-11 items-center justify-between gap-3 text-left font-medium"
      >
        {t("Set as default address", "ডিফল্ট ঠিকানা করুন")}
        <StatusBadge tone={isDefault ? "primary" : "muted"}>{isDefault ? t("ON", "চালু") : t("OFF", "বন্ধ")}</StatusBadge>
      </button>
      {locked && (
        <p className="text-xs text-muted">
          {t(
            "To change this, make another address the default.",
            "এটি বদলাতে অন্য একটি ঠিকানাকে ডিফল্ট করুন।",
          )}
        </p>
      )}
      {errors.root && (
        <p role="alert" className="text-sm text-danger">
          {errors.root.message}
        </p>
      )}
      <div className="-mx-4 -mb-4 flex justify-center border-t border-border bg-white p-3 md:m-0 md:border-0 md:bg-transparent!">
        <Button type="submit" loading={isSubmitting} className="min-w-45">
          {t("Save address", "ঠিকানা সেভ করুন")}
        </Button>
      </div>
    </form>
  );
}
