import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aiConfig } from "@/lib/env";

export async function GET() {
  let dbOk = false;
  let dbError: string | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : String(err);
  }

  return NextResponse.json({
    ok: dbOk,
    db: { connected: dbOk, error: dbError },
    ai: {
      chat: aiConfig.hasClaudeKey ? "claude" : "mock",
      image: aiConfig.hasOpenAIKey ? "openai" : "mock",
    },
  });
}
