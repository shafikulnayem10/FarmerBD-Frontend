import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LuLeaf } from "react-icons/lu";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { FarmerProducts } from "@/features/buyer/FarmerProducts";
import { MarketplaceSkeleton } from "@/features/buyer/MarketplaceResults";
import { ServerError } from "@/features/buyer/PageStates";
import { loadFarmer } from "@/features/buyer/publicData";
import { T } from "@/features/buyer/T";
import { placeBn } from "@/lib/locations";

interface FarmerPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

const TITLE = { en: "Farmer page", bn: "কৃষকের পাতা" };

export async function generateMetadata({ params }: FarmerPageProps): Promise<Metadata> {
  const { data } = await loadFarmer((await params).id);
  return { title: `${data?.farmName ?? TITLE.en} | FarmerBD`, description: data?.bio ?? undefined };
}

export default async function FarmerPage({ params, searchParams }: Readonly<FarmerPageProps>) {
  const { data: farmer, error } = await loadFarmer((await params).id);

  if (error) {
    return (
      <BuyerShell title={TITLE}>
        <ServerError message={error} />
      </BuyerShell>
    );
  }
  if (!farmer) notFound();

  const wanted = Number((await searchParams).page);
  const page = Number.isInteger(wanted) && wanted >= 1 && wanted <= 10000 ? wanted : 1;
  const place = [farmer.upazila, farmer.district].filter(Boolean).join(", ");

  return (
    <BuyerShell title={TITLE}>
      <div className="flex flex-col gap-4">
        <section className="flex items-center gap-3 rounded-card border border-border bg-white p-3">
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary">
            {farmer.profileImageUrl ? (
              <Image src={farmer.profileImageUrl} alt="" fill sizes="56px" className="object-cover" />
            ) : (
              <LuLeaf className="h-7 w-7" aria-hidden />
            )}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-bold break-words">{farmer.farmName ?? <T en="Farm" bn="খামার" />}</h2>
            <p className="text-sm text-muted">
              <T en={place} bn={placeBn(place)} />
              {farmer.ratingAvg !== null && ` · ★ ${farmer.ratingAvg.toFixed(1)} (${farmer.reviewCount})`}
            </p>
            {farmer.verified && (
              <span className="mt-1 inline-block rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold uppercase text-primary">
                <T en="Verified" bn="যাচাইকৃত" />
              </span>
            )}
          </div>
        </section>
        <h2 className="text-lg font-semibold">
          <T en={`Products (${farmer.productCount})`} bn={`পণ্য (${farmer.productCount})`} />
        </h2>
        <Suspense key={page} fallback={<MarketplaceSkeleton />}>
          <FarmerProducts farmerId={farmer.id} page={page} />
        </Suspense>
      </div>
    </BuyerShell>
  );
}