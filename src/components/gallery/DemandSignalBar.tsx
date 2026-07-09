"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface DemandSignalBarProps {
  postId: string;
  initialWantCount: number;
  initialIsWantedByMe: boolean;
  initialPriceSignalCount: number;
  initialAvgPriceCents: number | null;
}

export function DemandSignalBar({
  postId,
  initialWantCount,
  initialIsWantedByMe,
  initialPriceSignalCount,
  initialAvgPriceCents,
}: DemandSignalBarProps) {
  const router = useRouter();
  const [wantCount, setWantCount] = useState(initialWantCount);
  const [isWanted, setIsWanted] = useState(initialIsWantedByMe);
  const [priceSignalCount, setPriceSignalCount] = useState(initialPriceSignalCount);
  const [avgPriceCents, setAvgPriceCents] = useState(initialAvgPriceCents);
  const [priceInput, setPriceInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleWant() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/gallery/${postId}/signals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "WANT" }),
      });
      if (!res.ok) throw new Error("送信に失敗しました");
      const data = await res.json();
      setIsWanted(data.active);
      setWantCount((c) => c + (data.active ? 1 : -1));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitPrice() {
    const yen = Number(priceInput);
    if (!yen || yen <= 0 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const priceCents = Math.round(yen * 100);
      const res = await fetch(`/api/gallery/${postId}/signals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "PRICE", priceCents }),
      });
      if (!res.ok) throw new Error("送信に失敗しました");
      setAvgPriceCents((prev) => Math.round(((prev ?? 0) * priceSignalCount + priceCents) / (priceSignalCount + 1)));
      setPriceSignalCount((c) => c + 1);
      setPriceInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function forkIdea() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/gallery/${postId}/signals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "FORK" }),
      });
      if (!res.ok) throw new Error("フォークに失敗しました");
      const data = await res.json();
      router.push(`/create/${data.projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant={isWanted ? "primary" : "secondary"} onClick={toggleWant} disabled={busy}>
          {isWanted ? `❤ 欲しい済み (${wantCount})` : `🤍 欲しい (${wantCount})`}
        </Button>
        <Button variant="secondary" onClick={forkIdea} disabled={busy}>
          ⑂ フォークして改善する
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={1}
          value={priceInput}
          onChange={(e) => setPriceInput(e.target.value)}
          placeholder="いくらなら買う？（円）"
          className="w-48 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <Button variant="secondary" onClick={submitPrice} disabled={busy || !priceInput}>
          価格を送信
        </Button>
        {avgPriceCents != null && (
          <span className="text-xs text-slate-500">
            平均希望価格: ¥{Math.round(avgPriceCents / 100).toLocaleString()}（{priceSignalCount}件）
          </span>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
