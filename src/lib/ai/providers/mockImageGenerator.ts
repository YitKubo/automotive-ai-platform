import type { ImageGenerator, GeneratedImageResult } from "@/lib/ai/imageGenerator";

function escapeXml(text: string): string {
  return text.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]!));
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxCharsPerLine) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 6);
}

/** Network-free placeholder used when OPENAI_API_KEY is unset — renders the prompt onto an SVG card. */
export class MockImageGenerator implements ImageGenerator {
  async generate(prompt: string): Promise<GeneratedImageResult> {
    const lines = wrapText(prompt, 34);
    const textLines = lines
      .map((line, i) => `<text x="32" y="${180 + i * 28}" font-size="20" fill="#334155" font-family="sans-serif">${escapeXml(line)}</text>`)
      .join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 768 768">
      <rect width="768" height="768" fill="#e2e8f0"/>
      <rect x="16" y="16" width="736" height="736" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8 8"/>
      <text x="32" y="80" font-size="28" font-weight="bold" fill="#1e293b" font-family="sans-serif">MOCK MODE — concept image</text>
      <text x="32" y="120" font-size="16" fill="#64748b" font-family="sans-serif">OPENAI_API_KEY not set — placeholder render:</text>
      ${textLines}
    </svg>`;

    const url = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    return { url, provider: "mock:svg" };
  }
}
