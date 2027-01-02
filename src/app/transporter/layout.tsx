import { RequireRole } from "@/components/RequireRole";
import { TransporterShell } from "@/features/transporter/TransporterShell";

export default function TransporterLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireRole role="TRANSPORTER">
      <TransporterShell>{children}</TransporterShell>
    </RequireRole>
  );
}
