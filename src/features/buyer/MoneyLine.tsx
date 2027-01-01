"use client";

import { LuTriangleAlert } from "react-icons/lu";
import { formatMoney } from "@/features/buyer/format";
import { useLanguage } from "@/lib/language";

interface MoneyLineProps {
  label: string;
  /** null: not known yet, shown as "—" */
  amount: number | null;
  strong?: boolean;
}

/** One line with a label on the left and money on the right. */
export function MoneyLine({ label, amount, strong = false }: Readonly<MoneyLineProps>) {
  return (
    <p className={`flex justify-between gap-3 ${strong ? "font-semibold" : "text-sm"}`}>
      <span className={strong ? "" : "text-muted"}>{label}</span>
      <span className={strong ? "font-bold" : "font-medium"}>{amount === null ? "—" : formatMoney(amount)}</span>
    </p>
  );
}

export function DeliveryFeeError() {
  const { t } = useLanguage();
  return (
    <p role="alert" className="flex gap-2 rounded-control bg-danger-soft p-3 text-sm font-medium">
      <LuTriangleAlert className="mt-0.5 h-[18px] w-[18px] shrink-0 text-danger" aria-hidden />
      {t(
        "Delivery fee can’t be calculated right now. Please try again later.",
        "এখন ডেলিভারি ফি হিসাব করা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।",
      )}
    </p>
  );
}
