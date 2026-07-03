import type { RadarScores } from "../../shared/types";

interface Props {
  data: RadarScores;
}

const severityColors: Record<string, string> = {
  项目理解: "bg-brand-500",
  逻辑表达: "bg-cyber-500",
  实验严谨度: "bg-violet-500",
  创新思维: "bg-amber2-500",
  临场应变: "bg-rose2-500",
  表达流畅度: "bg-emerald-500",
};

export default function RadarBars({ data }: Props) {
  const entries = Object.entries(data) as Array<[keyof RadarScores, number]>;
  return (
    <div className="space-y-3">
      {entries.map(([k, v]) => {
        const color = severityColors[k] ?? "bg-brand-500";
        return (
          <div key={k} className="flex items-center gap-3">
            <div className="w-20 text-xs font-medium text-ink-500">{k}</div>
            <div className="flex-1 h-2.5 bg-ink-100 rounded-full overflow-hidden">
              <div
                className={cls(
                  "h-full rounded-full transition-all",
                  color,
                )}
                style={{ width: `${v}%` }}
              />
            </div>
            <div className="w-10 text-right text-xs font-semibold text-ink-600">{v}</div>
          </div>
        );
      })}
    </div>
  );
}

function cls(...list: Array<string | false | null | undefined>) {
  return list.filter(Boolean).join(" ");
}
