import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().default("file:./dev.db"),
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
});

export const env = schema.parse(process.env);

export const aiConfig = {
  hasClaudeKey: Boolean(env.ANTHROPIC_API_KEY),
  hasOpenAIKey: Boolean(env.OPENAI_API_KEY),
};
