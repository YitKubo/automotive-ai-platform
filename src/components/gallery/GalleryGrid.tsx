"use client";

import { useEffect, useState } from "react";
import { GalleryCard } from "./GalleryCard";
import { GalleryFilters, type GallerySort } from "./GalleryFilters";

interface GalleryItem {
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

export function GalleryGrid() {
  const [items, setItems] = useState<GalleryItem[] | null>(null);
  const [sort, setSort] = useState<GallerySort>("newest");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/gallery?sort=${sort}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setItems(data.items ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [sort]);

  return (
    <div className="space-y-4">
      <GalleryFilters sort={sort} onSortChange={setSort} />
      {items === null ? (
        <p className="text-sm text-slate-400">読み込み中…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-400">まだ投稿がありません。最初の企画を作ってみましょう。</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <GalleryCard key={item.id} {...item} />
          ))}
        </div>
      )}
    </div>
  );
}
