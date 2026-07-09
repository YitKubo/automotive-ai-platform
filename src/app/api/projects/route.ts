import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateCreatorId } from "@/lib/auth/creator";
import { createProjectSchema } from "@/lib/validation/schemas";
import { runTurnAndPersist, getProjectState } from "@/lib/project";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const creatorId = await getOrCreateCreatorId();
  const partIdea = await prisma.partIdea.create({ data: { creatorId } });

  try {
    await runTurnAndPersist(partIdea.id, parsed.data.initialMessage);
  } catch (err) {
    return NextResponse.json(
      { error: "ai_turn_failed", message: err instanceof Error ? err.message : String(err) },
      { status: 502 }
    );
  }

  const state = await getProjectState(partIdea.id);
  return NextResponse.json(state, { status: 201 });
}
