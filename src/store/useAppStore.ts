import { create } from "zustand";
import type {
  Judge,
  Material,
  TrainingSession,
  ChatMessage,
  Gap,
  RadarScores,
  Suggestion,
  Report,
  HistoryItem,
  Stats,
  TrainingMode,
  GapType,
} from "../../shared/types";
import {
  judges as seedJudges,
  initialMaterials,
  defaultRadar,
  previousRadar,
  defaultSuggestions,
  historyItems,
} from "../lib/mock";
import { uid } from "../lib/utils";

interface User {
  id: string;
  name: string;
  email: string;
  major?: string;
  school?: string;
  grade?: string;
  level?: number;
}

interface AppState {
  judges: Judge[];
  materials: Material[];
  history: HistoryItem[];
  currentSession: TrainingSession | null;
  report: Report | null;
  stats: Stats;
  lastGap: GapAlertPayload | null;
  user: User | null;
  token: string | null;
  // actions
  updateJudge: (id: string, patch: Partial<Judge>) => void;
  addMaterial: (title: string, type: Material["type"]) => Material;
  updateMaterial: (id: string, patch: Partial<Material>) => void;
  setMaterials: (materials: Material[]) => void;
  removeMaterial: (id: string) => void;
  startTraining: (mode: TrainingMode, judgeIds: string[], materialId?: string) => void;
  sendAnswer: (content: string) => void;
  nextStep: () => void;
  finishTraining: () => void;
  loadReport: (reportId?: string) => void;
  acknowledgeGap: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, major?: string, school?: string, grade?: string) => Promise<void>;
  logout: () => void;
}

interface GapAlertPayload {
  type: GapType;
  text: string;
  judgeId: string;
}

function buildStats(materials: Material[], history: HistoryItem[]): Stats {
  const dimKeys: Array<keyof RadarScores> = [
    "项目理解",
    "逻辑表达",
    "实验严谨度",
    "创新思维",
    "临场应变",
    "表达流畅度",
  ];
  const avg =
    history.length > 0
      ? Math.round(history.reduce((s, h) => s + h.score, 0) / history.length)
      : 0;
  const weakDims = dimKeys
    .map((k) => ({
      key: k,
      score: Math.max(
        30,
        Math.round(
          history.reduce((s, h) => s + (h.radar[k] ?? 0), 0) / Math.max(1, history.length),
        ),
      ),
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  return {
    totalSessions: history.length,
    avgScore: avg,
    materialsCount: materials.length,
    hoursTrained: Math.round(history.reduce((s, h) => s + h.durationMin, 0) / 60),
    weakDims,
    judgeActivity: defaultJudges.map((j) => ({
      id: j.id,
      count: history.length,
      avgScore: avg,
    })),
  };
}

function buildOpeningQuestion(judge: Judge, mode: TrainingMode): ChatMessage {
  const openings: Record<string, string> = {
    academic:
      "在你的研究背景中提到『融合 RAG 与多智能体技术』，能否系统阐述一下这两者各自解决了什么核心问题，以及它们是如何协同工作的？",
    applied:
      "如果让这个系统真正走进高校，你觉得第一版 MVP 需要覆盖哪些核心场景，哪些是可以延后迭代的？",
    rigorous:
      "你的实验部分提到『问答相关性提升 23%』，请问这个指标的基线模型是什么？评估方法是人工还是自动化？样本量多大？",
    skeptical:
      "你声称这是『首次提出』闭环训练范式，但现有不少工作已涉及 AI 答辩，你如何证明你的工作不是已有方法的简单组合？",
  };
  return {
    id: uid("msg"),
    role: "judge",
    judgeId: judge.id,
    content: openings[judge.id] ?? "请开始你的阐述。",
    refs: [
      { source: "毕业设计说明书", page: 7, score: 0.91, snippet: "系统分为前端交互层、多智能体调度层、RAG 检索层、评估反馈层..." },
      { source: "毕业设计说明书", page: 3, score: 0.83, snippet: "本研究针对高校学生答辩练习机会少、缺乏针对性质询的痛点..." },
    ],
    time: Date.now(),
  };
}

function buildProbe(judge: Judge, gapType: GapType): ChatMessage {
  const probes: Record<GapType, string> = {
    contradiction: "这和你刚才提到的『完全本地部署』似乎有些矛盾，请解释。",
    vagueness: "这里提到的『显著提升』具体是多少？能否给出量化数据和对比基线？",
    missing: "你提到了模块设计，但似乎没有说明它的训练数据来源与标注标准，能补充一下吗？",
    "off-topic": "我们刚才在讨论实验设计，你是否可以更聚焦地回答这一部分？",
  };
  return {
    id: uid("msg"),
    role: "judge",
    judgeId: judge.id,
    content: probes[gapType],
    time: Date.now(),
  };
}

function pickGap(content: string): GapType | null {
  if (/矛盾|不是|不一致|两者/.test(content) && Math.random() < 0.5) return "contradiction";
  if (/大概|差不多|显著|一些|可能|应该/.test(content)) return "vagueness";
  if (/不清楚|没提到|没考虑|不知道/.test(content)) return "missing";
  return null;
}

const gapWeights: Array<{ type: GapType; text: string }> = [
  { type: "vagueness", text: "回答中出现『显著提升』等模糊表述，建议补充量化数据。" },
  { type: "missing", text: "未覆盖『实验数据』相关知识点，建议补充消融实验说明。" },
  { type: "contradiction", text: "与前述『本地部署』表述存在潜在矛盾，请确认部署方案。" },
  { type: "vagueness", text: "『工程可行性』部分缺少成本估算，建议补充 Token 成本与延迟数据。" },
];

const defaultJudges = seedJudges;

export const useAppStore = create<AppState>((set, get) => ({
  judges: defaultJudges,
  materials: initialMaterials,
  history: historyItems,
  currentSession: null,
  report: {
    id: "rep_latest",
    trainingId: "h1",
    overallScore: 84,
    radar: defaultRadar,
    previousRadar,
    suggestions: defaultSuggestions,
    highlights: [
      "对系统整体架构的阐述条理清晰",
      "能够准确引用材料中的数据支撑论点",
      "在被追问时保持了良好的临场应变",
    ],
    createdAt: Date.now() - 86400000 * 2,
  },
  stats: buildStats(initialMaterials, historyItems),
  lastGap: null,
  user: null,
  token: localStorage.getItem("yumanus_token") || null,

  updateJudge: (id, patch) =>
    set((s) => ({
      judges: s.judges.map((j) => (j.id === id ? { ...j, ...patch, style: { ...j.style, ...(patch.style ?? {}) } } : j)),
    })),

  addMaterial: (title, type) => {
    const m: Material = {
      id: uid("mat"),
      title,
      type,
      status: "pending",
      progress: 0,
      pageCount: 0,
      uploadedAt: Date.now(),
      chunks: [],
    };
    set((s) => ({ materials: [m, ...s.materials] }));
    // simulate pipeline
    setTimeout(() => {
      set((s) => ({
        materials: s.materials.map<Material>((x) => (x.id === m.id ? { ...x, status: "parsing", progress: 30 } : x)),
      }));
    }, 800);
    setTimeout(() => {
      set((s) => ({
        materials: s.materials.map<Material>((x) =>
          x.id === m.id
            ? { ...x, status: "parsing", progress: 70, pageCount: 12 }
            : x,
        ),
      }));
    }, 2200);
    setTimeout(() => {
      set((s) => ({
        materials: s.materials.map<Material>((x) =>
          x.id === m.id
            ? {
                ...x,
                status: "indexing",
                progress: 90,
                chunks: [
                  { id: uid("c"), docId: m.id, page: 1, section: "引言", type: "text", content: title },
                ],
              }
            : x,
        ),
      }));
    }, 3600);
    setTimeout(() => {
      set((s) => {
        const updated: Material[] = s.materials.map((x) =>
          x.id === m.id ? { ...x, status: "ready", progress: 100 } : x,
        );
        return { materials: updated, stats: buildStats(updated, s.history) };
      });
    }, 4800);
    return m;
  },

  updateMaterial: (id, patch) =>
    set((s) => ({
      materials: s.materials.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    })),

  setMaterials: (materials) =>
    set((s) => ({ materials, stats: buildStats(materials, s.history) })),

  removeMaterial: (id) =>
    set((s) => {
      const next = s.materials.filter((m) => m.id !== id);
      return { materials: next, stats: buildStats(next, s.history) };
    }),

  startTraining: (mode, judgeIds, materialId) => {
    const id = uid("sess");
    const judgeList = get().judges.filter((j) => judgeIds.includes(j.id));
    const firstJudge = judgeList[0] ?? defaultJudges[0];
    const session: TrainingSession = {
      id,
      title: `模拟答辩 · ${mode === "single" ? "单评委" : mode === "rotating" ? "多评委" : "连环追问"}训练`,
      mode,
      judgeIds: judgeList.map((j) => j.id),
      materialId,
      status: "running",
      startedAt: Date.now(),
      messages: [buildOpeningQuestion(firstJudge, mode)],
      gaps: [],
      currentJudgeId: firstJudge.id,
      stepIndex: 0,
    };
    set({ currentSession: session });
  },

  sendAnswer: async (content) => {
    const state = get();
    const sess = state.currentSession;
    if (!sess) return;
    const msg: ChatMessage = {
      id: uid("msg"),
      role: "student",
      content,
      time: Date.now(),
    };
    const judgeList = state.judges.filter((j) => sess.judgeIds.includes(j.id));
    const currentJudge =
      judgeList.find((j) => j.id === sess.currentJudgeId) ?? judgeList[0] ?? defaultJudges[0];

    let newGap: Gap | null = null;
    let probeMsg: ChatMessage | null = null;
    let followUpMsg: ChatMessage | null = null;

    const detected = pickGap(content);
    if (detected) {
      newGap = {
        id: uid("gap"),
        type: detected,
        text: gapWeights.find((g) => g.type === detected)?.text ?? "检测到潜在漏洞",
        turnIndex: sess.messages.length,
        resolved: false,
        time: Date.now(),
      };
      probeMsg = buildProbe(currentJudge, detected);
    }

    set((s) => {
      const cur = s.currentSession!;
      const messages = [...cur.messages, msg];
      const gaps = newGap ? [...cur.gaps, newGap] : cur.gaps;
      if (probeMsg) messages.push(probeMsg);
      return {
        currentSession: { ...cur, messages, gaps },
        lastGap: newGap ? { type: newGap.type, text: newGap.text, judgeId: currentJudge.id } : null,
      };
    });

    try {
      const token = state.token ?? localStorage.getItem("yumanus_token");
      const res = await fetch(`/api/training/${sess.id}/answer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (data.ok && data.data?.nextQuestion) {
        followUpMsg = {
          id: uid("msg"),
          role: "judge",
          judgeId: currentJudge.id,
          content: data.data.nextQuestion,
          refs: [
            { source: "毕业设计说明书", page: Math.floor(Math.random() * 20) + 1, score: 0.7 + Math.random() * 0.3, snippet: "相关技术实现细节..." },
          ],
          time: Date.now(),
        };
        set((s) => {
          const cur = s.currentSession!;
          return {
            currentSession: { ...cur, messages: [...cur.messages, followUpMsg!] },
          };
        });
      }
    } catch (err) {
      console.error("[API] sendAnswer error:", err);
    }
  },

  nextStep: () => {
    const state = get();
    const sess = state.currentSession;
    if (!sess) return;
    const judgeList = state.judges.filter((j) => sess.judgeIds.includes(j.id));
    const idx = judgeList.findIndex((j) => j.id === sess.currentJudgeId);
    const nextJudge = judgeList[(idx + 1) % judgeList.length];
    const pool = [
      "能否结合你的毕业设计说明书中的数据指标，说明这个方案的核心优势？",
      "你提到了使用 FAISS 向量库，为何选择它而不是 Chroma 或 Milvus？",
      "在实际部署中，如果并发量上来，你认为系统的瓶颈会在哪里？",
      "有没有考虑过不同模型（比如 Qwen 3 与 GPT-4）在这个场景下的效果差异？",
    ];
    const msg: ChatMessage = {
      id: uid("msg"),
      role: "judge",
      judgeId: nextJudge.id,
      content: pool[Math.floor(Math.random() * pool.length)],
      refs: [
        { source: "毕业设计说明书", page: 12, score: 0.88, snippet: "采用滑动窗口分块 + Sentence-BERT 向量化..." },
      ],
      time: Date.now(),
    };
    set((s) => ({
      currentSession: {
        ...s.currentSession!,
        messages: [...s.currentSession!.messages, msg],
        currentJudgeId: nextJudge.id,
        stepIndex: s.currentSession!.stepIndex + 1,
      },
    }));
  },

  finishTraining: () => {
    const state = get();
    const sess = state.currentSession;
    if (!sess) return;
    const total = sess.messages.length;
    const radar: RadarScores = {
      项目理解: 78 + Math.round(Math.random() * 12),
      逻辑表达: 70 + Math.round(Math.random() * 12),
      实验严谨度: 60 + Math.round(Math.random() * 18),
      创新思维: 74 + Math.round(Math.random() * 15),
      临场应变: 66 + Math.round(Math.random() * 20),
      表达流畅度: 80 + Math.round(Math.random() * 10),
    };
    const overall = Math.round(
      Object.values(radar).reduce((s, v) => s + v, 0) / Object.keys(radar).length,
    );
    const report: Report = {
      id: uid("rep"),
      trainingId: sess.id,
      overallScore: overall,
      radar,
      previousRadar: get().report?.radar,
      suggestions: defaultSuggestions,
      highlights: [
        "回答中多次准确引用材料原文支撑论点",
        "面对质疑型评委的追问保持了逻辑清晰",
        "实验设计部分的数据引用较为严谨",
      ],
      createdAt: Date.now(),
    };
    const newHistory: HistoryItem = {
      id: sess.id,
      title: sess.title,
      mode: sess.mode,
      score: overall,
      durationMin: Math.max(1, Math.round((Date.now() - (sess.startedAt ?? Date.now())) / 60000)),
      turns: Math.floor(total / 2),
      date: new Date().toISOString().slice(0, 10),
      radar,
    };
    set((s) => ({
      currentSession: null,
      report,
      history: [newHistory, ...s.history].slice(0, 20),
      stats: buildStats(s.materials, [newHistory, ...s.history]),
    }));
  },

  loadReport: () => {
    // no-op: report already maintained
  },

  acknowledgeGap: () => set({ lastGap: null }),

  login: async (email, password) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "登录失败");
    localStorage.setItem("yumanus_token", data.data.token);
    set({ user: { ...data.data }, token: data.data.token });
  },

  register: async (name, email, password, major, school, grade) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, major, school, grade }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "注册失败");
    localStorage.setItem("yumanus_token", data.data.token);
    set({ user: { ...data.data }, token: data.data.token });
  },

  logout: () => {
    localStorage.removeItem("yumanus_token");
    set({ user: null, token: null });
  },
}));
