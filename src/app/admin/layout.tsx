import { RequireRole } from "@/components/RequireRole";
import { AdminShell } from "@/features/admin/AdminShell";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireRole role="ADMIN">
      <AdminShell>{children}</AdminShell>
    </RequireRole>
  );
}
