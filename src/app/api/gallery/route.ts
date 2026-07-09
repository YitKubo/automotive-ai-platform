import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCreatorId } from "@/lib/auth/creator";
import { summarizeGalleryPost } from "@/lib/gallery";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const vehicleModel = url.searchParams.get("vehicleModel") || undefined;
  const partCategory = url.searchParams.get("partCategory") || undefined;
  const sort = url.searchParams.get("sort") === "most_wanted" ? "most_wanted" : "newest";

  const creatorId = await getCreatorId();

  const posts = await prisma.galleryPost.findMany({
    where: {
      ...(vehicleModel ? { vehicleModel } : {}),
      ...(partCategory ? { partCategory } : {}),
    },
    orderBy: { publishedAt: "desc" },
    include: {
      demandSignals: true,
      forkedFromPost: { select: { id: true, title: true } },
    },
  });

  let items = posts.map((post) => summarizeGalleryPost(post, creatorId));
  if (sort === "most_wanted") {
    items = items.sort((a, b) => b.wantCount - a.wantCount);
  }

  return NextResponse.json({ items });
}
