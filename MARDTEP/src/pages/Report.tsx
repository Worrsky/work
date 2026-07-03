import { Link } from "react-router-dom";
import {
  GraduationCap,
  Download,
  Share2,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  BookOpen,
} from "lucide-react";
import RadarChart from "../components/RadarChart";
import RadarBars from "../components/RadarBars";
import JudgeAvatar from "../components/JudgeAvatar";
import { useAppStore } from "../store/useAppStore";
import type { Suggestion } from "../../shared/types";
import { cls, formatDate } from "../lib/utils";

const severityStyle: Record<Suggestion["severity"], { bg: string; text: string; dot: string; label: string }> = {
  low: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500", label: "低" },
  medium: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500", label: "中" },
  high: { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500", label: "高" },
};

export default function Report() {
  const { report, judges, history } = useAppStore();

  if (!report) {
    return (
      <div className="bg-white rounded-2xl border border-ink-100 p-12 text-center">
        <GraduationCap className="w-10 h-10 text-ink-300 mx-auto" />
        <div className="mt-3 text-sm text-ink-500">暂无评估报告，请先完成一次模拟答辩</div>
        <Link
          to="/training"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold"
        >
          去训练 <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const { radar, previousRadar, overallScore, suggestions, highlights, createdAt } = report;
  const radarEntries = Object.entries(radar) as Array<[keyof typeof radar, number]>;
  const prevEntries = previousRadar
    ? (Object.entries(previousRadar) as Array<[keyof typeof radar, number]>)
    : [];

  const delta = (key: keyof typeof radar) => {
    if (!previousRadar) return 0;
    return radar[key] - (previousRadar[key] ?? 0);
  };

  const strongest = [...radarEntries].sort((a, b) => b[1] - a[1])[0];
  const weakest = [...radarEntries].sort((a, b) => a[1] - b[1])[0];

  const scoreGrade =
    overallScore >= 90 ? "S" : overallScore >= 80 ? "A" : overallScore >= 70 ? "B" : overallScore >= 60 ? "C" : "D";
  const gradeColor =
    scoreGrade === "S"
      ? "from-amber-400 to-rose2-500"
      : scoreGrade === "A"
        ? "from-emerald-500 to-cyan-500"
        : scoreGrade === "B"
          ? "from-brand-500 to-cyber-500"
          : scoreGrade === "C"
            ? "from-amber-500 to-amber2-500"
            : "from-rose2-500 to-rose-500";

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-brand-700 via-brand-600 to-cyber-600 text-white shadow-card">
        <div className="absolute inset-0 grid-pattern opacity-40" />
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-medium tracking-widest">
              <Sparkles className="w-3 h-3" /> AI 生成 · 多维能力画像
            </div>
            <div className="mt-4 flex items-end gap-4">
              <div>
                <div className="text-xs text-white/70 tracking-widest">综合得分</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <div className="text-6xl font-bold gradient-text">{overallScore}</div>
                  <div className="text-sm text-white/70 mb-2">/ 100</div>
                </div>
              </div>
              <div
                className={cls(
                  "w-20 h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center text-3xl font-bold shadow-glow mb-1",
                  gradeColor,
                )}
              >
                {scoreGrade}
              </div>
            </div>
            <div className="mt-3 text-sm text-white/80 max-w-2xl leading-relaxed">
              报告生成时间 · {formatDate(createdAt)} · 基于 {history[0]?.turns ?? 0} 轮对话分析。
              综合表现<span className="font-semibold text-amber2-400"> {strongest[0]} </span>最为突出，
              建议重点强化<span className="font-semibold text-amber2-400"> {weakest[0]} </span>维度。
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-brand-700 text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all">
                <Download className="w-4 h-4" /> 下载 PDF 报告
              </button>
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all">
                <Share2 className="w-4 h-4" /> 分享给导师
              </button>
              <Link
                to="/training"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all"
              >
                再来一轮 <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="hidden lg:block w-72">
            <div className="glass rounded-2xl p-5 text-ink-700 shadow-card">
              <div className="text-xs font-semibold text-ink-400 tracking-widest">能力亮点</div>
              <div className="mt-3 space-y-2">
                {highlights.slice(0, 3).map((h) => (
                  <div key={h} className="flex items-start gap-2 text-xs leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl border border-ink-100 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-ink-700">六维能力画像</div>
              <div className="text-xs text-ink-400 mt-0.5">与上一次训练对比 · 虚线为上次成绩</div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-50 text-brand-600 font-semibold">
                本次
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-ink-50 text-ink-500 font-semibold">
                上次
              </span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <RadarChart data={radar} compare={previousRadar} size={300} />
            <RadarBars data={radar} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ink-100 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
            <TrendingUp className="w-4 h-4 text-brand-500" /> 维度变化
          </div>
          <div className="mt-1 text-xs text-ink-400">对比上一次训练</div>
          <div className="mt-4 space-y-3">
            {radarEntries.map(([k, v]) => {
              const d = delta(k);
              const improved = d > 0;
              const declined = d < 0;
              return (
                <div key={k} className="flex items-center gap-3">
                  <div className="w-20 text-xs font-medium text-ink-500">{k}</div>
                  <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden">
                    <div
                      className={cls(
                        "h-full rounded-full transition-all",
                        improved
                          ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                          : declined
                            ? "bg-gradient-to-r from-rose2-400 to-rose2-500"
                            : "bg-brand-400",
                      )}
                      style={{ width: `${v}%` }}
                    />
                  </div>
                  <div className="w-14 flex items-center justify-end gap-0.5">
                    <span className="text-xs font-semibold text-ink-600">{v}</span>
                    {improved && <ArrowUpRight className="w-3 h-3 text-emerald-500" />}
                    {declined && <ArrowDownRight className="w-3 h-3 text-rose2-500" />}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-ink-100 grid grid-cols-2 gap-3 text-center">
            <div>
              <div className="text-xs text-ink-400">进步维度</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600">
                {radarEntries.filter(([k]) => delta(k) > 0).length}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-400">下降维度</div>
              <div className="mt-1 text-2xl font-bold text-rose2-500">
                {radarEntries.filter(([k]) => delta(k) < 0).length}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        <div className="bg-white rounded-2xl border border-ink-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-rose2-500" />
              <div className="text-sm font-semibold text-ink-700">改进建议</div>
            </div>
            <div className="text-xs text-ink-400">
              {suggestions.length} 条 · 按严重程度排序
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {suggestions.map((s) => {
              const st = severityStyle[s.severity];
              return (
                <div
                  key={s.id}
                  className="rounded-xl border border-ink-100 p-4 hover:border-brand-300 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className={cls("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", st.bg, st.text)}>
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="text-sm font-semibold text-ink-700">{s.title}</div>
                        <span className={cls("text-[10px] px-2 py-0.5 rounded font-semibold", st.bg, st.text)}>
                          {st.label}优先
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-ink-100 text-ink-500 font-semibold">
                          {s.dimension}
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm text-ink-600 leading-relaxed">{s.description}</div>
                      {s.refs && s.refs.length > 0 && (
                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                          {s.refs.map((r, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 font-semibold"
                            >
                              <BookOpen className="w-3 h-3" />
                              {r.source} · P.{r.page}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
              <FileText className="w-4 h-4 text-brand-500" /> 本轮参与评委
            </div>
            <div className="mt-4 space-y-3">
              {judges.map((j) => (
                <div key={j.id} className="flex items-center gap-3">
                  <JudgeAvatar judge={j} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink-700 truncate">{j.name}</div>
                    <div className="text-[11px] text-ink-400">{j.role}</div>
                  </div>
                  <div className="text-[11px] text-ink-400">{j.style.专业侧重}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
              <Sparkles className="w-4 h-4 text-amber-500" /> 下一步建议
            </div>
            <div className="mt-3 space-y-2">
              {[
                { text: "针对薄弱维度进行专项训练", action: "/training" },
                { text: "补充相关答辩材料到知识库", action: "/knowledge" },
                { text: "查看历史能力成长曲线", action: "/history" },
              ].map((item) => (
                <Link
                  key={item.text}
                  to={item.action}
                  className="flex items-center justify-between p-3 rounded-lg bg-brand-50/50 hover:bg-brand-50 border border-brand-100 text-xs text-ink-700 font-semibold transition-all"
                >
                  <span>{item.text}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-brand-500" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
