import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { env } from "@/lib/env";
import { SYSTEM_PROMPT } from "./prompts";
import type { ChatHistoryMessage, ChatTurnResult, PartSpec } from "@/types/spec";

const chatTurnSchema = z.object({
  reply: z.string(),
  spec: z.object({
    title: z.string(),
    description: z.string(),
    materials: z.string(),
    dimensions: z.string(),
    styleNotes: z.string(),
  }),
  shouldRegenerateImage: z.boolean(),
  imagePrompt: z.string(),
});

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return client;
}

// `previousSpec` is unused here — full context lives in `history` already — but the
// parameter is kept so callers can treat the real and mock chat runners interchangeably.
export async function runChatTurn(
  history: ChatHistoryMessage[],
  userMessage: string,
  previousSpec: PartSpec | null
): Promise<ChatTurnResult> {
  void previousSpec;
  const message = await getClient().messages.parse({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    effort: "low",
    system: SYSTEM_PROMPT,
    messages: [...history, { role: "user" as const, content: userMessage }],
    output_config: {
      format: zodOutputFormat(chatTurnSchema),
    },
  });

  if (!message.parsed_output) {
    throw new Error("Claude did not return a parsed structured output.");
  }

  return message.parsed_output;
}
