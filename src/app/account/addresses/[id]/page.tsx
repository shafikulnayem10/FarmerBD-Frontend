"use client";

// /account/addresses/new adds an address. /account/addresses/<id> changes one.
import { useParams, useSearchParams } from "next/navigation";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { AddressForm } from "@/features/buyer/AddressForm";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { NotFoundMessage } from "@/features/buyer/PageStates";
import type { DeliveryAddress } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

/** The backend has no "get one address", so the address is taken from the list. */
function EditAddress({ id, nextPage }: Readonly<{ id: string; nextPage: string }>) {
  const { t } = useLanguage();
  const { data: addresses, loading, error, reload } = useApi<DeliveryAddress[]>("/buyers/me/addresses");

  if (loading) {
    return (
      <SkeletonGroup label={t("Loading address...", "ঠিকানা লোড হচ্ছে...")} className="flex max-w-[720px] flex-col gap-3">
        {[1, 2, 3, 4, 5, 6].map((box) => (
          <Skeleton key={box} className="h-[68px]" />
        ))}
      </SkeletonGroup>
    );
  }
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const address = addresses?.find((item) => item.id === id);
  if (!address) return <NotFoundMessage title={{ en: "Address not found", bn: "ঠিকানাটি পাওয়া যায়নি" }} />;
  return <AddressForm address={address} nextPage={nextPage} />;
}

export default function AddressPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  // For example ?next=/cart: go back there after saving. Only pages of this site.
  const next = useSearchParams().get("next");
  const nextPage = next && /^\/[^/\\]/.test(next) ? next : "/account/profile";
  const title = isNew ? { en: "Add address", bn: "ঠিকানা যোগ করুন" } : { en: "Edit address", bn: "ঠিকানা সম্পাদনা" };

  return (
    <BuyerShell title={title} backHref={nextPage}>
      {isNew ? <AddressForm nextPage={nextPage} /> : <EditAddress id={id} nextPage={nextPage} />}
    </BuyerShell>
  );
}
