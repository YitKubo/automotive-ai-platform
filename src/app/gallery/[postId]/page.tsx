import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCreatorId } from "@/lib/auth/creator";
import { summarizeGalleryPost } from "@/lib/gallery";
import { Badge } from "@/components/ui/Badge";
import { DemandSignalBar } from "@/components/gallery/DemandSignalBar";

export default async function GalleryPostPage({ params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const creatorId = await getCreatorId();

  const post = await prisma.galleryPost.findUnique({
    where: { id: postId },
    include: {
      demandSignals: true,
      forkedFromPost: { select: { id: true, title: true } },
    },
  });
  if (!post) notFound();

  const summary = summarizeGalleryPost(post, creatorId);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={summary.imageUrl} alt={summary.title} className="w-full object-cover" />
        </div>
        <div className="space-y-3">
          <h1 className="text-xl font-semibold text-slate-900">{summary.title}</h1>
          <div className="flex flex-wrap gap-1">
            {summary.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
            {summary.forkedFromPost && (
              <Link href={`/gallery/${summary.forkedFromPost.id}`}>
                <Badge tone="info">フォーク元: {summary.forkedFromPost.title}</Badge>
              </Link>
            )}
          </div>
          <p className="text-sm text-slate-600">{summary.description}</p>
          <dl className="space-y-1 text-sm text-slate-700">
            {post.materials && (
              <div>
                <dt className="inline text-slate-400">素材: </dt>
                <dd className="inline">{post.materials}</dd>
              </div>
            )}
            {post.dimensions && (
              <div>
                <dt className="inline text-slate-400">寸法: </dt>
                <dd className="inline">{post.dimensions}</dd>
              </div>
            )}
            {post.styleNotes && (
              <div>
                <dt className="inline text-slate-400">スタイル: </dt>
                <dd className="inline">{post.styleNotes}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <DemandSignalBar
        postId={summary.id}
        initialWantCount={summary.wantCount}
        initialIsWantedByMe={summary.isWantedByMe}
        initialPriceSignalCount={summary.priceSignalCount}
        initialAvgPriceCents={summary.avgPriceCents}
      />
    </main>
  );
}
