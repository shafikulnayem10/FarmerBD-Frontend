import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { NotificationList } from "@/features/notifications/NotificationList";
import { NotificationsFrame } from "@/features/notifications/NotificationsFrame";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <RequireRole>
      <NotificationsFrame>
        <NotificationList />
      </NotificationsFrame>
    </RequireRole>
  );
}
