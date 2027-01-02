import Link from "next/link";
import { LuChevronRight, LuLeaf } from "react-icons/lu";
import { formatDate, formatMoney, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import { T } from "@/features/buyer/T";
import type { ProductDetails } from "@/features/buyer/types";
import { placeBn } from "@/lib/locations";


export function ProductInfo({ product }: Readonly<{ product: ProductDetails }>) {
  const unit = UNIT_LABELS[product.unit];
  const { farmer, harvestDate } = product;
  const { averagePrice, listingCount } = product.priceComparison;
  const inStock = product.status === "ACTIVE";
  const available = formatQuantity(product.availableQuantity);
  const minimum = formatQuantity(product.minOrderQuantity);

  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold break-words md:text-[32px]">{product.name}</h1>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xl font-bold text-primary md:text-[28px]">
          {formatMoney(product.pricePerUnit)} / <T {...unit} />
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
            inStock ? "bg-primary-soft text-primary" : "bg-warning-soft text-warning"
          }`}
        >
          {inStock ? <T en="In stock" bn="স্টকে আছে" /> : <T en="Out of stock" bn="স্টক শেষ" />}
        </span>
      </div>
      <p className="text-sm text-muted">
        <T
          en={`Available ${available} ${unit.en} · Minimum order ${minimum} ${unit.en}`}
          bn={`মজুদ ${available} ${unit.bn} · সর্বনিম্ন অর্ডার ${minimum} ${unit.bn}`}
        />
        {harvestDate && (
          <T en={` · Harvest ${formatDate(harvestDate, "en")}`} bn={` · সংগ্রহ ${formatDate(harvestDate, "bn")}`} />
        )}
      </p>
      {averagePrice !== null && (
        <p className="text-xs text-muted">
          <T
            en={`Average price ${formatMoney(averagePrice)} from ${listingCount} listings`}
            bn={`${listingCount}টি লিস্টিং থেকে গড় দাম ${formatMoney(averagePrice)}`}
          />
        </p>
      )}
      {product.description && (
        <p className="whitespace-pre-line text-sm break-words md:text-base">{product.description}</p>
      )}
      {farmer && (
        <Link
          href={`/farmers/${farmer.id}`}
          className="flex items-center gap-3 rounded-card border border-border bg-white p-3 hover:border-primary"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
            <LuLeaf className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {farmer.farmName ?? <T en="Farm" bn="খামার" />}
            </span>
            <span className="block text-xs text-muted">
              <T
                en={[farmer.district, farmer.upazila].filter(Boolean).join(", ")}
                bn={placeBn([farmer.district, farmer.upazila].filter(Boolean).join(", "))}
              />
              {farmer.verified && <T en=" · Verified farmer" bn=" · যাচাইকৃত কৃষক" />}
            </span>
          </span>
          <LuChevronRight className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden />
        </Link>
      )}
    </section>
  );
}