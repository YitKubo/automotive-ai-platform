import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ImagePanelProps {
  image: { url: string; provider: string } | null;
  mockMode: boolean;
  onRegenerate: () => void;
  regenerating: boolean;
  disabled?: boolean;
}

export function ImagePanel({ image, mockMode, onRegenerate, regenerating, disabled }: ImagePanelProps) {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">コンセプト画像</h2>
        {mockMode && <Badge tone="warning">MOCK MODE</Badge>}
      </div>
      <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.url} alt="Generated part concept" className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm text-slate-400">まだ画像がありません</span>
        )}
      </div>
      <Button variant="secondary" onClick={onRegenerate} disabled={regenerating || disabled} className="w-full">
        {regenerating ? "生成中…" : "画像を再生成"}
      </Button>
    </Card>
  );
}
