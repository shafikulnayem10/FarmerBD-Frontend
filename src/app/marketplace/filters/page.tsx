import type { Metadata } from "next";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { marketplaceLink, readFilters, type SearchParams } from "@/features/buyer/filters";
import { FiltersForm } from "@/features/buyer/FiltersForm";

export const metadata: Metadata = { title: "Filters | FarmerBD" };

export default async function FiltersPage({ searchParams }: Readonly<{ searchParams: SearchParams }>) {
  const filters = await readFilters(searchParams);

  return (
    <BuyerShell title={{ en: "Filters", bn: "ফিল্টার" }} backHref={marketplaceLink(filters)}>
      <FiltersForm filters={filters} />
    </BuyerShell>
  );
}