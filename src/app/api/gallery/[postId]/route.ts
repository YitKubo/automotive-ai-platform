import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCreatorId } from "@/lib/auth/creator";
import { summarizeGalleryPost } from "@/lib/gallery";

export async function GET(_request: Request, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const creatorId = await getCreatorId();

  const post = await prisma.galleryPost.findUnique({
    where: { id: postId },
    include: {
      demandSignals: true,
      forkedFromPost: { select: { id: true, title: true } },
    },
  });
  if (!post) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({
    ...summarizeGalleryPost(post, creatorId),
    materials: post.materials,
    dimensions: post.dimensions,
    styleNotes: post.styleNotes,
  });
}
