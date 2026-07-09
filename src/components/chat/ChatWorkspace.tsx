"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ProjectState } from "@/lib/project";
import { MessageBubble } from "./MessageBubble";
import { SpecPanel } from "./SpecPanel";
import { ImagePanel } from "./ImagePanel";
import { Button } from "@/components/ui/Button";

interface ChatWorkspaceProps {
  initialState: ProjectState | null;
  mockMode: { chat: boolean; image: boolean };
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  const data = await res.json().catch(() => null);
  return data?.message || fallback;
}

export function ChatWorkspace({ initialState, mockMode }: ChatWorkspaceProps) {
  const router = useRouter();
  const [state, setState] = useState<ProjectState | null>(initialState);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPublishForm, setShowPublishForm] = useState(false);
  const [publishTitle, setPublishTitle] = useState("");
  const [publishTags, setPublishTags] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishedPostId, setPublishedPostId] = useState<string | null>(null);

  const projectId = state?.projectId ?? null;

  async function handleSend() {
    const message = input.trim();
    if (!message || sending) return;
    setSending(true);
    setError(null);
    try {
      if (!projectId) {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initialMessage: message }),
        });
        if (!res.ok) throw new Error(await readErrorMessage(res, "企画の作成に失敗しました"));
        const data: ProjectState = await res.json();
        setState(data);
        setInput("");
        router.replace(`/create/${data.projectId}`);
      } else {
        const res = await fetch(`/api/projects/${projectId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });
        if (!res.ok) throw new Error(await readErrorMessage(res, "送信に失敗しました"));
        const data: ProjectState = await res.json();
        setState(data);
        setInput("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSending(false);
    }
  }

  async function handleRegenerate() {
    if (!projectId || regenerating) return;
    setRegenerating(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error(await readErrorMessage(res, "画像の再生成に失敗しました"));
      const data: ProjectState = await res.json();
      setState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRegenerating(false);
    }
  }

  async function handlePublish() {
    if (!projectId || publishing) return;
    setPublishing(true);
    setError(null);
    try {
      const tags = publishTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch(`/api/projects/${projectId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: publishTitle || undefined, tags }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 409 && data?.postId) {
        setPublishedPostId(data.postId);
        setShowPublishForm(false);
        return;
      }
      if (!res.ok) throw new Error(data?.message || "公開に失敗しました");
      setPublishedPostId(data.postId);
      setShowPublishForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPublishing(false);
    }
  }

  const emptySpec = { title: "", description: "", materials: "", dimensions: "", styleNotes: "" };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-4">
        <div className="min-h-[360px] flex-1 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          {(!state || state.messages.length === 0) && (
            <p className="text-sm text-slate-400">
              作りたいパーツのアイデアを入力してください。例：「スポーツSUVに似合う軽量なグリルが欲しい」
            </p>
          )}
          {state?.messages.map((m) => <MessageBubble key={m.id} role={m.role} content={m.content} />)}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="メッセージを入力…"
            rows={2}
            className="flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
          <Button onClick={handleSend} disabled={sending || !input.trim()}>
            {sending ? "送信中…" : "送信"}
          </Button>
        </div>

        {projectId && state?.image && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            {publishedPostId ? (
              <div className="flex items-center justify-between">
                <p className="text-sm text-emerald-700">ギャラリーに公開しました。</p>
                <a href={`/gallery/${publishedPostId}`} className="text-sm font-medium underline">
                  投稿を見る →
                </a>
              </div>
            ) : showPublishForm ? (
              <div className="space-y-3">
                <input
                  value={publishTitle}
                  onChange={(e) => setPublishTitle(e.target.value)}
                  placeholder={state.spec.title || "タイトル"}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  value={publishTags}
                  onChange={(e) => setPublishTags(e.target.value)}
                  placeholder="タグ（カンマ区切り）"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <Button onClick={handlePublish} disabled={publishing}>
                    {publishing ? "公開中…" : "公開する"}
                  </Button>
                  <Button variant="ghost" onClick={() => setShowPublishForm(false)}>
                    キャンセル
                  </Button>
                </div>
              </div>
            ) : (
              <Button onClick={() => setShowPublishForm(true)} className="w-full">
                ギャラリーに保存
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <ImagePanel
          image={state?.image ?? null}
          mockMode={mockMode.image}
          onRegenerate={handleRegenerate}
          regenerating={regenerating}
          disabled={!projectId}
        />
        <SpecPanel spec={state?.spec ?? emptySpec} />
        {mockMode.chat && (
          <p className="text-xs text-slate-400">
            ANTHROPIC_API_KEY 未設定のため、チャット応答はモック実装で動作しています。
          </p>
        )}
      </div>
    </div>
  );
}
