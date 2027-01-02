"use client";

import { Button } from "@/components/Button";
import { formatMoney } from "@/features/buyer/format";
import type { CheckoutResult } from "@/features/buyer/types";
import { usePay } from "@/features/buyer/usePay";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

interface PayNowProps {
  groupId: string;
  /** Loads the order again. */
  onChanged: () => void;
}

/** The pay button of an order that waits for an online payment. */
export function PayNow({ groupId, onChanged }: Readonly<PayNowProps>) {
  const { t } = useLanguage();
  const { data } = useApi<CheckoutResult>(`/checkout-groups/${groupId}`);
  const { busy, error, pay } = usePay(groupId, onChanged);
  const label = t("Pay now", "এখনই পে করুন");

  if (data?.payment?.onHold) {
    return (
      <p className="text-sm">
        {t("Your payment is under review. You do not need to pay again.", "আপনার পেমেন্ট যাচাই হচ্ছে। আবার পে করতে হবে না।")}
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {/* One payment is for the whole checkout, so the amount can be more than this order. */}
      <Button loading={busy} onClick={pay} className="min-w-45">
        {data ? `${label} — ${formatMoney(data.checkoutGroup.grandTotal)}` : label}
      </Button>
      {data && data.orders.length > 1 && (
        <p className="text-xs text-muted">
          {t(
            `One payment for ${data.orders.length} orders of checkout ${data.checkoutGroup.groupNumber}`,
            `চেকআউট ${data.checkoutGroup.groupNumber}-এর ${data.orders.length}টি অর্ডারের একসাথে পেমেন্ট`,
          )}
        </p>
      )}
    </div>
  );
}
