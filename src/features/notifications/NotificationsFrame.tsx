"use client";

import { BuyerShell } from "@/features/buyer/BuyerShell";
import { FarmerShell } from "@/features/farmer/FarmerShell";
import { ROLE_HOME, useAuth } from "@/lib/auth";

export function NotificationsFrame({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "FARMER") return <FarmerShell>{children}</FarmerShell>;

  return (
    <BuyerShell title={{ en: "Notifications", bn: "নোটিফিকেশন" }} backHref={ROLE_HOME[user.role]}>
      {children}
    </BuyerShell>
  );
}
