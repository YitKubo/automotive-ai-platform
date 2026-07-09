export async function register() {
  const { aiConfig } = await import("@/lib/env");

  if (!aiConfig.hasClaudeKey) {
    console.warn("[startup] ANTHROPIC_API_KEY not set — chat runs in MOCK mode.");
  }
  if (!aiConfig.hasOpenAIKey) {
    console.warn("[startup] OPENAI_API_KEY not set — image generation runs in MOCK mode.");
  }
}
