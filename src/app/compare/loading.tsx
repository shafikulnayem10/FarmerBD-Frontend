import { Skeleton } from "@/components/Skeleton";
import { BuyerShell } from "@/features/buyer/BuyerShell";

export default function CompareLoading() {
  return (
    <BuyerShell title={{ en: "Compare products", bn: "পণ্য তুলনা" }}>
      <Skeleton className="h-[310px] max-w-[760px] animate-pulse" />
    </BuyerShell>
  );
}
