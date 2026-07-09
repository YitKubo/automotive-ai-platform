import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { postMessageSchema } from "@/lib/validation/schemas";
import { runTurnAndPersist, getProjectState } from "@/lib/project";

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = postMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.partIdea.findUnique({ where: { id: projectId } });
  if (!existing) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  try {
    await runTurnAndPersist(projectId, parsed.data.message);
  } catch (err) {
    return NextResponse.json(
      { error: "ai_turn_failed", message: err instanceof Error ? err.message : String(err) },
      { status: 502 }
    );
  }

  const state = await getProjectState(projectId);
  return NextResponse.json(state);
}
