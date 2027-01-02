"use client";

import { LuCheck } from "react-icons/lu";
import type { PaymentMethod } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";

const METHODS = [
  {
    value: "CASH_ON_DELIVERY",
    name: { en: "Cash on delivery", bn: "ক্যাশ অন ডেলিভারি" },
    hint: { en: "Pay the transporter when produce arrives", bn: "পণ্য পৌঁছালে পরিবহনকারীকে টাকা দিন" },
  },
  {
    value: "STRIPE",
    name: { en: "Online card payment (Stripe)", bn: "অনলাইন কার্ড পেমেন্ট (Stripe)" },
    hint: { en: "You’ll be redirected to Stripe", bn: "আপনাকে Stripe-এ নিয়ে যাওয়া হবে" },
  },
] as const;

interface PaymentChoiceProps {
  value: PaymentMethod;
  disabled: boolean;
  onChange: (method: PaymentMethod) => void;
}

export function PaymentChoice({ value, disabled, onChange }: Readonly<PaymentChoiceProps>) {
  const { t } = useLanguage();

  return (
    <fieldset disabled={disabled} className="flex flex-col gap-3">
      <legend className="mb-3 text-lg font-semibold">{t("Payment method", "পেমেন্ট পদ্ধতি")}</legend>
      {METHODS.map((method) => {
        const chosen = method.value === value;
        return (
          <label
            key={method.value}
            className={`cursor-pointer rounded-card border p-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
              chosen ? "border-primary bg-primary-soft" : "border-border bg-white"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.value}
              checked={chosen}
              onChange={() => onChange(method.value)}
              className="sr-only"
            />
            <span className="flex items-center gap-1.5 font-semibold">
              {chosen && <LuCheck className="h-4 w-4 shrink-0" aria-hidden />}
              {t(method.name.en, method.name.bn)}
            </span>
            <span className="block text-xs text-muted">{t(method.hint.en, method.hint.bn)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
