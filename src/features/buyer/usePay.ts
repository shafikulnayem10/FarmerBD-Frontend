"use client";

import { useState } from "react";
import { errorText } from "@/features/buyer/accountSchema";
import type { PaymentStart } from "@/features/buyer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

/** Opens the Stripe page for a checkout that is not paid yet. onClosed runs when it cannot be paid any more. */
export function usePay(groupId: string, onClosed: () => void) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      // The backend gives the same Stripe page again if it is still open.
      const { data } = await api.post<PaymentStart>(`/checkout-groups/${groupId}/pay`);
      if (data.gatewayUrl) window.location.assign(data.gatewayUrl);
      else {
        setError(
          t(
            "Online payment could not be started. Please try again later.",
            "অনলাইন পেমেন্ট শুরু করা যায়নি। পরে আবার চেষ্টা করুন।",
          ),
        );
      }
    } catch (reason) {
      const code = reason instanceof ApiError ? reason.code : undefined;
      if (code === "CHECKOUT_NOT_PAYABLE") {
        onClosed(); // already paid, or the time is over
      } else if (code === "PAYMENT_STARTING") {
        setError(
          t(
            "This payment is already being started. Try again in a few seconds.",
            "এই পেমেন্টটি ইতিমধ্যে শুরু হচ্ছে। কয়েক সেকেন্ড পর আবার চেষ্টা করুন।",
          ),
        );
      } else if (code === "PAYMENT_VERIFICATION_UNAVAILABLE") {
        setError(
          t(
            "The earlier payment could not be checked yet. Please try again shortly.",
            "আগের পেমেন্টটি এখনো যাচাই করা যায়নি। একটু পরে আবার চেষ্টা করুন।",
          ),
        );
      } else {
        setError(errorText(reason, t));
      }
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, pay };
}
