"use client";

import { BuyerShell } from "@/features/buyer/BuyerShell";
import { FarmerShell } from "@/features/farmer/FarmerShell";
import { ROLE_HOME, useAuth } from "@/lib/auth";

export function AssistantFrame({ children, inChat = false }: Readonly<{ children: React.ReactNode; inChat?: boolean }>) {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "FARMER") return <FarmerShell>{children}</FarmerShell>;

  return (
    <BuyerShell title={{ en: "Assistant", bn: "সহায়ক" }} backHref={inChat ? "/assistant" : ROLE_HOME[user.role]}>
      {children}
    </BuyerShell>
  );
}
