import { Skeleton } from "@/components/Skeleton";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { MarketplaceSkeleton } from "@/features/buyer/MarketplaceResults";

export default function FarmerLoading() {
  return (
    <BuyerShell title={{ en: "Farmer page", bn: "কৃষকের পাতা" }}>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-[100px] animate-pulse" />
        <MarketplaceSkeleton />
      </div>
    </BuyerShell>
  );
}