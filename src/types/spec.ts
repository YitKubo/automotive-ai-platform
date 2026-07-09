export interface PartSpec {
  title: string;
  description: string;
  materials: string;
  dimensions: string;
  styleNotes: string;
}

export type ChatRole = "user" | "assistant";

export interface ChatHistoryMessage {
  role: ChatRole;
  content: string;
}

export interface ChatTurnResult {
  reply: string;
  spec: PartSpec;
  shouldRegenerateImage: boolean;
  imagePrompt: string;
}

export type DemandSignalType = "WANT" | "PRICE" | "FORK";
