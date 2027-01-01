"use client";

import { Select } from "@/components/FormFields";
import { STATUSES } from "@/features/admin/labels";
import { useLanguage } from "@/lib/language";

interface StatusSelectProps {
  label: string;
  /** The first choice, which turns the filter off. */
  all: string;
  codes: string[];
  value: string;
  onChange: (value: string) => void;
}

/** A filter that lists status codes by their name. */
export function StatusSelect({ label, all, codes, value, onChange }: Readonly<StatusSelectProps>) {
  const { t } = useLanguage();
  return (
    <Select label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{all}</option>
      {codes.map((code) => <option key={code} value={code}>{t(STATUSES[code].en, STATUSES[code].bn)}</option>)}
    </Select>
  );
}
