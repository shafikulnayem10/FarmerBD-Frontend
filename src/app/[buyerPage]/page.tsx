import { RequireRole } from "@/components/RequireRole";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { T } from "@/features/buyer/T";

export const dynamicParams = false; 

export function generateStaticParams() {
  return ["cart", "orders", "saved", "account"].map((buyerPage) => ({ buyerPage }));
}

export default function BuyerComingSoonPage() {
  return (
    <RequireRole role="BUYER">
      <BuyerShell>
        <p className="py-10 text-center text-muted">
          <T en="This page is coming soon." bn="এই পেজটি শীঘ্রই আসছে।" />
        </p>
      </BuyerShell>
    </RequireRole>
  );
}