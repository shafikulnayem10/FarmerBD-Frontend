"use client";

import { notFound, useParams } from "next/navigation";
import { LuTruck } from "react-icons/lu";
import { EmptyState } from "@/components/EmptyState";
import { useLanguage } from "@/lib/language";

// Gets its own page with issue #36.
const NOT_READY = ["earnings"];

export default function TransporterSectionPage() {
  const { t } = useLanguage();
  const { section } = useParams<{ section: string }>();
  if (!NOT_READY.includes(section)) notFound();

  return (
    <EmptyState
      icon={<LuTruck aria-hidden />}
      title={t("Coming soon", "শীঘ্রই আসছে")}
      message={t("This page is not ready yet.", "এই পেজ এখনো তৈরি হয়নি।")}
    />
  );
}
