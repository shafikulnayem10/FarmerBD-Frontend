export interface Conversation {
  id: string;
  title: string;
  lastMessageAt: string | null;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
}

export interface ChatReply {
  reply: string;
  messageId: string;
}
