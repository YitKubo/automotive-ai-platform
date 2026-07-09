"use client";

import { Button } from "@/components/ui/Button";

export type GallerySort = "newest" | "most_wanted";

interface GalleryFiltersProps {
  sort: GallerySort;
  onSortChange: (sort: GallerySort) => void;
}

export function GalleryFilters({ sort, onSortChange }: GalleryFiltersProps) {
  return (
    <div className="flex gap-2">
      <Button variant={sort === "newest" ? "primary" : "secondary"} onClick={() => onSortChange("newest")}>
        新着順
      </Button>
      <Button variant={sort === "most_wanted" ? "primary" : "secondary"} onClick={() => onSortChange("most_wanted")}>
        欲しい順
      </Button>
    </div>
  );
}
