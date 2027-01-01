"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PillTabs } from "@/features/admin/PillTabs";
import { SettingsCategories } from "@/features/admin/SettingsCategories";
import { SettingsDelivery } from "@/features/admin/SettingsDelivery";
import { SettingsFuelPrice } from "@/features/admin/SettingsFuelPrice";
import { SettingsPlans } from "@/features/admin/SettingsPlans";

const TABS = [
  { key: "categories", href: "/admin/settings", en: "Categories", bn: "ক্যাটাগরি" },
  { key: "fuel", href: "/admin/settings?tab=fuel", en: "Fuel price", bn: "জ্বালানির দাম" },
  { key: "delivery", href: "/admin/settings?tab=delivery", en: "Delivery formula", bn: "ডেলিভারি সূত্র" },
  { key: "plans", href: "/admin/settings?tab=plans", en: "Plans", bn: "প্ল্যান" },
];

export default function AdminSettingsPage() {
  return (
    <Suspense>
      <Settings />
    </Suspense>
  );
}

function Settings() {
  const tab = useSearchParams().get("tab");
  const current = TABS.some(({ key }) => key === tab) ? tab : "categories";
  const tabs = <PillTabs tabs={TABS} current={current ?? "categories"} />;

  // In the design the delivery form is a narrow card with the tabs inside it.
  if (current === "delivery") {
    return (
      <section className="flex w-full flex-col gap-4 md:mx-auto md:max-w-[600px] md:rounded-panel md:border md:border-border md:bg-white md:p-7">
        {tabs}
        <SettingsDelivery />
      </section>
    );
  }
  return (
    <>
      {tabs}
      {current === "fuel" && <SettingsFuelPrice />}
      {current === "plans" && <SettingsPlans />}
      {current === "categories" && <SettingsCategories />}
    </>
  );
}
