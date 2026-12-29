"use client";

// "Coming soon" for farmer pages that are not built yet. The title is in the header.
// A real folder, for example farmer/profile/page.tsx, automatically replaces this for that page.
import { notFound, useParams } from "next/navigation";
import { useLanguage } from "@/lib/language";

const SECTIONS = ["products", "orders", "analytics", "profile", "subscription", "reports", "password"];

export default function FarmerComingSoonPage() {
  const { section } = useParams<{ section: string }>();
  const { t } = useLanguage();
  if (!SECTIONS.includes(section)) notFound();

  return <p className="text-muted">{t("This page is coming soon.", "এই পেজটি শীঘ্রই আসছে।")}</p>;
}