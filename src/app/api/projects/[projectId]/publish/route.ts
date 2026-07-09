import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateCreatorId } from "@/lib/auth/creator";
import { publishSchema } from "@/lib/validation/schemas";

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = publishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const creatorId = await getOrCreateCreatorId();
  const partIdea = await prisma.partIdea.findUnique({
    where: { id: projectId },
    include: { currentImage: true, galleryPost: true },
  });
  if (!partIdea) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (!partIdea.currentImage) {
    return NextResponse.json(
      { error: "no_image", message: "Generate a concept image before publishing." },
      { status: 400 }
    );
  }
  if (partIdea.galleryPost) {
    return NextResponse.json(
      { error: "already_published", postId: partIdea.galleryPost.id },
      { status: 409 }
    );
  }

  const title = parsed.data.title || partIdea.title || "Untitled part concept";
  const description = parsed.data.description || partIdea.description || "";
  const tagsJson = JSON.stringify(parsed.data.tags ?? []);

  const post = await prisma.galleryPost.create({
    data: {
      partIdeaId: projectId,
      creatorId,
      title,
      description,
      materials: partIdea.materials,
      dimensions: partIdea.dimensions,
      styleNotes: partIdea.styleNotes,
      vehicleModel: partIdea.vehicleModel,
      partCategory: partIdea.partCategory,
      tagsJson,
      imageUrl: partIdea.currentImage.url,
      forkedFromPostId: partIdea.forkedFromPostId,
    },
  });

  await prisma.partIdea.update({ where: { id: projectId }, data: { status: "saved" } });

  return NextResponse.json({ postId: post.id }, { status: 201 });
}
