import { useState } from "react";
import { Settings2, Sparkles, Wand2, Sliders, RotateCcw, Save } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import JudgeAvatar from "../components/JudgeAvatar";
import type { Judge, GapType } from "../../shared/types";
import { cls } from "../lib/utils";

const gapOptions: Array<{ id: GapType; label: string; color: string }> = [
  { id: "contradiction", label: "前后矛盾", color: "bg-rose-50 text-rose-600 border-rose-200" },
  { id: "vagueness", label: "表述模糊", color: "bg-amber-50 text-amber-600 border-amber-200" },
  { id: "missing", label: "关键缺失", color: "bg-violet-50 text-violet-600 border-violet-200" },
  { id: "off-topic", label: "偏离主题", color: "bg-cyan-50 text-cyan-600 border-cyan-200" },
];

const presetTags: string[] = ["理论", "文献", "创新", "落地", "工程", "实验", "数据", "矛盾", "模糊", "缺失", "MVP", "指标"];

export default function Config() {
  const { judges, updateJudge } = useAppStore();
  const [activeId, setActiveId] = useState(judges[0]?.id ?? "");
  const [probe, setProbe] = useState("");
  const [probing, setProbing] = useState(false);
  const active = judges.find((j) => j.id === activeId) ?? judges[0];

  const handleSlider = (key: keyof Judge["style"], value: number) => {
    updateJudge(active.id, { style: { ...active.style, [key]: value } } as Partial<Judge>);
  };

  const toggleTag = (tag: string) => {
    const has = active.tags.includes(tag);
    updateJudge(active.id, { tags: has ? active.tags.filter((t) => t !== tag) : [...active.tags, tag] });
  };

  const testProbe = () => {
    setProbing(true);
    setTimeout(() => {
      setProbe(
        `基于【${active.role}】的设定，我将针对你的回答从『${active.style.专业侧重}』视角进行追问：` +
          "你提到这个方案效果显著，能否给出具体的量化对比数据与统计显著性分析？",
      );
      setProbing(false);
    }, 900);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr_380px] gap-6">
      {/* Judge list */}
      <aside className="space-y-4">
        <div className="bg-white rounded-2xl border border-ink-100 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
            <Settings2 className="w-4 h-4 text-brand-500" /> 评委列表
          </div>
          <div className="mt-3 space-y-1.5">
            {judges.map((j) => {
              const isActive = activeId === j.id;
              return (
                <button
                  key={j.id}
                  onClick={() => setActiveId(j.id)}
                  className={cls(
                    "w-full flex items-center gap-3 p-2 rounded-xl border transition-all text-left",
                    isActive ? "border-brand-500 bg-brand-50" : "border-ink-100 hover:border-brand-300",
                  )}
                >
                  <JudgeAvatar judge={j} size={36} active={isActive} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-ink-700 truncate">{j.name}</div>
                    <div className="text-[10px] text-ink-400 truncate">{j.role}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-ink-100 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-700">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> 漏洞检测范围
          </div>
          <div className="mt-3 space-y-1.5">
            {gapOptions.map((g) => (
              <label
                key={g.id}
                className={cls(
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer",
                  g.color,
                )}
              >
                <input type="checkbox" defaultChecked className="accent-brand-600" />
                {g.label}
              </label>
            ))}
          </div>
        </div>
      </aside>

      {/* Middle: config panel */}
      <section className="bg-white rounded-2xl border border-ink-100 p-6 space-y-6">
        <header className="flex items-start gap-4">
          <JudgeAvatar judge={active} size={56} showGlow />
          <div className="flex-1">
            <div className="text-lg font-bold text-ink-800">{active.name}</div>
            <div className="text-xs text-ink-400 mt-0.5">{active.role} · {active.bio}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {active.tags.map((t) => (
                <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 font-semibold">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg bg-ink-50 hover:bg-ink-100 text-ink-500 text-xs font-semibold flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> 重置
            </button>
            <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-brand-600 to-cyber-500 text-white text-xs font-semibold flex items-center gap-1">
              <Save className="w-3 h-3" /> 保存
            </button>
          </div>
        </header>

        <div className="border border-ink-100 rounded-xl p-4 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-700">
            <Sliders className="w-3.5 h-3.5 text-brand-500" /> 追问参数调节
          </div>

          {(["追问力度"] as const).map((key) => {
            const value = active.style[key];
            return (
              <div key={key}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-ink-500">{key}</span>
                  <span className="text-brand-600 font-semibold">{value}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={value}
                  onChange={(e) => handleSlider(key, Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
                <div className="mt-1 flex justify-between text-[10px] text-ink-300">
                  <span>温和</span>
                  <span>适中</span>
                  <span>犀利</span>
                </div>
              </div>
            );
          })}

          <div>
            <div className="text-xs font-semibold text-ink-500 mb-1.5">专业侧重</div>
            <input
              value={active.style.专业侧重}
              onChange={(e) => updateJudge(active.id, { style: { ...active.style, 专业侧重: e.target.value } })}
              className="w-full px-3 py-2 rounded-lg border border-ink-100 bg-ink-50 text-sm outline-none focus:border-brand-400 focus:bg-white transition-all"
            />
          </div>

          <div>
            <div className="text-xs font-semibold text-ink-500 mb-1.5">语气风格</div>
            <div className="flex items-center gap-2 flex-wrap">
              {["温和", "严谨", "犀利", "直接", "幽默"].map((t) => {
                const isSelected = active.style.语气风格 === t;
                return (
                  <button
                    key={t}
                    onClick={() => updateJudge(active.id, { style: { ...active.style, 语气风格: t } })}
                    className={cls(
                      "px-3 py-1 rounded-lg text-xs font-semibold border transition-all",
                      isSelected
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-ink-100 bg-ink-50 text-ink-500 hover:border-brand-300",
                    )}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border border-ink-100 rounded-xl p-4">
          <div className="text-xs font-semibold text-ink-500 mb-2">专业标签（决定追问的知识点分布）</div>
          <div className="flex flex-wrap gap-1.5">
            {presetTags.map((t) => {
              const has = active.tags.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => toggleTag(t)}
                  className={cls(
                    "px-2.5 py-1 rounded-md text-xs font-semibold border transition-all",
                    has
                      ? "border-brand-500 bg-brand-50 text-brand-600"
                      : "border-ink-100 bg-white text-ink-400 hover:border-brand-300",
                  )}
                >
                  #{t}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right: probe */}
      <aside className="space-y-4">
        <div className="bg-white rounded-2xl border border-ink-100 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
            <Wand2 className="w-4 h-4 text-amber-500" /> 单评委问题预览
          </div>
          <div className="mt-1 text-xs text-ink-400">实时预览该评委的典型提问风格</div>
          <div className="mt-3">
            <button
              onClick={testProbe}
              disabled={probing}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyber-500 text-white text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {probing ? (
                <>
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span>生成中</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" /> 生成一个典型追问
                </>
              )}
            </button>
          </div>
          {probe && (
            <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/50 p-3 text-xs text-ink-700 leading-relaxed">
              {probe}
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-brand-600 to-cyber-500 text-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="w-4 h-4" /> 配置生效范围
          </div>
          <div className="mt-2 text-xs text-white/85 leading-relaxed">
            所有修改将在下次训练开始时自动加载。
            调整追问力度和专业侧重将显著影响训练的挑战性和针对性。
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="glass rounded-lg p-2 text-ink-700">
              <div className="font-semibold">生效模型</div>
              <div className="text-ink-500">当前选中评委</div>
            </div>
            <div className="glass rounded-lg p-2 text-ink-700">
              <div className="font-semibold">下次训练</div>
              <div className="text-ink-500">立即生效</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
