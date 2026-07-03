import { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Sparkles,
  ChevronRight,
  FileCode,
  Table,
  BarChart3,
} from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import type { Material } from "../../shared/types";
import { cls } from "../lib/utils";

const TypeIcon = {
  pdf: FileText,
  docx: FileSpreadsheet,
  pptx: FileCode,
  image: ImageIcon,
};

const typeStyles: Record<Material["type"], { bg: string; text: string }> = {
  pdf: { bg: "bg-rose-50", text: "text-rose-500" },
  docx: { bg: "bg-brand-50", text: "text-brand-500" },
  pptx: { bg: "bg-amber-50", text: "text-amber-500" },
  image: { bg: "bg-emerald-50", text: "text-emerald-500" },
};

const statusLabel: Record<Material["status"], { text: string; color: string; dot: string }> = {
  pending: { text: "待解析", color: "text-ink-400", dot: "bg-ink-300" },
  parsing: { text: "多模态解析中", color: "text-brand-600", dot: "bg-brand-500 animate-pulse" },
  indexing: { text: "向量化中", color: "text-amber-600", dot: "bg-amber-500 animate-pulse" },
  ready: { text: "已就绪", color: "text-emerald-600", dot: "bg-emerald-500" },
};

export default function Knowledge() {
  const { materials, addMaterial, removeMaterial } = useAppStore();
  const [dragOver, setDragOver] = useState(false);
  const [query, setQuery] = useState("RAG 检索增强的核心机制");
  const [activeId, setActiveId] = useState<string>(materials[0]?.id ?? "");
  const active = materials.find((m) => m.id === activeId);
  const results = query
    ? (active?.chunks ?? []).map((c) => ({
        ...c,
        score: 0.65 + Math.random() * 0.34,
      }))
    : [];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const type: Material["type"] = "pdf";
    const m = addMaterial(`新上传文档 · ${Date.now().toString().slice(-4)}`, type);
    setActiveId(m.id);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr_420px] gap-6">
      {/* Left: material list */}
      <div className="space-y-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cls(
            "rounded-2xl p-5 border-2 border-dashed transition-all cursor-pointer",
            dragOver
              ? "border-brand-500 bg-brand-50/60"
              : "border-brand-200 bg-white hover:border-brand-400 hover:bg-brand-50/30",
          )}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-cyber-500 flex items-center justify-center text-white shadow-glow">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div className="mt-3 text-sm font-semibold text-ink-700">拖拽上传答辩材料</div>
            <div className="mt-1 text-xs text-ink-400">支持 PDF / Word / PPT / 图片 · 多模态解析</div>
            <div className="mt-4 flex items-center gap-1.5 flex-wrap justify-center">
              {(["pdf", "docx", "pptx", "image"] as const).map((t) => {
                const Icon = TypeIcon[t];
                const s = typeStyles[t];
                return (
                  <div
                    key={t}
                    className={cls("px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1", s.bg, s.text)}
                  >
                    <Icon className="w-3 h-3" />
                    .{t}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-ink-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-ink-100 text-xs font-semibold text-ink-500 tracking-widest flex items-center justify-between">
            <span>材料列表 · {materials.length}</span>
            <span className="text-ink-300">点击查看</span>
          </div>
          <div className="max-h-[480px] overflow-y-auto">
            {materials.map((m) => {
              const Icon = TypeIcon[m.type];
              const s = typeStyles[m.type];
              const st = statusLabel[m.status];
              const active = activeId === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setActiveId(m.id)}
                  className={cls(
                    "w-full text-left px-4 py-3 flex items-start gap-3 border-b border-ink-50 last:border-b-0 transition-all",
                    active ? "bg-brand-50" : "hover:bg-ink-50",
                  )}
                >
                  <div className={cls("w-9 h-9 rounded-lg flex items-center justify-center", s.bg, s.text)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink-700 truncate">{m.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-[11px]">
                      <span className={cls("inline-flex items-center gap-1", st.color)}>
                        <span className={cls("w-1.5 h-1.5 rounded-full", st.dot)} />
                        {st.text}
                      </span>
                      <span className="text-ink-300">·</span>
                      <span className="text-ink-400">{m.pageCount || "—"} 页</span>
                    </div>
                    {m.status !== "ready" && (
                      <div className="mt-2 h-1 bg-ink-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-brand-500 to-cyber-500 transition-all"
                          style={{ width: `${m.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  {m.status === "ready" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMaterial(m.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-ink-300 hover:text-rose2-500"
                    >
                      <AlertCircle className="w-4 h-4" />
                    </button>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Middle: content */}
      <div className="bg-white rounded-2xl border border-ink-100 p-6">
        {active ? (
          <>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold text-ink-400 tracking-widest">
                  材料详情 · 多模态结构化解析结果
                </div>
                <div className="mt-1 text-lg font-bold text-ink-800">{active.title}</div>
                <div className="mt-1 text-xs text-ink-400">
                  {active.chunks.length} 个语义分块 · 已绑定页码溯源
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> 已向量化
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "文本分块", value: active.chunks.filter((c) => c.type === "text").length, icon: FileText, color: "from-brand-500 to-brand-600" },
                { label: "表格识别", value: active.chunks.filter((c) => c.type === "table").length, icon: Table, color: "from-amber2-500 to-amber2-600" },
                { label: "图表语义", value: active.chunks.filter((c) => c.type === "figure").length, icon: BarChart3, color: "from-violet-500 to-violet-600" },
                { label: "公式抽取", value: active.chunks.filter((c) => c.type === "formula").length, icon: FileCode, color: "from-cyber-500 to-cyber-600" },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="rounded-xl border border-ink-100 p-4">
                    <div className="flex items-center gap-2 text-[11px] text-ink-400 font-semibold">
                      <Icon className="w-3.5 h-3.5" />
                      {s.label}
                    </div>
                    <div className="mt-2 text-2xl font-bold text-ink-800">{s.value}</div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-ink-700">章节树 · 结构化预览</div>
                <div className="text-xs text-ink-400">点击片段可查看原文</div>
              </div>
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-2">
                {active.chunks.map((c) => (
                  <div
                    key={c.id}
                    className="group rounded-xl border border-ink-100 hover:border-brand-300 hover:bg-brand-50/30 transition-all p-4"
                  >
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-ink-100 text-ink-500 font-semibold">
                        P.{c.page}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-600 font-semibold">
                        {c.section}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 font-semibold">
                        {c.type === "text" ? "正文" : c.type === "table" ? "表格" : c.type === "figure" ? "图表" : "公式"}
                      </span>
                      <ChevronRight className="w-3 h-3 ml-auto text-ink-300 group-hover:text-brand-500" />
                    </div>
                    <div className="mt-2 text-sm text-ink-600 leading-relaxed">{c.content}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-ink-400 text-sm">
            尚未选择材料
          </div>
        )}
      </div>

      {/* Right: RAG search */}
      <div className="bg-white rounded-2xl border border-ink-100 p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
          <Sparkles className="w-4 h-4 text-brand-500" /> RAG 检索测试
        </div>
        <div className="mt-1 text-xs text-ink-400">
          输入你的提问，系统展示大模型引用的材料片段与匹配度
        </div>
        <div className="mt-4">
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-ink-50 border border-ink-100 focus-within:border-brand-400 transition-all">
            <Search className="w-4 h-4 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="尝试：实验设计中用了什么基线？"
              className="flex-1 bg-transparent outline-none text-sm text-ink-700"
            />
          </div>
        </div>
        <div className="mt-4 space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {results.map((r) => (
            <div key={r.id} className="rounded-xl border border-ink-100 p-4 hover:border-brand-300 transition-all">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 font-semibold">P.{r.page}</span>
                  <span className="font-semibold text-ink-500">{r.section}</span>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600 font-semibold">
                  {r.score.toFixed(2)}
                </div>
              </div>
              <div className="mt-2 text-sm text-ink-600 leading-relaxed line-clamp-3">{r.content}</div>
            </div>
          ))}
          {results.length === 0 && (
            <div className="text-center text-xs text-ink-400 py-10">
              输入关键词后将展示最相关的材料片段
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
