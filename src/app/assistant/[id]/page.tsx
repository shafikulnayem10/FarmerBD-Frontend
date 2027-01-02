import type { Metadata } from "next";
import { RequireRole } from "@/components/RequireRole";
import { AssistantFrame } from "@/features/assistant/AssistantFrame";
import { ChatView } from "@/features/assistant/ChatView";

export const metadata: Metadata = { title: "Assistant" };

export default async function ConversationPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <RequireRole>
      <AssistantFrame inChat>
        <ChatView key={id} id={id} />
      </AssistantFrame>
    </RequireRole>
  );
}
