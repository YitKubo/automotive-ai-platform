import type { ChatHistoryMessage, ChatTurnResult, PartSpec } from "@/types/spec";

const VISUAL_KEYWORDS = [
  "carbon", "aggressive", "color", "colour", "matte", "gloss", "chrome",
  "wide", "narrow", "curve", "sharp", "material", "larger", "smaller",
  "red", "black", "white", "blue", "shape", "mesh", "vent", "louver",
  "カーボン", "攻撃的", "色", "艶消し", "光沢", "クロム", "素材", "形",
];

const MATERIAL_HINTS: Array<[string, string]> = [
  ["carbon", "Carbon fiber weave"],
  ["カーボン", "カーボンファイバー"],
  ["aluminum", "Brushed aluminum"],
  ["aluminium", "Brushed aluminum"],
  ["chrome", "Polished chrome"],
  ["matte", "Matte-finish ABS composite"],
];

function deriveTitle(userMessage: string): string {
  const trimmed = userMessage.trim().replace(/\s+/g, " ");
  return trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed || "New part concept";
}

function deriveMaterials(userMessage: string, previous?: string): string {
  const lower = userMessage.toLowerCase();
  for (const [keyword, material] of MATERIAL_HINTS) {
    if (lower.includes(keyword)) return material;
  }
  return previous || "Lightweight composite (material TBD)";
}

/** Deterministic, network-free stand-in for the real Claude chat turn — used when ANTHROPIC_API_KEY is unset. */
export async function runMockChatTurn(
  history: ChatHistoryMessage[],
  userMessage: string,
  previousSpec: PartSpec | null
): Promise<ChatTurnResult> {
  const isFirstTurn = history.length === 0;
  const lower = userMessage.toLowerCase();
  const isVisualChange = VISUAL_KEYWORDS.some((k) => lower.includes(k));

  const spec: PartSpec = {
    title: previousSpec?.title || deriveTitle(userMessage),
    description: previousSpec?.description
      ? `${previousSpec.description} ${userMessage}`.trim()
      : userMessage.trim(),
    materials: deriveMaterials(userMessage, previousSpec?.materials),
    dimensions: previousSpec?.dimensions || "Standard fitment — exact dimensions TBD",
    styleNotes: isVisualChange || isFirstTurn ? userMessage.trim() : previousSpec?.styleNotes || "Clean, factory-matching finish",
  };

  const reply = isFirstTurn
    ? `[MOCK MODE] "${spec.title}" のたたき台を作成しました。素材や形状について要望があれば続けて教えてください。`
    : isVisualChange
      ? `[MOCK MODE] 見た目の変更を反映しました：${userMessage}`
      : `[MOCK MODE] 承知しました。仕様メモに追記しました（この内容では画像の再生成は行いません）。`;

  return {
    reply,
    spec,
    shouldRegenerateImage: isFirstTurn || isVisualChange,
    imagePrompt: `${spec.title}, ${spec.styleNotes}, made of ${spec.materials}, automotive part concept render, studio lighting`,
  };
}
