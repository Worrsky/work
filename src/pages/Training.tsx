import { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  PlayCircle,
  PauseCircle,
  Send,
  Square,
  SkipForward,
  AlertTriangle,
  AlertCircle,
  Flag,
  Bot,
  User,
  ListChecks,
  Radio,
  Sparkles,
  Waves,
  Volume2,
} from "lucide-react";
import type { TrainingMode, JudgeId, ChatMessage } from "../../shared/types";
import { useAppStore } from "../store/useAppStore";
import JudgeAvatar from "../components/JudgeAvatar";
import { cls, formatTime } from "../lib/utils";

const modeMeta: Record<TrainingMode, { label: string; icon: any }> = {
  single: { label: "单评委", icon: User },
  rotating: { label: "多评委轮流", icon: ListChecks },
  probing: { label: "连环追问", icon: AlertTriangle },
};

const gapLabel: Record<string, string> = {
  contradiction: "前后矛盾",
  vagueness: "表述模糊",
  missing: "关键缺失",
  "off-topic": "偏离主题",
};

const gapTone: Record<string, string> = {
  contradiction: "bg-rose-50 text-rose-600 border-rose-200",
  vagueness: "bg-amber-50 text-amber-600 border-amber-200",
  missing: "bg-violet-50 text-violet-600 border-violet-200",
  "off-topic": "bg-cyan-50 text-cyan-600 border-cyan-200",
};

export default function Training() {
  const navigate = useNavigate();
  const {
    judges,
    currentSession,
    materials,
    startTraining,
    sendAnswer,
    nextStep,
    finishTraining,
    lastGap,
    acknowledgeGap,
  } = useAppStore();
  const [mode, setMode] = useState<TrainingMode>("rotating");
  const [selected, setSelected] = useState<JudgeId[]>(["academic", "rigorous", "skeptical"]);
  const [materialId, setMaterialId] = useState<string>(materials[0]?.id ?? "");
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const session = currentSession;
  const activeJudge = useMemo(
    () => judges.find((j) => j.id === session?.currentJudgeId) ?? judges[0],
    [judges, session],
  );
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [session?.messages.length]);
  const toggleJudge = (id: JudgeId) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const handleStart = () => selected.length > 0 && startTraining(mode, selected, materialId || undefined);
  const handleSend = () => {
    if (!input.trim() || !session) return;
    sendAnswer(input.trim());
    setInput("");
  };
  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFinish = () => {
    if (isFinishing) return;
    setIsFinishing(true);
    finishTraining();
    navigate("/report");
  };

  if (!session) {
    return (
      <div className="space-y-5">
        <section className="rounded-2xl p-5 bg-gradient-to-br from-brand-700 via-brand-600 to-cyber-600 text-white shadow-card">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-xs font-medium tracking-widest">
            <Sparkles className="w-3 h-3" /> 多智能体协同 · 实时漏洞检测
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight">开启一场模拟答辩</h1>
          <p className="mt-1.5 text-white/80 text-sm max-w-2xl">选择训练模式、评委组合与绑定的答辩材料，YuManus 将扮演多位评委进行真实答辩演练。</p>
        </section>
        <div className="bg-white rounded-2xl border border-ink-100 p-5 space-y-4">
          <div>
            <div className="text-sm font-semibold text-ink-700">1. 选择训练模式</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(Object.keys(modeMeta) as TrainingMode[]).map((m) => {
                const meta = modeMeta[m];
                const Icon = meta.icon;
                const active = mode === m;
                return (
                  <button key={m} onClick={() => setMode(m)} className={cls("flex items-center gap-2 rounded-xl border p-2.5 transition-all", active ? "border-brand-500 bg-brand-50/60 shadow-glow" : "border-ink-100 hover:border-brand-300")}>
                    <div className={cls("w-6 h-6 rounded-lg flex items-center justify-center shrink-0", active ? "bg-brand-600 text-white" : "bg-ink-50 text-ink-500")}>
                      <Icon className="w-3 h-3" />
                    </div>
                    <div className="text-xs font-semibold text-ink-700">{meta.label}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-ink-700">2. 选择评委</div>
              <div className="text-xs text-ink-400">已选 {selected.length} 位</div>
            </div>
            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
              {judges.map((j) => {
                const active = selected.includes(j.id);
                return (
                  <button key={j.id} onClick={() => toggleJudge(j.id)} className={cls("flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all", active ? "border-brand-500 bg-brand-50/50" : "border-ink-100 hover:border-brand-300")}>
                    <JudgeAvatar judge={j} active={active} size={32} />
                    <div className="text-[11px] font-semibold text-ink-700 truncate w-full text-center">{j.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold text-ink-700">3. 绑定答辩材料（可选）</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button onClick={() => setMaterialId("")} className={cls("text-left rounded-xl border p-2.5 transition-all text-xs", !materialId ? "border-brand-500 bg-brand-50/50" : "border-ink-100 hover:border-brand-300")}>
                <div className="font-semibold text-ink-700">不绑定材料</div>
                <div className="text-ink-400 mt-0.5">通用模拟问答</div>
              </button>
              {materials.map((m) => {
                const active = materialId === m.id;
                const ready = m.status === "ready";
                return (
                  <button key={m.id} disabled={!ready} onClick={() => setMaterialId(m.id)} className={cls("text-left rounded-xl border p-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs", active ? "border-brand-500 bg-brand-50/50" : "border-ink-100 hover:border-brand-300")}>
                    <div className="font-semibold text-ink-700 truncate">{m.title}</div>
                    <div className="mt-0.5 text-ink-400">{ready ? `${m.pageCount || "—"} 页` : "解析中"} · {m.chunks.length} 分块</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pt-1 flex items-center gap-3">
            <button onClick={handleStart} disabled={selected.length === 0} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyber-500 text-white text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50">
              <PlayCircle className="w-4 h-4" /> 开始模拟答辩
            </button>
            <div className="text-xs text-ink-400">开始后进入实时对话界面</div>
          </div>
        </div>
      </div>
    );
  }

  const gaps = session.gaps;
  const openGap = gaps.find((g) => !g.resolved);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 h-[calc(100vh-10rem)]">
      <div className="bg-white rounded-2xl border border-ink-100 flex flex-col overflow-hidden">
        <div className="px-4 py-2.5 border-b border-ink-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {judges.filter((j) => session.judgeIds.includes(j.id)).map((j) => (
                <JudgeAvatar key={j.id} judge={j} size={28} />
              ))}
            </div>
            <div>
              <div className="text-sm font-semibold text-ink-700 leading-tight">{session.title}</div>
              <div className="text-[11px] text-ink-400 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-emerald-500" /> 进行中 · {modeMeta[session.mode].label} · {formatTime(session.startedAt ?? Date.now())}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={nextStep} className="px-2.5 py-1.5 rounded-lg bg-ink-50 hover:bg-brand-500 hover:text-white text-ink-500 text-xs font-semibold flex items-center gap-1 transition-all">
              <SkipForward className="w-3 h-3" /> 下一轮
            </button>
            <button onClick={handleFinish} disabled={isFinishing} className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 hover:text-white text-rose-600 text-xs font-semibold flex items-center gap-1 transition-all disabled:opacity-50">
              <Square className="w-3 h-3" /> {isFinishing ? "生成中..." : "结束"}
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
          {session.messages.map((m: ChatMessage) => {
            const judge = judges.find((j) => j.id === m.judgeId);
            const isJudge = m.role === "judge";
            return (
              <div key={m.id} className={cls("flex items-start gap-2", isJudge ? "" : "flex-row-reverse")}>
                {isJudge && judge ? (
                  <JudgeAvatar judge={judge} size={30} active />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-cyber-500 text-white flex items-center justify-center">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
                <div className="max-w-[80%]">
                  <div className="flex items-center gap-2 text-[10px] text-ink-400 mb-0.5">
                    <span className="font-semibold text-ink-500">{isJudge ? judge?.name ?? "评委" : "你"}</span>
                    <span>{formatTime(m.time)}</span>
                  </div>
                  <div className={cls("rounded-xl px-3 py-2 text-sm leading-relaxed", isJudge ? "bg-ink-50 text-ink-700 border border-ink-100 rounded-tl-sm" : "bg-gradient-to-br from-brand-600 to-cyber-500 text-white rounded-tr-sm shadow-glow")}>
                    {m.content}
                  </div>
                  {m.refs && m.refs.length > 0 && (
                    <div className="mt-1.5 space-y-1">
                      {m.refs.map((r, idx) => (
                        <div key={idx} className="rounded-lg border border-ink-100 bg-white px-2 py-1 text-[10px] text-ink-600">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1 py-0.5 rounded bg-brand-50 text-brand-600 font-semibold">{r.source}</span>
                            <span className="text-ink-400">P.{r.page}</span>
                            <span className="ml-auto text-emerald-600 font-semibold">{(r.score * 100).toFixed(0)}%</span>
                          </div>
                          <div className="mt-0.5 text-ink-500 line-clamp-2">{r.snippet}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-ink-100 p-3">
          {lastGap && (
            <div className="mb-2 rounded-xl border border-amber-200 bg-amber-50 p-2 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
              <div className="flex-1 text-[11px]">
                <div className="font-semibold text-amber-700">潜在漏洞</div>
                <div className="text-amber-600 mt-0.5">{lastGap.text}</div>
              </div>
              <button onClick={acknowledgeGap} className="text-[11px] font-semibold text-amber-700 hover:text-amber-800">知道了</button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={`回答 ${activeJudge?.name} 的问题…`}
              rows={2}
              className="flex-1 resize-none rounded-xl border border-ink-100 bg-ink-50 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:bg-white transition-all"
            />
            <button
              onClick={() => setIsRecording((v) => !v)}
              className={cls(
                "w-9 h-9 rounded-xl flex items-center justify-center transition-all",
                isRecording ? "bg-rose-500 text-white animate-pulse" : "bg-ink-50 hover:bg-ink-100 text-ink-500",
              )}
              title="语音输入"
            >
              {isRecording ? <PauseCircle className="w-4 h-4" /> : <Waves className="w-4 h-4" />}
            </button>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-cyber-500 text-white flex items-center justify-center hover:shadow-lg transition-all disabled:opacity-50"
              title="发送"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-1 flex items-center justify-between text-[10px] text-ink-400">
            <div className="flex items-center gap-1.5"><Volume2 className="w-3 h-3" /> Enter 发送 · Shift+Enter 换行</div>
            <div>{input.length} 字</div>
          </div>
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto">
        <div className="bg-white rounded-2xl border border-ink-100 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-700">
            <Bot className="w-3.5 h-3.5 text-brand-500" /> 当前评委
          </div>
          {activeJudge && (
            <div className="mt-2 flex items-center gap-3">
              <JudgeAvatar judge={activeJudge} active size={40} showGlow />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-ink-800 truncate">{activeJudge.name}</div>
                <div className="text-[11px] text-ink-400 truncate">{activeJudge.role}</div>
              </div>
            </div>
          )}
        </div>
        <div className="bg-white rounded-2xl border border-ink-100 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-700">
              <Flag className="w-3.5 h-3.5 text-rose2-500" /> 漏洞面板
            </div>
            <span className="text-[11px] text-ink-400">{gaps.length} 条</span>
          </div>
          <div className="mt-2 space-y-1.5 max-h-48 overflow-y-auto">
            {openGap ? (
              <div className={cls("rounded-lg border px-2 py-1.5 text-[11px] leading-relaxed", gapTone[openGap.type] ?? "bg-ink-50 text-ink-500 border-ink-100")}>
                <div className="flex items-center gap-1 font-semibold">
                  <AlertCircle className="w-3 h-3" /> {gapLabel[openGap.type]}
                </div>
                <div className="mt-0.5">{openGap.text}</div>
              </div>
            ) : (
              <div className="text-[11px] text-ink-400 py-2 text-center">暂无待处理漏洞</div>
            )}
            {gaps.filter((g) => g.resolved).length > 0 && (
              <div className="pt-1.5 mt-1.5 border-t border-ink-100 text-[11px] text-ink-400 text-center">
                已修复 {gaps.filter((g) => g.resolved).length} 条
              </div>
            )}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-ink-100 p-4">
          <div className="text-xs font-semibold text-ink-700">本轮进度</div>
          <div className="mt-2 space-y-1">
            {judges.filter((j) => session.judgeIds.includes(j.id)).map((j) => {
              const active = session.currentJudgeId === j.id;
              return (
                <div key={j.id} className={cls("flex items-center gap-2 p-1 rounded-lg transition-all", active ? "bg-brand-50" : "")}>
                  <JudgeAvatar judge={j} size={22} active={active} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-semibold text-ink-700 truncate">{j.name}</div>
                    <div className="text-[10px] text-ink-400 truncate">{j.role}</div>
                  </div>
                  {active && <PlayCircle className="w-3.5 h-3.5 text-brand-500" />}
                </div>
              );
            })}
          </div>
          <button onClick={handleFinish} disabled={isFinishing} className="mt-2.5 w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-semibold hover:shadow-lg transition-all disabled:opacity-50">
            {isFinishing ? "生成中..." : "生成评估报告"}
          </button>
        </div>
      </div>
    </div>
  );
}
