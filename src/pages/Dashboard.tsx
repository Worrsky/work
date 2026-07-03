import { Link, useNavigate } from "react-router-dom";
import {
  BookOpenCheck,
  Clock,
  TrendingUp,
  Users,
  Zap,
  ArrowRight,
  Sparkles,
  BrainCircuit,
  FileSearch,
  Target,
} from "lucide-react";
import RadarChart from "../components/RadarChart";
import RadarBars from "../components/RadarBars";
import { useAppStore } from "../store/useAppStore";
import { formatDuration } from "../lib/utils";

export default function Dashboard() {
  const { stats, report, history, startTraining } = useAppStore();
  const navigate = useNavigate();

  const startQuick = () => {
    startTraining("rotating", ["academic", "applied", "rigorous", "skeptical"]);
    navigate("/training");
  };

  const cards = [
    {
      label: "累计训练次数",
      value: stats.totalSessions,
      suffix: "次",
      icon: BrainCircuit,
      gradient: "from-brand-500 to-brand-600",
      delta: "+12%",
    },
    {
      label: "平均综合得分",
      value: stats.avgScore,
      suffix: "分",
      icon: TrendingUp,
      gradient: "from-cyber-500 to-cyber-600",
      delta: "+6 分",
    },
    {
      label: "训练时长",
      value: stats.hoursTrained,
      suffix: "小时",
      icon: Clock,
      gradient: "from-amber2-500 to-amber2-600",
      delta: "+3h",
    },
    {
      label: "知识库文档",
      value: stats.materialsCount,
      suffix: "份",
      icon: BookOpenCheck,
      gradient: "from-violet-500 to-violet-600",
      delta: "+2",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-brand-700 via-brand-600 to-cyber-600 text-white shadow-card">
        <div className="absolute inset-0 grid-pattern opacity-40" />
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-cyber-400/20 blur-3xl" />
        <div className="relative flex items-center gap-8">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-medium tracking-widest">
              <Sparkles className="w-3 h-3" /> AI 驱动 · 多智能体协同
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">
              你好，欢迎回到 YuManus 智能答辩实训平台
            </h1>
            <p className="mt-3 text-white/85 max-w-xl leading-relaxed">
              继续你的答辩训练。根据上一份报告，建议优先强化<span className="font-semibold text-amber2-400"> 实验严谨度 </span>
              维度，本轮为你推荐连环追问强化模式。
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={startQuick}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-brand-700 font-semibold text-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                开始新一轮模拟答辩 <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/knowledge"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 backdrop-blur text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all"
              >
                上传答辩材料
              </Link>
            </div>
          </div>
          <div className="hidden lg:block w-64">
            <div className="glass rounded-2xl p-5 text-ink-700 shadow-card">
              <div className="text-xs font-semibold text-ink-400 tracking-widest">综合得分</div>
              <div className="mt-1 text-4xl font-bold gradient-text">{report?.overallScore ?? 0}</div>
              <div className="mt-2 text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> 较上次 +8 分
              </div>
              <div className="mt-3 border-t border-ink-100 pt-3 text-xs text-ink-500">
                下次训练建议：<br />
                · 重点补强 实验严谨度<br />
                · 使用连环追问模式
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl p-5 border border-ink-100 hover:shadow-card hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.gradient} flex items-center justify-center text-white shadow-glow`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-xs font-medium text-ink-400">{c.label}</div>
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <div className="text-3xl font-bold text-ink-800">{c.value}</div>
                <div className="text-xs text-ink-400">{c.suffix}</div>
              </div>
              <div className="mt-2 text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> 本周 {c.delta}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar */}
        <div className="col-span-2 bg-white rounded-2xl p-6 border border-ink-100">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-ink-700">最近一次能力画像</div>
              <div className="text-xs text-ink-400 mt-0.5">与上一次训练对比 · 虚线为上次</div>
            </div>
            <Link
              to="/report"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              查看完整报告 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <RadarChart data={report?.radar ?? ({} as any)} compare={report?.previousRadar} size={300} />
            <RadarBars data={report?.radar ?? ({} as any)} />
          </div>
        </div>

        {/* Weak points */}
        <div className="bg-white rounded-2xl p-6 border border-ink-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
            <Target className="w-4 h-4 text-rose2-500" /> 薄弱维度 Top 3
          </div>
          <div className="mt-1 text-xs text-ink-400">系统自动识别的下一轮重点</div>
          <div className="mt-4 space-y-3">
            {stats.weakDims.map((w, idx) => (
              <div
                key={w.key}
                className="flex items-center gap-3 p-3 rounded-xl bg-rose-50/50 border border-rose-100"
              >
                <div className="w-8 h-8 rounded-lg bg-rose2-500/10 text-rose2-600 flex items-center justify-center text-xs font-bold">
                  0{idx + 1}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-ink-700">{w.key}</div>
                  <div className="mt-1 h-1.5 bg-white rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose2-400 to-amber2-400"
                      style={{ width: `${w.score}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs text-ink-400 font-semibold">{w.score}</div>
              </div>
            ))}
          </div>
          <button
            onClick={startQuick}
            className="mt-5 w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyber-500 text-white text-sm font-semibold hover:shadow-lg transition-all"
          >
            针对性强化训练
          </button>
        </div>
      </section>

      {/* Recent sessions */}
      <section className="bg-white rounded-2xl p-6 border border-ink-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-ink-500" />
            <div className="text-sm font-semibold text-ink-700">最近训练</div>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            查看全部历史 <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="mt-4 space-y-2">
          {history.slice(0, 4).map((h) => (
            <div
              key={h.id}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-brand-50/50 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-100 to-cyan-100 flex items-center justify-center text-brand-700 font-bold">
                {h.score}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-ink-700 truncate">{h.title}</div>
                <div className="text-xs text-ink-400 mt-0.5">
                  {h.mode === "single" ? "单评委" : h.mode === "rotating" ? "多评委轮流" : "连环追问"} ·{" "}
                  {h.turns} 轮对话 · {h.date}
                </div>
              </div>
              <div className="text-xs text-ink-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatDuration(h.durationMin * 60 * 1000)}
              </div>
              <Link
                to="/report"
                className="px-3 py-1.5 rounded-lg bg-ink-50 hover:bg-brand-500 hover:text-white text-ink-500 text-xs font-semibold flex items-center gap-1 transition-all"
              >
                <FileSearch className="w-3 h-3" /> 回放
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
