import { RequireRole } from "@/components/RequireRole";
import { FarmerShell } from "@/features/farmer/FarmerShell";


export default function FarmerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireRole role="FARMER">
      <FarmerShell>{children}</FarmerShell>
    </RequireRole>
  );
}