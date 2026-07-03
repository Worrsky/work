import { Link } from "react-router-dom";
import {
  Clock,
  BarChart3,
  TrendingUp,
  Calendar,
  ArrowRight,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import type { RadarScores } from "../../shared/types";
import { formatDate, formatDuration } from "../lib/utils";

const dims: Array<keyof RadarScores> = [
  "项目理解",
  "逻辑表达",
  "实验严谨度",
  "创新思维",
  "临场应变",
  "表达流畅度",
];

export default function History() {
  const { history } = useAppStore();
  const sorted = [...history].reverse();

  // Build timeline data
  const timeline = sorted.map((h) => ({
    id: h.id,
    date: h.date,
    score: h.score,
    radar: h.radar,
  }));

  // Growth line chart
  const width = 760;
  const height = 240;
  const padding = { l: 36, r: 20, t: 20, b: 30 };
  const plotW = width - padding.l - padding.r;
  const plotH = height - padding.t - padding.b;
  const minScore = 50;
  const maxScore = 100;
  const x = (i: number) => padding.l + (plotW * i) / Math.max(1, timeline.length - 1);
  const y = (v: number) => padding.t + plotH - (plotH * (v - minScore)) / (maxScore - minScore);
  const linePath = timeline
    .map((t, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(t.score)}`)
    .join(" ");
  const areaPath =
    timeline.length > 0
      ? `${linePath} L ${x(timeline.length - 1)} ${padding.t + plotH} L ${padding.l} ${padding.t + plotH} Z`
      : "";

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-cyber-600 text-white p-6 shadow-card relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-40" />
        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "累计训练", value: history.length, unit: "次", icon: Clock },
            { label: "综合得分趋势", value: "+8", unit: "分", icon: TrendingUp },
            { label: "训练总时长", value: "107", unit: "分钟", icon: Clock },
            { label: "最近训练", value: history[0]?.date ?? "-", unit: "", icon: Calendar },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="glass rounded-xl p-4 text-ink-700">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink-400">
                  <Icon className="w-3.5 h-3.5" />
                  {s.label}
                </div>
                <div className="mt-1.5 flex items-baseline gap-1">
                  <div className="text-2xl font-bold gradient-text">{s.value}</div>
                  <div className="text-[11px] text-ink-400">{s.unit}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-ink-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-ink-700">综合能力成长曲线</div>
            <div className="text-xs text-ink-400 mt-0.5">历次训练综合得分趋势 · 共 {timeline.length} 次训练</div>
          </div>
          <div className="flex items-center gap-2 text-xs text-ink-400">
            <BarChart3 className="w-3.5 h-3.5" /> 最近 {timeline.length} 次
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <svg width={width} height={height} className="w-full max-w-full">
            <defs>
              <linearGradient id="growth-area" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="growth-line" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            {[60, 70, 80, 90, 100].map((v) => (
              <g key={v}>
                <line
                  x1={padding.l}
                  x2={width - padding.r}
                  y1={y(v)}
                  y2={y(v)}
                  stroke="#e9edf5"
                  strokeDasharray="3 3"
                />
                <text
                  x={padding.l - 6}
                  y={y(v)}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-ink-400"
                  style={{ fontSize: 10 }}
                >
                  {v}
                </text>
              </g>
            ))}
            {areaPath && <path d={areaPath} fill="url(#growth-area)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="url(#growth-line)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
            {timeline.map((t, i) => (
              <g key={t.id}>
                <circle cx={x(i)} cy={y(t.score)} r="5" fill="white" stroke="url(#growth-line)" strokeWidth="2.5" />
                <text
                  x={x(i)}
                  y={y(t.score) - 12}
                  textAnchor="middle"
                  className="fill-ink-600"
                  style={{ fontSize: 10, fontWeight: 600 }}
                >
                  {t.score}
                </text>
                <text
                  x={x(i)}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-ink-400"
                  style={{ fontSize: 10 }}
                >
                  {t.date.slice(5)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {dims.map((d) => {
          const first = sorted[sorted.length - 1]?.radar[d] ?? 0;
          const last = sorted[0]?.radar[d] ?? 0;
          const delta = last - first;
          const path = sorted
            .map((h, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${padding.t + plotH - (plotH * (h.radar[d] - 40)) / 60}`)
            .join(" ");
          return (
            <div key={d} className="bg-white rounded-2xl border border-ink-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-ink-700">{d}</div>
                  <div className="text-xs text-ink-400">历次能力变化</div>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-ink-500">首次 {first}</span>
                  <span className="text-ink-300">→</span>
                  <span className="font-semibold text-ink-700">本次 {last}</span>
                  <span className={delta >= 0 ? "text-emerald-500 font-semibold" : "text-rose2-500 font-semibold"}>
                    {delta >= 0 ? "+" : ""}
                    {delta}
                  </span>
                </div>
              </div>
              <svg width="100%" height="60" viewBox={`0 0 ${width} 60`} preserveAspectRatio="none" className="mt-3">
                <path d={path} fill="none" stroke="url(#growth-line)" strokeWidth="2" />
              </svg>
            </div>
          );
        })}
      </section>

      <section className="bg-white rounded-2xl border border-ink-100">
        <div className="px-6 py-4 border-b border-ink-100 flex items-center justify-between">
          <div className="text-sm font-semibold text-ink-700">全部训练记录</div>
          <div className="text-xs text-ink-400">共 {history.length} 条</div>
        </div>
        <div className="divide-y divide-ink-50">
          {history.map((h) => (
            <div
              key={h.id}
              className="px-6 py-4 flex items-center gap-4 hover:bg-brand-50/40 transition-all"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-100 to-cyan-100 flex flex-col items-center justify-center">
                <div className="text-lg font-bold text-brand-700">{h.score}</div>
                <div className="text-[9px] text-brand-500 font-semibold">分</div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-ink-700 truncate flex items-center gap-2">
                  {h.title}
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-ink-100 text-ink-500 font-semibold">
                    {h.mode === "single" ? "单评委" : h.mode === "rotating" ? "多评委" : "连环追问"}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-ink-400 flex items-center gap-3">
                  <span>{h.turns} 轮对话</span>
                  <span>{formatDuration(h.durationMin * 60 * 1000)}</span>
                  <span>{formatDate(new Date(h.date).getTime())}</span>
                </div>
              </div>
              <Link
                to="/training"
                className="px-3 py-1.5 rounded-lg bg-ink-50 hover:bg-brand-500 hover:text-white text-ink-500 text-xs font-semibold flex items-center gap-1 transition-all"
              >
                <PlayCircle className="w-3 h-3" /> 再次训练
              </Link>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-ink-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-ink-400">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" /> 所有训练数据均用于后续模型迭代优化
          </div>
          <Link
            to="/training"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            开启新一轮训练 <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </section>
    </div>
  );
}
