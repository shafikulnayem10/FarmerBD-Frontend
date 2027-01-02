"use client";

import Link from "next/link";
import { useState } from "react";
import { LuShoppingCart } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { AddressSelect } from "@/features/buyer/AddressSelect";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { CartItemRow } from "@/features/buyer/CartItemRow";
import { DeliveryFeeError, MoneyLine } from "@/features/buyer/MoneyLine";
import type { Cart, DeliveryAddress } from "@/features/buyer/types";
import { api, ApiError, type ApiResult } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";

const CARD = "rounded-card border border-border bg-white p-3";

export function CartView() {
  const { t } = useLanguage();
  // "" means the default address of the buyer.
  const [addressId, setAddressId] = useState("");
  const { data: cart, loading, error, reload, setData } = useApi<Cart>(`/cart${addressId && `?addressId=${addressId}`}`);
  const addresses = useApi<DeliveryAddress[]>("/buyers/me/addresses");
  const [saving, setSaving] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearError, setClearError] = useState("");

  const busy = saving || loading;

  /** Runs one cart change. Returns the error message, or "" when it worked. */
  async function change(request: () => Promise<ApiResult<Cart>>) {
    setSaving(true);
    try {
      const { data } = await request();
      // The answer has the fee for the default address, so another address needs a new load.
      if (addressId) reload();
      else setData(data);
      return "";
    } catch (reason) {
      // The stock or price changed: show the newest cart next to the message.
      if (reason instanceof ApiError && reason.status >= 400 && reason.status < 500) reload();
      return errorText(reason, t);
    } finally {
      setSaving(false);
    }
  }

  async function clearCart() {
    const message = await change(() => api.delete<Cart>("/cart"));
    setClearError(message);
    if (message) return;
    setClearOpen(false);
    showToast({ title: t("Cart cleared", "কার্ট খালি হয়েছে") });
  }

  const empty = cart?.groups.length === 0;

  function content() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!cart) {
      return (
        <SkeletonGroup
          label={t("Loading cart...", "কার্ট লোড হচ্ছে...")}
          className="grid gap-3 md:grid-cols-[1fr_320px] md:gap-6"
        >
          <Skeleton className="h-[226px]" />
          <Skeleton className="h-[226px]" />
        </SkeletonGroup>
      );
    }
    if (empty) {
      return (
        <EmptyState
          size="small"
          icon={<LuShoppingCart aria-hidden />}
          title={t("Your cart is empty", "আপনার কার্ট খালি")}
          message={t("Browse fresh produce from verified farmers.", "যাচাইকৃত কৃষকদের তাজা পণ্য দেখুন।")}
          action={
            <Link href="/marketplace" className={buttonClass()}>
              {t("Browse marketplace", "মার্কেটপ্লেস দেখুন")}
            </Link>
          }
        />
      );
    }

    const addressField = (
      <AddressSelect
        label={t("Deliver to", "ডেলিভারির ঠিকানা")}
        addresses={addresses}
        value={addressId || (cart.addressId ?? "")}
        disabled={busy}
        onChange={setAddressId}
        thisPage="/cart"
      />
    );

    const ready = cart.unavailableCount === 0 && cart.grandTotal !== null && !busy;
    const checkoutLabel = t("Proceed to checkout", "চেকআউটে যান");
    const checkout = ready ? (
      <Link href={`/checkout?addressId=${cart.addressId}`} className={buttonClass()}>
        {checkoutLabel}
      </Link>
    ) : (
      <Button disabled>{checkoutLabel}</Button>
    );

    return (
      <div className="flex flex-col gap-3" aria-busy={busy}>
        <div className="md:hidden">{addressField}</div>
        <div className="grid gap-3 md:grid-cols-[1fr_320px] md:items-start md:gap-6">
          <ul className="flex min-w-0 flex-col gap-3">
            {cart.groups.map((group) => (
              <li key={group.farmerId} className={`${CARD} flex flex-col gap-2`}>
                <div>
                  <h2 className="text-sm font-bold break-words">{group.farmName ?? t("Farm", "খামার")}</h2>
                  <p className="text-xs text-muted">
                    {group.farmerDistrict && t(group.farmerDistrict, placeBn(group.farmerDistrict))}
                    {group.deliveryDistanceKm !== null &&
                      ` · ${group.deliveryDistanceKm} ${t("km", "কিমি")}`}
                  </p>
                </div>
                <ul className="flex flex-col gap-4">
                  {group.items.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      busy={busy}
                      onQuantity={(quantity) => change(() => api.patch<Cart>(`/cart/items/${item.id}`, { quantity }))}
                      onRemove={() => change(() => api.delete<Cart>(`/cart/items/${item.id}`))}
                    />
                  ))}
                </ul>
                {group.deliveryFee !== null && (
                  <>
                    <MoneyLine label={t("Delivery fee", "ডেলিভারি ফি")} amount={group.deliveryFee} />
                    <MoneyLine label={t("Group total", "গ্রুপ মোট")} amount={group.subtotal + group.deliveryFee} strong />
                  </>
                )}
                {group.deliveryMessage && <DeliveryFeeError />}
              </li>
            ))}
          </ul>

          <section className={`${CARD} flex flex-col gap-2 md:gap-3 md:p-4`}>
            <div className="hidden md:block">{addressField}</div>
            <MoneyLine label={t("Items total", "পণ্যের মোট")} amount={cart.itemsTotal} />
            <MoneyLine label={t("Delivery total", "ডেলিভারি মোট")} amount={cart.deliveryTotal} />
            <MoneyLine label={t("Grand total", "সর্বমোট")} amount={cart.grandTotal} strong />
            {cart.unavailableCount > 0 && (
              <p className="text-sm text-danger">
                {t(
                  "Change or remove the unavailable items to continue.",
                  "এগিয়ে যেতে যে পণ্য পাওয়া যাচ্ছে না সেগুলো বদলান বা সরান।",
                )}
              </p>
            )}
            <div className="hidden justify-center md:flex">{checkout}</div>
          </section>
        </div>

        <Button
          variant="ghost"
          className="min-w-45 self-center"
          disabled={busy}
          onClick={() => {
            setClearError("");
            setClearOpen(true);
          }}
        >
          {t("Clear cart", "কার্ট খালি করুন")}
        </Button>

        <div className="-mx-4 -mb-4 flex justify-center border-t border-border bg-white p-3 md:hidden">{checkout}</div>
      </div>
    );
  }

  return (
    <BuyerShell title={{ en: "Cart", bn: "কার্ট" }} desktopTitle={false} tabPage={empty}>
      <h1 className="sr-only text-[28px] font-bold md:not-sr-only md:mb-4 md:block md:text-center">
        {t("Your cart", "আপনার কার্ট")}
      </h1>
      {content()}
      <ConfirmDialog
        open={clearOpen}
        title={t("Clear the whole cart?", "পুরো কার্ট খালি করবেন?")}
        message={t("All items will be removed.", "সব পণ্য সরানো হবে।")}
        cancelLabel={t("Keep items", "পণ্য রাখুন")}
        confirmLabel={t("Clear cart", "কার্ট খালি করুন")}
        danger
        busy={saving}
        error={clearError}
        onConfirm={clearCart}
        onCancel={() => setClearOpen(false)}
      />
    </BuyerShell>
  );
}
