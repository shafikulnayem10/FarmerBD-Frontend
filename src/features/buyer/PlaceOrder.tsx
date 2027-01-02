"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { errorText } from "@/features/buyer/accountSchema";
import { formatMoney } from "@/features/buyer/format";
import type { CheckoutResult } from "@/features/buyer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

/** Sends one order, then opens the "Order placed" page or the Stripe page. */
export function usePlaceOrder() {
  const { t } = useLanguage();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // true: the server did not answer, so the order may exist.
  const [unsure, setUnsure] = useState(false);

  /** sameTotal loads the newest price and returns false when the buyer must look again. */
  async function place(sameTotal: () => Promise<boolean>, path: string, body: object) {
    setBusy(true);
    setError("");
    setUnsure(false);
    let sent = false;
    try {
      if (!(await sameTotal())) {
        setError(
          t(
            "The price or stock has changed. Check the new total and place the order again.",
            "দাম বা স্টক বদলেছে। নতুন মোট দেখে আবার অর্ডার দিন।",
          ),
        );
        return setBusy(false);
      }
      sent = true;
      const { data } = await api.post<CheckoutResult>(path, body);
      const { id, paymentMethod } = data.checkoutGroup;
      // All of these stay busy until the new page opens. "replace" keeps the back button away from this finished checkout.
      if (paymentMethod === "CASH_ON_DELIVERY") router.replace(`/checkout/placed/${id}`);
      else if (data.payment?.gatewayUrl) window.location.replace(data.payment.gatewayUrl);
      else router.replace(`/payment/result?id=${id}`); // Stripe did not answer, the buyer can try again there
    } catch (reason) {
      const noAnswer = !(reason instanceof ApiError) || reason.status === 0 || reason.status >= 500;
      setUnsure(sent && noAnswer);
      setError(errorText(reason, t));
      setBusy(false);
    }
  }

  return { busy, error, unsure, place };
}

interface PlaceOrderBarProps {
  total: number | null;
  disabled: boolean;
  order: ReturnType<typeof usePlaceOrder>;
  onPlace: () => void;
}

export function PlaceOrderBar({ total, disabled, order, onPlace }: Readonly<PlaceOrderBarProps>) {
  const { t } = useLanguage();
  const label = t("Place order", "অর্ডার দিন");

  return (
    <div className="-mx-4 -mb-4 flex flex-col items-center gap-2 border-t border-border bg-white p-3 md:m-0 md:rounded-card md:border md:p-4">
      {order.error && (
        <p role="alert" className="text-sm text-danger">
          {order.unsure ? (
            <>
              {t(
                "The server did not answer, so your order may already be placed. Look in My orders before you try again.",
                "সার্ভার থেকে উত্তর আসেনি, তাই অর্ডারটি হয়তো হয়ে গেছে। আবার চেষ্টা করার আগে আমার অর্ডার দেখুন।",
              )}{" "}
              <Link href="/orders" className="font-semibold underline">
                {t("My orders", "আমার অর্ডার")}
              </Link>
            </>
          ) : (
            order.error
          )}
        </p>
      )}
      <Button loading={order.busy} disabled={disabled || total === null} onClick={onPlace} className="min-w-45">
        {total === null ? label : `${label} — ${formatMoney(total)}`}
      </Button>
    </div>
  );
}
