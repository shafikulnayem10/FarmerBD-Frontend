import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";

export const metadata: Metadata = { title: "My account | FarmerBD" };

/** Every page under /account is only for a logged-in buyer. */
export default function AccountLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RequireRole role="BUYER">{children}</RequireRole>;
}
