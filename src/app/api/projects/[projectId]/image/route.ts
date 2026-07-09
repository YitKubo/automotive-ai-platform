import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { regenerateImageSchema } from "@/lib/validation/schemas";
import { regenerateProjectImage, getProjectState } from "@/lib/project";

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = regenerateImageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.partIdea.findUnique({ where: { id: projectId } });
  if (!existing) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  try {
    await regenerateProjectImage(projectId, parsed.data.prompt);
  } catch (err) {
    return NextResponse.json(
      { error: "image_generation_failed", message: err instanceof Error ? err.message : String(err) },
      { status: 502 }
    );
  }

  const state = await getProjectState(projectId);
  return NextResponse.json(state);
}
