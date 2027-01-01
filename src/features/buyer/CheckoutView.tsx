"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Textarea } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { AddressSelect } from "@/features/buyer/AddressSelect";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { DeliveryFeeError, MoneyLine } from "@/features/buyer/MoneyLine";
import { PlaceOrderBar, usePlaceOrder } from "@/features/buyer/PlaceOrder";
import type { Cart, DeliveryAddress } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const CARD = "rounded-card border border-border bg-white p-3";

/** startAddressId is the address chosen in the cart. "" means the default address. */
export function CheckoutView({ startAddressId }: Readonly<{ startAddressId: string }>) {
  const { t } = useLanguage();
  const [addressId, setAddressId] = useState(startAddressId);
  const [changing, setChanging] = useState(false);
  const [note, setNote] = useState("");
  const path = `/cart${addressId && `?addressId=${addressId}`}`;
  const { data: cart, loading, error, reload, setData } = useApi<Cart>(path);
  const addresses = useApi<DeliveryAddress[]>("/buyers/me/addresses");
  const order = usePlaceOrder();

  const address = addresses.data?.find((item) => item.id === cart?.addressId);

  async function sameTotal() {
    const { data: newest } = await api.get<Cart>(path);
    if (newest.grandTotal === cart?.grandTotal && newest.itemsTotal === cart?.itemsTotal && !newest.unavailableCount) {
      return true;
    }
    setData(newest);
    return false;
  }

  function content() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!cart) {
      return (
        <SkeletonGroup label={t("Loading checkout...", "চেকআউট লোড হচ্ছে...")}>
          <Skeleton className="h-[94px]" />
          <Skeleton className="h-[74px]" />
          <Skeleton className="h-[112px]" />
          <Skeleton className="h-[105px]" />
        </SkeletonGroup>
      );
    }

    const empty = cart.groups.length === 0;
    if (empty || cart.unavailableCount > 0) {
      return (
        <div className={`${CARD} flex flex-col items-center gap-3 p-6 text-center`}>
          <p>
            {empty
              ? t("Your cart is empty.", "আপনার কার্ট খালি।")
              : t(
                  "Some items in your cart are not available now.",
                  "আপনার কার্টের কিছু পণ্য এখন পাওয়া যাচ্ছে না।",
                )}
          </p>
          <Link href="/cart" className={buttonClass()}>
            {t("Open cart", "কার্ট খুলুন")}
          </Link>
        </div>
      );
    }

    return (
      <>
        <section className={`${CARD} flex flex-col gap-2`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold">{t("Delivery address", "ডেলিভারির ঠিকানা")}</h2>
            {address && !changing && (
              <button
                type="button"
                onClick={() => setChanging(true)}
                className="relative text-sm font-semibold text-primary after:absolute after:-inset-3"
              >
                {t("Change", "বদলান")}
              </button>
            )}
          </div>
          {address && (
            <p className="text-sm break-words text-muted">
              {address.recipientName} · {address.phone}
              <br />
              {address.addressLine}, {address.upazila}, {address.district}
            </p>
          )}
          {(changing || !address) && (
            <AddressSelect
              label={t("Deliver to", "যে ঠিকানায় যাবে")}
              addresses={addresses}
              value={addressId || (cart.addressId ?? "")}
              disabled={loading || order.busy}
              onChange={setAddressId}
              thisPage="/checkout"
            />
          )}
        </section>

        <h2 className="text-lg font-semibold">{t("Payment method", "পেমেন্ট পদ্ধতি")}</h2>
        <div className="rounded-card border border-primary bg-primary-soft p-3">
          <p className="font-semibold">✓ {t("Cash on delivery", "ক্যাশ অন ডেলিভারি")}</p>
          <p className="text-xs text-muted">
            {t("Pay the transporter when produce arrives", "পণ্য পৌঁছালে পরিবহনকারীকে টাকা দিন")}
          </p>
        </div>

        <Textarea
          label={t("Note (optional)", "নোট (ঐচ্ছিক)")}
          placeholder={t("Call before delivery", "ডেলিভারির আগে ফোন দিন")}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        {cart.groups.some((group) => group.deliveryErrorCode) && <DeliveryFeeError />}
        <section className={`${CARD} flex flex-col gap-2`}>
          <MoneyLine label={t("Items total", "পণ্যের মোট")} amount={cart.itemsTotal} />
          <MoneyLine label={t("Delivery total", "ডেলিভারি মোট")} amount={cart.deliveryTotal} />
          <MoneyLine label={t("Grand total", "সর্বমোট")} amount={cart.grandTotal} strong />
        </section>

        <PlaceOrderBar
          total={cart.grandTotal}
          disabled={loading || !cart.addressId}
          order={order}
          onPlace={() =>
            order.place(sameTotal, "/orders/checkout", {
              addressId: cart.addressId,
              paymentMethod: "CASH_ON_DELIVERY",
              note: note.trim() || undefined,
            })
          }
        />
      </>
    );
  }

  return (
    <BuyerShell title={{ en: "Checkout", bn: "চেকআউট" }} backHref="/cart">
      <div className="flex max-w-[770px] flex-col gap-3">{content()}</div>
    </BuyerShell>
  );
}
