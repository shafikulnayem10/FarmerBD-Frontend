import { notFound } from "next/navigation";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { T } from "@/features/buyer/T";

// "Coming soon" for account pages that are not built yet.
// A real folder, for example account/profile, automatically replaces this for that page.
const TITLES: Record<string, { en: string; bn: string }> = {
  reviews: { en: "My reviews", bn: "আমার রিভিউ" },
  reports: { en: "My product reports", bn: "আমার পণ্য রিপোর্ট" },
  purchases: { en: "Purchases report", bn: "কেনাকাটার রিপোর্ট" },
  password: { en: "Change password", bn: "পাসওয়ার্ড বদলান" },
};

export default async function AccountComingSoonPage({ params }: Readonly<{ params: Promise<{ section: string }> }>) {
  const title = TITLES[(await params).section];
  if (!title) notFound();

  return (
    <BuyerShell title={title} backHref="/account">
      <p className="py-10 text-center text-muted">
        <T en="This page is coming soon." bn="এই পেজটি শীঘ্রই আসছে।" />
      </p>
    </BuyerShell>
  );
}
