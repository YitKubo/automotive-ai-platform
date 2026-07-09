import { aiConfig } from "@/lib/env";
import { runChatTurn } from "./claude";
import { runMockChatTurn } from "./mockClaude";
import type { ImageGenerator } from "./imageGenerator";
import { OpenAIImageGenerator } from "./providers/openaiImageGenerator";
import { MockImageGenerator } from "./providers/mockImageGenerator";
import { LocalDiskStorage } from "@/lib/storage/localDiskStorage";
import type { ChatHistoryMessage, ChatTurnResult, PartSpec } from "@/types/spec";

export function getChatRunner(): (
  history: ChatHistoryMessage[],
  userMessage: string,
  previousSpec: PartSpec | null
) => Promise<ChatTurnResult> {
  return aiConfig.hasClaudeKey ? runChatTurn : runMockChatTurn;
}

export function getImageGenerator(): ImageGenerator {
  return aiConfig.hasOpenAIKey ? new OpenAIImageGenerator(new LocalDiskStorage()) : new MockImageGenerator();
}
