"use client";

import Link from "next/link";
import { useState } from "react";
import { LuShoppingCart, LuTriangleAlert } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Select } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { CartItemRow } from "@/features/buyer/CartItemRow";
import { formatMoney } from "@/features/buyer/format";
import type { Cart, DeliveryAddress } from "@/features/buyer/types";
import { api, ApiError, type ApiResult } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const CARD = "rounded-card border border-border bg-white p-3";

/** One line with a label on the left and money on the right. "—" when it is not known. */
function MoneyLine({ label, amount, strong = false }: Readonly<{ label: string; amount: number | null; strong?: boolean }>) {
  return (
    <p className={`flex justify-between gap-3 ${strong ? "font-semibold" : "text-sm"}`}>
      <span className={strong ? "" : "text-muted"}>{label}</span>
      <span className={strong ? "font-bold" : "font-medium"}>{amount === null ? "—" : formatMoney(amount)}</span>
    </p>
  );
}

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

    const addressField = addresses.error ? (
      <p role="alert" className="text-sm text-danger">
        {t("Could not load your addresses.", "আপনার ঠিকানা আনা যায়নি।")}{" "}
        <button type="button" onClick={addresses.reload} className="min-h-11 font-semibold underline">
          {t("Retry", "আবার চেষ্টা করুন")}
        </button>
      </p>
    ) : addresses.data?.length === 0 ? (
      <div className="flex flex-col gap-2 text-sm">
        <p>{t("Add a delivery address to see the delivery fee.", "ডেলিভারি ফি দেখতে একটি ঠিকানা যোগ করুন।")}</p>
        <Link href="/account/addresses/new?from=cart" className={buttonClass({ variant: "secondary" })}>
          {t("Add address", "ঠিকানা যোগ করুন")}
        </Link>
      </div>
    ) : (
      <Select
        label={t("Deliver to", "ডেলিভারির ঠিকানা")}
        value={addressId || (cart.addressId ?? "")}
        disabled={busy || !addresses.data}
        onChange={(event) => setAddressId(event.target.value)}
      >
        {!addresses.data && <option value={cart.addressId ?? ""}>{t("Loading...", "লোড হচ্ছে...")}</option>}
        {addresses.data?.map((address) => (
          <option key={address.id} value={address.id}>
            {address.label} — {address.upazila}, {address.district}
          </option>
        ))}
      </Select>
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
                    {group.farmerDistrict}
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
                {group.deliveryMessage && (
                  <p role="alert" className="flex gap-2 rounded-control bg-danger-soft p-3 text-sm font-medium">
                    <LuTriangleAlert className="mt-0.5 h-[18px] w-[18px] shrink-0 text-danger" aria-hidden />
                    {t(
                      "Delivery fee can’t be calculated right now. Please try again later.",
                      "এখন ডেলিভারি ফি হিসাব করা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।",
                    )}
                  </p>
                )}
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
