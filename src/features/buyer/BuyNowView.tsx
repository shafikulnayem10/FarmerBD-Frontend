"use client";

import Link from "next/link";
import { useState } from "react";
import { LuLeaf } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { ErrorState } from "@/components/ErrorState";
import { Select, Textarea } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { AddressSelect } from "@/features/buyer/AddressSelect";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatMoney, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import { DeliveryFeeError, MoneyLine } from "@/features/buyer/MoneyLine";
import { PlaceOrderBar, usePlaceOrder } from "@/features/buyer/PlaceOrder";
import { quantitySchema } from "@/features/buyer/quantitySchema";
import type { DeliveryAddress, PaymentMethod, ProductDetails } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

/** GET /deliveries/fare-estimate: the same calculation as the real order. */
interface Fare {
  fee: number;
  distanceKm: number;
}

const roundMoney = (amount: number) => Math.round(amount * 100) / 100;

interface BuyNowOrderProps {
  product: ProductDetails;
  quantity: number;
  address: DeliveryAddress;
  onProduct: (product: ProductDetails) => void;
  /** The address field */
  children: React.ReactNode;
}

function BuyNowOrder({ product, quantity, address, onProduct, children }: Readonly<BuyNowOrderProps>) {
  const { t } = useLanguage();
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("CASH_ON_DELIVERY");
  const order = usePlaceOrder();

  const farePath = `/deliveries/fare-estimate?from=${encodeURIComponent(product.farmer?.district ?? "")}&to=${encodeURIComponent(address.district)}`;
  const fare = useApi<Fare>(farePath);

  const unit = t(UNIT_LABELS[product.unit].en, UNIT_LABELS[product.unit].bn);
  const subtotal = roundMoney(product.pricePerUnit * quantity);
  const fee = !fare.loading && fare.data ? fare.data.fee : null;
  const total = fee === null ? null : roundMoney(subtotal + fee);

  async function sameTotal() {
    const [newProduct, newFare] = await Promise.all([
      api.get<ProductDetails>(`/products/${product.id}`),
      api.get<Fare>(farePath),
    ]);
    const { pricePerUnit, availableQuantity } = newProduct.data;
    const same = pricePerUnit === product.pricePerUnit && availableQuantity >= quantity && newFare.data.fee === fee;
    if (!same) {
      onProduct(newProduct.data);
      fare.setData(newFare.data);
    }
    return same;
  }

  return (
    <>
      <section className="flex flex-col gap-2 rounded-card border border-border bg-white p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
            <LuLeaf className="h-[22px] w-[22px]" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold break-words">{product.name}</h2>
            <p className="text-xs text-muted">
              {formatQuantity(quantity)} {unit} × {formatMoney(product.pricePerUnit)}
            </p>
          </div>
          <p className="text-sm font-bold">{formatMoney(subtotal)}</p>
        </div>
        <MoneyLine
          label={
            fee === null
              ? t("Delivery fee", "ডেলিভারি ফি")
              : t(`Delivery fee (${fare.data?.distanceKm} km)`, `ডেলিভারি ফি (${fare.data?.distanceKm} কিমি)`)
          }
          amount={fee}
        />
        <MoneyLine label={t("Total", "মোট")} amount={total} strong />
        {fare.error && <DeliveryFeeError />}
      </section>

      {children}

      <Select
        label={t("Payment method", "পেমেন্ট পদ্ধতি")}
        value={method}
        disabled={order.busy}
        onChange={(event) => setMethod(event.target.value as PaymentMethod)}
      >
        <option value="CASH_ON_DELIVERY">{t("Cash on delivery", "ক্যাশ অন ডেলিভারি")}</option>
        <option value="STRIPE">{t("Online card payment (Stripe)", "অনলাইন কার্ড পেমেন্ট (Stripe)")}</option>
      </Select>
      <Textarea
        label={t("Note (optional)", "নোট (ঐচ্ছিক)")}
        placeholder={t("Call before delivery", "ডেলিভারির আগে ফোন দিন")}
        maxLength={500}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <PlaceOrderBar
        total={total}
        disabled={false}
        order={order}
        onPlace={() =>
          order.place(sameTotal, "/orders/buy-now", {
            productId: product.id,
            quantity,
            addressId: address.id,
            paymentMethod: method,
            note: note.trim() || undefined,
          })
        }
      />
    </>
  );
}

export function BuyNowView({ productId, quantity }: Readonly<{ productId: string; quantity: string }>) {
  const { t } = useLanguage();
  const product = useApi<ProductDetails>(`/products/${productId}`);
  const addresses = useApi<DeliveryAddress[]>("/buyers/me/addresses");
  const [addressId, setAddressId] = useState("");

  function content() {
    const problem = product.error;
    if (problem) return <ErrorState message={problem} onRetry={product.reload} />;
    if (!product.data || (addresses.loading && !addresses.data)) {
      return (
        <SkeletonGroup label={t("Loading checkout...", "চেকআউট লোড হচ্ছে...")}>
          <Skeleton className="h-[133px]" />
          <Skeleton className="h-[68px]" />
          <Skeleton className="h-[68px]" />
          <Skeleton className="h-[112px]" />
        </SkeletonGroup>
      );
    }

    const { minOrderQuantity, availableQuantity, unit, status } = product.data;
    const unitName = t(UNIT_LABELS[unit].en, UNIT_LABELS[unit].bn);
    const checked = quantitySchema(t, minOrderQuantity, availableQuantity, unitName).safeParse(quantity);
    if (!checked.success || status !== "ACTIVE") {
      return (
        <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-white p-6 text-center">
          <p role="alert" className="text-danger">
            {checked.error?.issues[0].message ?? t("This product is out of stock.", "এই পণ্যের স্টক শেষ।")}
          </p>
          <Link href={`/products/${productId}`} className={buttonClass()}>
            {t("Back to the product", "পণ্যে ফিরে যান")}
          </Link>
        </div>
      );
    }

    // The list starts with the default address.
    const address = addresses.data?.find((item) => item.id === addressId) ?? addresses.data?.[0];
    const addressField = (
      <AddressSelect
        label={t("Delivery address", "ডেলিভারির ঠিকানা")}
        addresses={addresses}
        value={address?.id ?? ""}
        onChange={setAddressId}
        thisPage={`/checkout/buy-now?product=${productId}&quantity=${quantity}`}
      />
    );
    if (!address) return addressField;
    return (
      <BuyNowOrder product={product.data} quantity={checked.data} address={address} onProduct={product.setData}>
        {addressField}
      </BuyNowOrder>
    );
  }

  return (
    <BuyerShell title={{ en: "Buy now", bn: "এখনই কিনুন" }} backHref={`/products/${productId}`}>
      <div className="flex max-w-[600px] flex-col gap-3">{content()}</div>
    </BuyerShell>
  );
}
