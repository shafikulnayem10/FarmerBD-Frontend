"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LuArrowRight, LuHeart, LuLeaf } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatMoney, UNIT_LABELS } from "@/features/buyer/format";
import type { WishlistItem } from "@/features/buyer/types";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";

const GRID = "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4";

function WishlistCard({ item, onRemoved }: Readonly<{ item: WishlistItem; onRemoved: () => void }>) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const { name } = item.product;
  const details = item.available ? item.product : null;

  async function remove() {
    setBusy(true);
    try {
      await api.delete(`/wishlist/${item.productId}`);
      showToast({ title: t("Removed from saved", "সেভ থেকে সরানো হয়েছে"), message: name });
      onRemoved();
    } catch (reason) {
      showToast({ kind: "error", title: errorText(reason, t) });
      setBusy(false);
    }
  }

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-white">
      <div className="relative flex h-[118px] items-center justify-center bg-primary-soft text-primary">
        {details?.primaryImageUrl ? (
          <Image
            src={details.primaryImageUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 300px, 50vw"
            className="object-cover"
          />
        ) : (
          <LuLeaf className="h-8 w-8" aria-hidden />
        )}
        {details && !details.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
            {t("Out of stock", "স্টক শেষ")}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 p-2">
        <h2 className="truncate text-sm font-semibold">{name}</h2>
        {details ? (
          <>
            <p className="text-[15px] font-bold text-primary">
              {formatMoney(details.pricePerUnit)} / {t(UNIT_LABELS[details.unit].en, UNIT_LABELS[details.unit].bn)}
            </p>
            <p className="truncate text-xs text-muted">
              {[details.farmer.farmName, details.farmer.district && t(details.farmer.district, placeBn(details.farmer.district))].filter(Boolean).join(" · ")}
            </p>
          </>
        ) : (
          <p className="text-xs text-danger">
            {t("This product is no longer available.", "এই পণ্যটি আর পাওয়া যাচ্ছে না।")}
          </p>
        )}
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          aria-label={`${t("Saved · Remove", "সেভ করা · সরান")}: ${name}`}
          className="relative mt-auto self-start py-1 text-xs font-medium after:absolute after:-inset-x-2 after:-inset-y-1.5 hover:underline disabled:text-muted"
        >
          <span aria-hidden>♥ </span>
          {t("Saved · Remove", "সেভ করা · সরান")}
        </button>
        {details && (
          <Link
            href={`/products/${item.productId}`}
            aria-label={`${t("View details", "বিস্তারিত দেখুন")}: ${name}`}
            className="relative mt-1 flex h-8 items-center justify-center gap-1 rounded-full bg-primary text-xs font-semibold text-white after:absolute after:inset-x-0 after:-inset-y-1.5 hover:bg-primary-deep"
          >
            {t("View details", "বিস্তারিত দেখুন")}
            <LuArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        )}
      </div>
    </li>
  );
}

export function Wishlist() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const { data: items, meta, loading, error, reload } = useApi<WishlistItem[]>(`/wishlist?limit=12&page=${page}`);

  function afterRemove() {
    // The last product of a page was removed: show the page before.
    if (items?.length === 1 && page > 1) setPage(page - 1);
    else reload();
  }

  function content() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!items) {
      return (
        <SkeletonGroup label={t("Loading saved products...", "সেভ করা পণ্য লোড হচ্ছে...")} className={GRID}>
          {[1, 2, 3, 4].map((box) => (
            <Skeleton key={box} className="h-[266px]" />
          ))}
        </SkeletonGroup>
      );
    }
    if (items.length === 0) {
      return (
        <EmptyState
          size="small"
          icon={<LuHeart aria-hidden />}
          title={t("Nothing saved yet", "এখনো কিছু সেভ করা নেই")}
          message={t("Tap the heart on a product to save it.", "সেভ করতে পণ্যের হার্টে চাপুন।")}
          action={
            <Link href="/marketplace" className={buttonClass()}>
              {t("Browse marketplace", "মার্কেটপ্লেস দেখুন")}
            </Link>
          }
        />
      );
    }
    return (
      <>
        <ul className={GRID}>
          {items.map((item) => (
            <WishlistCard key={item.productId} item={item} onRemoved={afterRemove} />
          ))}
        </ul>
        <Pagination meta={meta} page={page} disabled={loading} onChange={setPage} />
      </>
    );
  }

  return (
    <BuyerShell title={{ en: "Wishlist", bn: "সেভ করা পণ্য" }} tabPage>
      <div className="flex flex-col gap-4">{content()}</div>
    </BuyerShell>
  );
}
