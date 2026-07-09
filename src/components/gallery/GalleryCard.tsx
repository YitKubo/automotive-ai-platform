import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

interface GalleryCardProps {
  id: string;
  title: string;
  imageUrl: string;
  vehicleModel: string | null;
  partCategory: string | null;
  wantCount: number;
  forkCount: number;
  avgPriceCents: number | null;
  forkedFromPost: { id: string; title: string } | null;
}

export function GalleryCard(props: GalleryCardProps) {
  return (
    <Link
      href={`/gallery/${props.id}`}
      className="block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="aspect-square w-full bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={props.imageUrl} alt={props.title} className="h-full w-full object-cover" />
      </div>
      <div className="space-y-2 p-3">
        <p className="line-clamp-2 text-sm font-medium text-slate-900">{props.title}</p>
        <div className="flex flex-wrap gap-1">
          {props.vehicleModel && <Badge tone="info">{props.vehicleModel}</Badge>}
          {props.partCategory && <Badge>{props.partCategory}</Badge>}
          {props.forkedFromPost && <Badge tone="neutral">フォーク元あり</Badge>}
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>❤ {props.wantCount}</span>
          <span>⑂ {props.forkCount}</span>
          {props.avgPriceCents != null && <span>¥{Math.round(props.avgPriceCents / 100).toLocaleString()}〜</span>}
        </div>
      </div>
    </Link>
  );
}
