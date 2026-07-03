# 智能答辩实训平台 · 技术架构

## 1. 架构设计

```mermaid
flowchart TB
    subgraph 前端展示层
        A1["React 18 + TypeScript"]
        A2["Tailwind CSS 设计系统"]
        A3["Zustand 状态管理"]
        A4["React Router 路由"]
        A5["SVG 可视化组件"]
    end

    subgraph 后端业务层
        B1["Express.js REST API"]
        B2["SSE 流式对话接口"]
        B3["多智能体调度器"]
        B4["RAG 检索服务"]
        B5["评估引擎"]
    end

    subgraph 核心能力层
        C1["多模态解析<br/>PyMuPDF / LayoutLMv3"]
        C2["向量化引擎<br/>Sentence-BERT"]
        C3["向量数据库<br/>FAISS"]
        C4["LLM 推理层<br/>RAG 约束生成"]
        C5["逻辑漏洞检测<br/>BERT-NLI"]
        C6["语音交互<br/>Whisper / TTS"]
        C7["长短期记忆池"]
    end

    subgraph 数据存储层
        D1["MySQL 业务库<br/>用户/训练/材料"]
        D2["FAISS 向量库<br/>分块向量+溯源"]
        D3["明细日志库<br/>对话/漏洞/评估"]
    end

    A1 --> B1
    A1 --> B2
    B1 --> B3
    B2 --> B3
    B3 --> B4
    B3 --> B5
    B4 --> C1
    B4 --> C2
    B4 --> C3
    B4 --> C4
    B3 --> C5
    B3 --> C6
    B3 --> C7
    C1 --> D1
    C2 --> D2
    C3 --> D2
    B5 --> D3
    B3 --> D3
```

## 2. 技术说明

### 2.1 前端技术栈
- **React 18**：Hooks + 函数组件
- **TypeScript**：全链路类型安全
- **Vite**：极速开发服务器 + HMR
- **Tailwind CSS 3**：原子化样式 + 设计 Token
- **Zustand**：轻量状态管理（全局 store）
- **React Router v6**：SPA 路由
- **lucide-react**：统一图标库
- **自研 SVG 组件**：雷达图、热力图、折线图

### 2.2 后端技术栈（Demo 版）
- **Node.js + Express 4**：REST API + SSE 流式接口
- **内存数据存储**：Mock 业务数据、模拟 SSE 推进
- **cors**：跨域支持
- **uuid**：唯一 ID 生成
- **tsx**：TypeScript 运行时编译
- **concurrently**：前后端并行启动

### 2.3 生产后端（后续）
- **Python + FastAPI**：高性能异步 API
- **PyMuPDF / python-docx**：文档解析
- **LayoutLMv3 / PaddleOCR**：多模态理解
- **Sentence-BERT**：向量化
- **FAISS**：本地向量检索
- **BERT-NLI**：逻辑推理
- **Whisper + TTS**：语音交互
- **MySQL + Redis + FAISS**：三层存储

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 首页 Dashboard（数据总览、雷达图、快速开始） |
| `/knowledge` | 答辩材料知识库（上传、解析、检索测试） |
| `/training` | 模拟答辩训练场（多智能体协同对话 + 漏洞检测） |
| `/training/:id` | 历史训练回放 |
| `/report/:id` | 单次训练评估报告（雷达图 + 改进建议） |
| `/history` | 历史训练档案（成长曲线） |
| `/config` | AI 评委风格配置 |

## 4. API 定义

### 4.1 知识库
```typescript
POST   /api/knowledge/upload       // 上传材料，触发解析
GET    /api/knowledge/list         // 获取材料列表
GET    /api/knowledge/:id         // 获取材料详情 + 章节树
DELETE /api/knowledge/:id         // 删除材料
POST   /api/knowledge/search      // 语义检索测试

interface KnowledgeChunk {
  id: string;
  docId: string;
  page: number;
  section: string;
  content: string;
  vector?: number[];
}
```

### 4.2 训练任务
```typescript
POST   /api/training/start        // 发起训练
GET    /api/training/:id/stream   // SSE 流式对话事件
GET    /api/training/:id          // 训练详情
POST   /api/training/:id/answer   // 学生作答（文本/语音转写）
POST   /api/training/:id/end      // 结束训练并生成报告

interface TrainingEvent {
  type: "question" | "answer" | "probe" | "gap" | "judge-switch" | "end";
  judgeId?: JudgeId;
  content: string;
  refs?: Array<{ source: string; page: number; score: number }>;
  gaps?: Array<{ type: "contradiction" | "vagueness" | "missing"; text: string }>;
}
```

### 4.3 评估报告
```typescript
GET  /api/report/:id              // 获取评估报告
GET  /api/report/:id/radar        // 六维雷达数据
GET  /api/report/:id/suggestions  // 改进建议列表
GET  /api/history/summary         // 历史训练汇总 + 成长曲线
```

### 4.4 评委配置
```typescript
GET    /api/judges                // 四类评委默认配置
PUT    /api/judges/:id            // 更新评委参数
POST   /api/judges/test-question  // 单评委问题预览
```

## 5. 服务器架构（Demo 版）

```mermaid
flowchart LR
    Client["Browser"] -->|REST / SSE| API["Express Server<br/>port 5174"]
    API -->|路由分发| Router["api/routes/*.ts"]
    Router -->|CRUD + 查询| Store["api/store.ts<br/>内存数据存储"]
    Router -->|模拟流式| SSE["SSE 事件发射器"]
    Router -->|模拟检索| RAG["RAG Mock 服务"]
    Store -->|持久化占位| Memory["进程内 Map"]
```

### 5.1 文件结构
```
d:\workspace\MARDTEP\
├── src/
│   ├── components/       # 通用组件（StatsCard/RadarChart/JudgePanel 等）
│   ├── pages/            # 页面（Dashboard/Knowledge/Training/Report 等）
│   ├── store/            # Zustand 全局状态
│   ├── lib/              # API 封装、工具函数
│   └── App.tsx
├── api/                  # 后端 Demo
│   ├── server.ts         # Express 入口
│   ├── store.ts          # 内存数据层
│   └── routes/           # knowledge.ts / training.ts / report.ts / judges.ts
├── shared/               # 前后端共享类型
└── package.json
```

## 6. 数据模型

### 6.1 ER 图
```mermaid
erDiagram
    STUDENT ||--o{ TRAINING : "发起"
    STUDENT ||--o{ MATERIAL : "上传"
    MATERIAL ||--o{ CHUNK : "包含"
    TRAINING ||--o{ DIALOG_TURN : "包含"
    TRAINING ||--|| REPORT : "生成"
    REPORT ||--o{ DIM_SCORE : "包含"
    REPORT ||--o{ SUGGESTION : "包含"
    JUDGE ||--o{ CONFIG : "拥有"

    STUDENT {
      string id PK
      string name
      string email
      int level
    }
    MATERIAL {
      string id PK
      string owner_id FK
      string title
      string type
      string status
      datetime uploaded_at
    }
    CHUNK {
      string id PK
      string material_id FK
      int page
      string section
      string content
      vector embedding
    }
    TRAINING {
      string id PK
      string owner_id FK
      string material_id FK
      string mode
      string status
      datetime started_at
      datetime ended_at
    }
    DIALOG_TURN {
      string id PK
      string training_id FK
      string role
      string judge_id
      string content
      string gaps_json
      int turn_index
    }
    REPORT {
      string id PK
      string training_id FK
      float score_overall
      json radar_scores
      json suggestions
    }
    JUDGE {
      string id PK
      string name
      string role_type
      json style_config
    }
```

### 6.2 关键类型定义
```typescript
type JudgeId = "academic" | "applied" | "rigorous" | "skeptical";

interface Judge {
  id: JudgeId;
  name: string;
  role: string;
  avatar: string;
  color: string;
  style: {
   追问力度: number;   // 0-100
    专业侧重: string;   // 理论/工程/数据/矛盾
    语气风格: string;   // 温和/犀利/严谨
  };
}

interface Material {
  id: string;
  title: string;
  type: "pdf" | "docx" | "pptx" | "image";
  status: "pending" | "parsing" | "indexing" | "ready";
  chunks: Chunk[];
  uploadedAt: number;
}

interface RadarScores {
  项目理解: number;
  逻辑表达: number;
  实验严谨度: number;
  创新思维: number;
  临场应变: number;
  表达流畅度: number;
}

type TrainingMode = "single" | "rotating" | "probing";
```
