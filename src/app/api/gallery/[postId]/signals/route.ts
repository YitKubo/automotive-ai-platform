import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateCreatorId } from "@/lib/auth/creator";
import { demandSignalSchema } from "@/lib/validation/schemas";
import { createForkProject } from "@/lib/project";

export async function POST(request: Request, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = demandSignalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const post = await prisma.galleryPost.findUnique({ where: { id: postId } });
  if (!post) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const creatorId = await getOrCreateCreatorId();

  if (parsed.data.type === "WANT") {
    const existing = await prisma.demandSignal.findFirst({
      where: { galleryPostId: postId, creatorId, type: "WANT" },
    });

    let active: boolean;
    if (existing) {
      active = !existing.active;
      await prisma.demandSignal.update({ where: { id: existing.id }, data: { active } });
    } else {
      active = true;
      await prisma.demandSignal.create({
        data: { galleryPostId: postId, creatorId, type: "WANT", active: true },
      });
    }
    return NextResponse.json({ type: "WANT", active });
  }

  if (parsed.data.type === "PRICE") {
    await prisma.demandSignal.create({
      data: { galleryPostId: postId, creatorId, type: "PRICE", priceCents: parsed.data.priceCents },
    });
    return NextResponse.json({ type: "PRICE", priceCents: parsed.data.priceCents });
  }

  // FORK
  const forkedPartIdea = await createForkProject(postId, creatorId);
  await prisma.demandSignal.create({
    data: { galleryPostId: postId, creatorId, type: "FORK" },
  });
  return NextResponse.json({ type: "FORK", projectId: forkedPartIdea.id }, { status: 201 });
}
