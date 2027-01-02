"use client";

import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { Button, buttonClass } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Input } from "@/components/FormFields";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { PayNow } from "@/features/buyer/PayNow";
import type { BuyerOrder } from "@/features/buyer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface OrderActionsProps {
  order: BuyerOrder;
  /** Loads the order and its timeline again. */
  onChanged: () => void;
}

/** The button under an order. What a buyer can do depends on the order status. */
export function OrderActions({ order, onChanged }: Readonly<OrderActionsProps>) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const canCancel = order.status === "PENDING";
  const canConfirm = order.status === "DELIVERED";

  async function change(path: string, body: object | undefined, done: string) {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/orders/${order.id}/${path}`, body);
      setOpen(false);
      showToast({ title: done, message: order.orderNumber });
      onChanged();
    } catch (failure) {
      const code = failure instanceof ApiError ? failure.code : undefined;
      if (code === "INVALID_ORDER_TRANSITION") {
        // For example the farmer accepted while this page was open.
        setOpen(false);
        showToast({
          kind: "error",
          title: t("The order has changed", "অর্ডারের অবস্থা বদলেছে"),
          message: t("Here is the newest status.", "নতুন অবস্থা দেখানো হচ্ছে।"),
        });
        onChanged();
      } else {
        setError(errorText(failure, t));
      }
    } finally {
      setBusy(false);
    }
  }

  function cancel() {
    const result = z
      .string()
      .trim()
      .min(1, t("Write a reason.", "কারণ লিখুন।"))
      .max(500, t("At most 500 characters", "সর্বোচ্চ ৫০০ অক্ষর"))
      .safeParse(reason);
    if (!result.success) return setReasonError(result.error.issues[0].message);
    setReasonError("");
    void change("cancel", { reason: result.data }, t("Order cancelled", "অর্ডার বাতিল হয়েছে"));
  }

  function openDialog() {
    setError("");
    setReasonError("");
    setOpen(true);
  }

  const canReview = order.status === "COMPLETED";
  const reviewLink =
    order.items.length === 1 ? `/orders/${order.id}/review?item=${order.items[0].id}` : "/account/reviews";

  const mustPay = order.status === "PAYMENT_PENDING";

  if (order.status !== "REJECTED" && !mustPay && !canCancel && !canConfirm && !canReview) return null;

  return (
    <div className="-mx-4 -mb-4 flex justify-center border-t border-border bg-white p-3 md:m-0 md:rounded-card md:border md:p-4">
      {mustPay && <PayNow groupId={order.checkoutGroupId} onChanged={onChanged} />}

      {order.status === "REJECTED" && (
        <Link
          href={`/marketplace?search=${encodeURIComponent(order.items[0]?.productName ?? "")}`}
          className={buttonClass({ className: "min-w-45" })}
        >
          {t("Find similar produce", "একই ধরনের পণ্য খুঁজুন")}
        </Link>
      )}

      {canReview && (
        <Link href={reviewLink} className={buttonClass({ className: "min-w-45" })}>
          {t("Write a review", "রিভিউ লিখুন")}
        </Link>
      )}

      {canCancel && (
        <>
          <Button variant="danger" className="min-w-45" onClick={openDialog}>
            {t("Cancel order", "অর্ডার বাতিল করুন")}
          </Button>
          <ConfirmDialog
            open={open}
            title={t("Cancel this order?", "এই অর্ডারটি বাতিল করবেন?")}
            message={t(
              `${order.orderNumber} will be cancelled and stock released.`,
              `${order.orderNumber} বাতিল হবে এবং স্টক ফেরত যাবে।`,
            )}
            cancelLabel={t("Keep order", "অর্ডার রাখুন")}
            confirmLabel={t("Cancel order", "অর্ডার বাতিল করুন")}
            danger
            busy={busy}
            error={error}
            onConfirm={cancel}
            onCancel={() => setOpen(false)}
          >
            <Input
              label={t("Reason", "কারণ")}
              placeholder={t("Ordered by mistake", "ভুল করে অর্ডার করেছি")}
              maxLength={500}
              value={reason}
              error={reasonError}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonError("");
              }}
            />
          </ConfirmDialog>
        </>
      )}

      {canConfirm && (
        <>
          <Button className="min-w-45" onClick={openDialog}>
            {t("Confirm delivery received", "পণ্য পেয়েছি নিশ্চিত করুন")}
          </Button>
          <ConfirmDialog
            open={open}
            title={t("Did you receive this order?", "এই অর্ডারটি পেয়েছেন?")}
            message={t(
              `${order.orderNumber} will be completed. You cannot undo this.`,
              `${order.orderNumber} সম্পন্ন হবে। এটি আর ফেরানো যাবে না।`,
            )}
            cancelLabel={t("Not yet", "এখনো না")}
            confirmLabel={t("Yes, received", "হ্যাঁ, পেয়েছি")}
            busy={busy}
            error={error}
            onConfirm={() =>
              void change("confirm-delivery", undefined, t("Order completed", "অর্ডার সম্পন্ন হয়েছে"))
            }
            onCancel={() => setOpen(false)}
          />
        </>
      )}
    </div>
  );
}
