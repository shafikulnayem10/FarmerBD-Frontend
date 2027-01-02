import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { AssistantFrame } from "@/features/assistant/AssistantFrame";
import { ConversationList } from "@/features/assistant/ConversationList";

export const metadata: Metadata = { title: "Assistant" };

export default function AssistantPage() {
  return (
    <RequireRole>
      <AssistantFrame>
        <ConversationList />
      </AssistantFrame>
    </RequireRole>
  );
}
