"use client";

// "Coming soon" for admin pages that are not built yet. The title is in the shell.
// A real folder, for example admin/users/page.tsx, automatically replaces this for that page.
import { notFound, useParams } from "next/navigation";
import { ADMIN_LINKS } from "@/features/admin/navigation";
import { useLanguage } from "@/lib/language";

export default function AdminComingSoonPage() {
  const { section } = useParams<{ section: string[] }>();
  const { t } = useLanguage();
  if (section[0] !== "analytics" && !ADMIN_LINKS.some((link) => link.key === section[0])) notFound();

  return <p className="text-muted">{t("This page is coming soon.", "এই পেজটি শীঘ্রই আসছে।")}</p>;
}
