import type { DemandSignal, GalleryPost } from "@/generated/prisma/client";

type PostWithSignals = GalleryPost & {
  demandSignals: DemandSignal[];
  forkedFromPost?: { id: string; title: string } | null;
};

export interface GalleryPostSummary {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  vehicleModel: string | null;
  partCategory: string | null;
  tags: string[];
  wantCount: number;
  forkCount: number;
  priceSignalCount: number;
  avgPriceCents: number | null;
  isWantedByMe: boolean;
  forkedFromPost: { id: string; title: string } | null;
  publishedAt: Date;
}

export function summarizeGalleryPost(post: PostWithSignals, creatorId: string | null): GalleryPostSummary {
  const wantSignals = post.demandSignals.filter((s) => s.type === "WANT" && s.active);
  const priceSignals = post.demandSignals.filter((s) => s.type === "PRICE");
  const forkCount = post.demandSignals.filter((s) => s.type === "FORK").length;
  const isWantedByMe = creatorId
    ? wantSignals.some((s) => s.creatorId === creatorId)
    : false;
  const avgPriceCents = priceSignals.length
    ? Math.round(priceSignals.reduce((sum, s) => sum + (s.priceCents ?? 0), 0) / priceSignals.length)
    : null;

  let tags: string[] = [];
  try {
    tags = JSON.parse(post.tagsJson || "[]");
  } catch {
    tags = [];
  }

  return {
    id: post.id,
    title: post.title,
    description: post.description,
    imageUrl: post.imageUrl,
    vehicleModel: post.vehicleModel,
    partCategory: post.partCategory,
    tags,
    wantCount: wantSignals.length,
    forkCount,
    priceSignalCount: priceSignals.length,
    avgPriceCents,
    isWantedByMe,
    forkedFromPost: post.forkedFromPost ?? null,
    publishedAt: post.publishedAt,
  };
}
