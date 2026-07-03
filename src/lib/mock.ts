import type { Judge, Material, RadarScores, Suggestion, HistoryItem } from "../../shared/types";

export const judges: Judge[] = [
  {
    id: "academic",
    name: "苏教授",
    role: "学术型评委",
    avatar: "苏",
    color: "#2563eb",
    accent: "#dae7ff",
    bio: "关注理论依据、文献综述与方法创新，擅长揭示方法论层面的盲区。",
    tags: ["理论", "文献", "创新"],
    active: true,
    style: { 追问力度: 72, 专业侧重: "理论依据与创新点", 语气风格: "严谨审慎" },
  },
  {
    id: "applied",
    name: "陈工程师",
    role: "应用型评委",
    avatar: "陈",
    color: "#0891b2",
    accent: "#cffafe",
    bio: "聚焦工程落地与业务价值，擅长从工程可行性角度提出实战追问。",
    tags: ["落地", "工程", "MVP"],
    active: true,
    style: { 追问力度: 65, 专业侧重: "落地场景与工程路径", 语气风格: "务实直接" },
  },
  {
    id: "rigorous",
    name: "林研究员",
    role: "严谨型评委",
    avatar: "林",
    color: "#7c3aed",
    accent: "#ede9fe",
    bio: "深挖实验设计与数据指标，对统计显著性、消融实验有极高要求。",
    tags: ["实验", "数据", "指标"],
    active: true,
    style: { 追问力度: 80, 专业侧重: "实验设计与统计严谨", 语气风格: "细致精准" },
  },
  {
    id: "skeptical",
    name: "张质疑",
    role: "质疑型评委",
    avatar: "张",
    color: "#e11d48",
    accent: "#ffe4e6",
    bio: "针对回答矛盾、模糊表述与信息缺失进行高压追问，模拟真实答辩最严苛的场景。",
    tags: ["矛盾", "模糊", "缺失"],
    active: true,
    style: { 追问力度: 92, 专业侧重: "逻辑漏洞与矛盾点", 语气风格: "犀利尖锐" },
  },
];

export const initialMaterials: Material[] = [
  {
    id: "mat_1",
    title: "《基于 RAG 的智能答辩实训平台 · 毕业设计说明书》",
    type: "pdf",
    status: "ready",
    progress: 100,
    pageCount: 48,
    uploadedAt: Date.now() - 86400000 * 6,
    chunks: [
      { id: "c1", docId: "mat_1", page: 3, section: "研究背景与意义", type: "text", content: "本研究针对高校学生答辩练习机会少、缺乏针对性质询的痛点，融合 RAG 与多智能体技术搭建智能答辩平台。" },
      { id: "c2", docId: "mat_1", page: 7, section: "系统总体架构", type: "text", content: "系统分为前端交互层、多智能体调度层、RAG 检索层、评估反馈层四大模块，通过 SSE 实现实时对话流。" },
      { id: "c3", docId: "mat_1", page: 12, section: "核心算法", type: "text", content: "采用滑动窗口分块 + Sentence-BERT 向量化 + FAISS 本地索引，结合 BERT-NLI 识别回答中的逻辑矛盾与信息缺失。" },
      { id: "c4", docId: "mat_1", page: 18, section: "实验设计", type: "table", content: "对比基线在 3 项指标上的提升：问答相关性 +23%，追问链完整度 +41%，学生平均得分 +18%。" },
      { id: "c5", docId: "mat_1", page: 25, section: "创新点", type: "text", content: "首次提出『提问—作答—漏洞检测—递进追问—记忆更新』的闭环答辩训练范式。" },
      { id: "c6", docId: "mat_1", page: 31, section: "应用场景", type: "figure", content: "已在 3 所高校试用，累计服务 1200+ 学生，训练时长超过 4000 小时。" },
    ],
  },
];

export const defaultRadar: RadarScores = {
  项目理解: 82,
  逻辑表达: 74,
  实验严谨度: 68,
  创新思维: 79,
  临场应变: 71,
  表达流畅度: 85,
};

export const previousRadar: RadarScores = {
  项目理解: 72,
  逻辑表达: 66,
  实验严谨度: 55,
  创新思维: 70,
  临场应变: 58,
  表达流畅度: 78,
};

export const defaultSuggestions: Suggestion[] = [
  {
    id: "s1",
    title: "补充消融实验说明",
    description: "在『实验设计』章节补充去除 BERT-NLI 模块后的性能变化，以佐证漏洞检测模块的必要性。",
    refs: [{ source: "毕业设计说明书", page: 18 }],
    severity: "high",
    dimension: "实验严谨度",
  },
  {
    id: "s2",
    title: "清晰界定与现有研究的边界",
    description: "对比现有 AI 答辩系统（如 X、Y）的差异点，突出本项目在『闭环追问』上的独特性。",
    refs: [{ source: "毕业设计说明书", page: 3 }],
    severity: "medium",
    dimension: "创新思维",
  },
  {
    id: "s3",
    title: "量化工程落地成本",
    description: "补充单用户训练的平均 Token 成本、响应延迟，为实际部署提供工程依据。",
    refs: [{ source: "毕业设计说明书", page: 31 }],
    severity: "medium",
    dimension: "逻辑表达",
  },
  {
    id: "s4",
    title: "强化核心贡献的表达流畅度",
    description: "建议在『创新点』一节使用图示或流程图辅助说明闭环机制，提升表达张力。",
    refs: [{ source: "毕业设计说明书", page: 25 }],
    severity: "low",
    dimension: "表达流畅度",
  },
];

export const historyItems: HistoryItem[] = [
  { id: "h1", title: "毕业设计 · 第 5 次模拟答辩", mode: "rotating", score: 84, durationMin: 22, turns: 28, date: "2026-06-28", radar: defaultRadar },
  { id: "h2", title: "毕业设计 · 连环追问专项", mode: "probing", score: 76, durationMin: 15, turns: 19, date: "2026-06-25", radar: { ...defaultRadar, 临场应变: 80, 实验严谨度: 62 } },
  { id: "h3", title: "毕业设计 · 学术型单评委", mode: "single", score: 79, durationMin: 18, turns: 16, date: "2026-06-22", radar: { ...defaultRadar, 项目理解: 88 } },
  { id: "h4", title: "毕业设计 · 第 2 次模拟答辩", mode: "rotating", score: 72, durationMin: 20, turns: 22, date: "2026-06-18", radar: previousRadar },
  { id: "h5", title: "毕业设计 · 首次训练", mode: "single", score: 65, durationMin: 12, turns: 10, date: "2026-06-14", radar: { ...previousRadar, 实验严谨度: 45 } },
];
