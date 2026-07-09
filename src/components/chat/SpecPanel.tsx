import type { PartSpec } from "@/types/spec";
import { Card } from "@/components/ui/Card";

export function SpecPanel({ spec }: { spec: PartSpec }) {
  const rows: Array<[string, string]> = [
    ["素材", spec.materials || "—"],
    ["寸法", spec.dimensions || "—"],
    ["スタイルノート", spec.styleNotes || "—"],
  ];

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">企画仕様</h2>
      <p className="text-sm font-medium text-slate-900">{spec.title || "タイトル未設定"}</p>
      {spec.description && <p className="text-sm text-slate-600">{spec.description}</p>}
      <dl className="space-y-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-400">{label}</dt>
            <dd className="text-sm text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
