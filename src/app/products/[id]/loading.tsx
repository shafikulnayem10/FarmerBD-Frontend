import { Skeleton } from "@/components/Skeleton";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { T } from "@/features/buyer/T";

export default function ProductLoading() {
  return (
    <BuyerShell title={{ en: "Product details", bn: "পণ্যের বিবরণ" }} desktopTitle={false} cartIcon>
      <div role="status" className="flex animate-pulse flex-col gap-4 lg:grid lg:grid-cols-[499px_1fr] lg:gap-x-8">
        <span className="sr-only">
          <T en="Loading..." bn="লোড হচ্ছে..." />
        </span>
        <Skeleton className="h-[200px] md:h-[440px]" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-5" />
          <Skeleton className="h-16" />
          <Skeleton className="h-[66px]" />
        </div>
      </div>
    </BuyerShell>
  );
}