export type JudgeId = "academic" | "applied" | "rigorous" | "skeptical";

export interface Judge {
  id: JudgeId;
  name: string;
  role: string;
  avatar: string;
  color: string;
  accent: string;
  bio: string;
  tags: string[];
  active: boolean;
  style: {
    追问力度: number;
    专业侧重: string;
    语气风格: string;
  };
}

export type MaterialStatus = "pending" | "parsing" | "indexing" | "ready";
export type MaterialType = "pdf" | "docx" | "pptx" | "image";

export interface Chunk {
  id: string;
  docId: string;
  page: number;
  section: string;
  type: "text" | "table" | "figure" | "formula";
  content: string;
  score?: number;
}

export interface Material {
  id: string;
  title: string;
  type: MaterialType;
  status: MaterialStatus;
  progress: number;
  pageCount: number;
  uploadedAt: number;
  chunks: Chunk[];
}

export type TrainingMode = "single" | "rotating" | "probing";

export interface TrainingSession {
  id: string;
  title: string;
  mode: TrainingMode;
  judgeIds: JudgeId[];
  materialId?: string;
  status: "idle" | "running" | "finished";
  startedAt?: number;
  endedAt?: number;
  messages: ChatMessage[];
  gaps: Gap[];
  currentJudgeId?: JudgeId;
  stepIndex: number;
}

export type ChatRole = "student" | "judge" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  judgeId?: JudgeId;
  content: string;
  audioDuration?: number;
  refs?: Array<{
    source: string;
    page: number;
    score: number;
    snippet: string;
  }>;
  time: number;
}

export type GapType = "contradiction" | "vagueness" | "missing" | "off-topic";

export interface Gap {
  id: string;
  type: GapType;
  text: string;
  turnIndex: number;
  resolved: boolean;
  time: number;
}

export interface RadarScores {
  项目理解: number;
  逻辑表达: number;
  实验严谨度: number;
  创新思维: number;
  临场应变: number;
  表达流畅度: number;
}

export interface Suggestion {
  id: string;
  title: string;
  description: string;
  refs?: Array<{ source: string; page: number }>;
  severity: "low" | "medium" | "high";
  dimension: keyof RadarScores;
}

export interface Report {
  id: string;
  trainingId: string;
  overallScore: number;
  radar: RadarScores;
  previousRadar?: RadarScores;
  suggestions: Suggestion[];
  highlights: string[];
  createdAt: number;
}

export interface HistoryItem {
  id: string;
  title: string;
  mode: TrainingMode;
  score: number;
  durationMin: number;
  turns: number;
  date: string;
  radar: RadarScores;
}

export interface Stats {
  totalSessions: number;
  avgScore: number;
  materialsCount: number;
  hoursTrained: number;
  weakDims: Array<{ key: keyof RadarScores; score: number }>;
  judgeActivity: Array<{ id: JudgeId; count: number; avgScore: number }>;
}

export interface GapAlertPayload {
  type: GapType;
  text: string;
  judgeId: JudgeId;
}
