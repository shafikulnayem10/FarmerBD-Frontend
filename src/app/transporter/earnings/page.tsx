import { DeliveryHistory } from "@/features/transporter/DeliveryHistory";
import { EarningsSummary } from "@/features/transporter/EarningsSummary";

export default function EarningsPage() {
  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      <EarningsSummary />
      <DeliveryHistory />
    </div>
  );
}
