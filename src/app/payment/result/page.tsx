"use client";

import { Suspense } from "react";
import { LuWallet } from "react-icons/lu";
import { EmptyState } from "@/components/EmptyState";
import { RequireRole } from "@/components/RequireRole";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { PaymentResult } from "@/features/buyer/PaymentResult";
import { FarmerShell } from "@/features/farmer/FarmerShell";
import { SubscriptionResult } from "@/features/farmer/SubscriptionResult";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

function Result() {
  const { user } = useAuth();
  const { t } = useLanguage();
  if (!user) return null;

  if (user.role === "BUYER") return <PaymentResult />;
  if (user.role === "FARMER") {
    return (
      <FarmerShell>
        <Suspense>
          <SubscriptionResult />
        </Suspense>
      </FarmerShell>
    );
  }

  return (
    <BuyerShell title={{ en: "Payment result", bn: "পেমেন্টের ফলাফল" }} backHref={ROLE_HOME[user.role]}>
      <EmptyState
        tone="info"
        icon={<LuWallet aria-hidden />}
        title={t("Coming soon", "শীঘ্রই আসছে")}
        message={t("The order payment result is not ready yet.", "অর্ডারের পেমেন্ট ফলাফল এখনো তৈরি হয়নি।")}
      />
    </BuyerShell>
  );
}

export default function PaymentResultPage() {
  return (
    <RequireRole>
      <Result />
    </RequireRole>
  );
}
