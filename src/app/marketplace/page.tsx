import type { Metadata } from "next";
import { Suspense } from "react";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { marketplaceLink, readFilters, type SearchParams } from "@/features/buyer/filters";
import { MarketplaceBar } from "@/features/buyer/MarketplaceBar";
import { MarketplaceResults, MarketplaceSkeleton } from "@/features/buyer/MarketplaceResults";
import { T } from "@/features/buyer/T";

export const metadata: Metadata = {
  title: "Marketplace | FarmerBD",
  description: "Fresh produce from verified farmers across Bangladesh.",
};

export default async function MarketplacePage({ searchParams }: Readonly<{ searchParams: SearchParams }>) {
  const filters = await readFilters(searchParams);

  return (
    <BuyerShell>
      <div className="flex flex-col gap-3 md:gap-4">
        <div className="text-center">
          <h1 className="text-[22px] font-bold uppercase text-primary-deep md:text-3xl">
            <T en="Marketplace" bn="মার্কেটপ্লেস" />
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            <T
              en="Fresh produce from verified farmers across Bangladesh"
              bn="সারা বাংলাদেশের যাচাইকৃত কৃষকদের তাজা পণ্য"
            />
          </p>
        </div>
        <MarketplaceBar filters={filters} />
        {/* A new key shows the loading boxes again after every filter change. */}
        <Suspense key={marketplaceLink(filters, { page: filters.page })} fallback={<MarketplaceSkeleton />}>
          <MarketplaceResults filters={filters} />
        </Suspense>
      </div>
    </BuyerShell>
  );
}