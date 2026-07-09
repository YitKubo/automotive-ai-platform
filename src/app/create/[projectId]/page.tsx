import { notFound } from "next/navigation";
import { getProjectState } from "@/lib/project";
import { aiConfig } from "@/lib/env";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const state = await getProjectState(projectId);
  if (!state) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-slate-900">パーツを企画する</h1>
      <ChatWorkspace initialState={state} mockMode={{ chat: !aiConfig.hasClaudeKey, image: !aiConfig.hasOpenAIKey }} />
    </main>
  );
}
