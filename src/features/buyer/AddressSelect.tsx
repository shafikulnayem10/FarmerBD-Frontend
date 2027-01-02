"use client";

import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Select } from "@/components/FormFields";
import type { DeliveryAddress } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

interface AddressSelectProps {
  label: string;
  /** The answer of useApi("/buyers/me/addresses") */
  addresses: { data?: DeliveryAddress[]; error: string; reload: () => void };
  value: string;
  disabled?: boolean;
  onChange: (addressId: string) => void;
  /** A buyer without an address adds one and then comes back here. */
  thisPage: string;
}

export function AddressSelect({ label, addresses, value, disabled, onChange, thisPage }: Readonly<AddressSelectProps>) {
  const { t } = useLanguage();
  const { data, error, reload } = addresses;

  if (error) {
    return (
      <p role="alert" className="text-sm text-danger">
        {t("Could not load your addresses.", "আপনার ঠিকানা আনা যায়নি।")}{" "}
        <button type="button" onClick={reload} className="min-h-11 font-semibold underline">
          {t("Retry", "আবার চেষ্টা করুন")}
        </button>
      </p>
    );
  }

  if (data?.length === 0) {
    return (
      <div className="flex flex-col gap-2 text-sm">
        <p>{t("Add a delivery address to see the delivery fee.", "ডেলিভারি ফি দেখতে একটি ঠিকানা যোগ করুন।")}</p>
        <Link
          href={`/account/addresses/new?next=${encodeURIComponent(thisPage)}`}
          className={buttonClass({ variant: "secondary" })}
        >
          {t("Add address", "ঠিকানা যোগ করুন")}
        </Link>
      </div>
    );
  }

  return (
    <Select label={label} value={value} disabled={disabled || !data} onChange={(event) => onChange(event.target.value)}>
      {!data && <option value={value}>{t("Loading...", "লোড হচ্ছে...")}</option>}
      {data?.map((address) => (
        <option key={address.id} value={address.id}>
          {address.label} — {address.upazila}, {t(address.district, placeBn(address.district))}
        </option>
      ))}
    </Select>
  );
}
