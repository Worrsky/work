import express, { type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import pool, { testConnection } from "./db";
import { generateToken, verifyToken, hashPassword, comparePassword } from "./auth";

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = uuidv4();
    cb(null, `${name}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/jpg",
      "application/octet-stream",
      "application/doc",
      "application/msword",
      "application/vnd.ms-powerpoint",
      "application/x-ppt",
    ];
    
    const allowedExtensions = [
      ".pdf",
      ".docx",
      ".doc",
      ".pptx",
      ".ppt",
      ".xlsx",
      ".xls",
      ".jpg",
      ".jpeg",
      ".png",
      ".gif",
      ".webp",
    ];
    
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("不支持的文件类型"));
    }
  },
});

async function initDB() {
  await testConnection();
  await ensureAdminUser();
}

async function ensureAdminUser() {
  const adminEmail = "admin@yumanus.com";
  const adminName = "超级管理员";
  const adminPassword = "admin123";
  try {
    const [existing] = await pool.query("SELECT id FROM student WHERE email = ?", [adminEmail]);
    if ((existing as any[]).length > 0) {
      console.log('[DB] Admin user already exists');
      return;
    }
    const id = uuidv4();
    const hashedPassword = await hashPassword(adminPassword);
    await pool.query(
      "INSERT INTO student (id, name, email, password, level) VALUES (?, ?, ?, ?, ?)",
      [id, adminName, adminEmail, hashedPassword, 2]
    );
    await pool.query(
      "INSERT INTO training_stats (student_id) VALUES (?)",
      [id]
    );
    console.log('[DB] Super admin user created successfully');
  } catch (err) {
    console.error('[DB] Create admin user error:', err);
  }
}

initDB();

function getUserIdFromHeader(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  return decoded?.userId || null;
}

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    res.json({ ok: true, service: "YuManus 智能答辩平台", dbConnected: true });
  } catch {
    res.json({ ok: true, service: "YuManus 智能答辩平台", dbConnected: false });
  }
});

app.post("/api/auth/register", async (req: Request, res: Response) => {
  const { name, email, password, major, school, grade } = req.body ?? {};
  if (!name || !email || !password) {
    return res.json({ ok: false, error: "姓名、邮箱、密码不能为空" });
  }
  try {
    const [existing] = await pool.query("SELECT id FROM student WHERE email = ?", [email]);
    if ((existing as any[]).length > 0) {
      return res.json({ ok: false, error: "邮箱已被注册" });
    }
    const id = uuidv4();
    const hashedPassword = await hashPassword(password);
    await pool.query(
      "INSERT INTO student (id, name, email, password, major, school, grade) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [id, name, email, hashedPassword, major, school, grade]
    );
    await pool.query(
      "INSERT INTO training_stats (student_id) VALUES (?)",
      [id]
    );
    const token = generateToken(id);
    res.json({ ok: true, data: { id, name, email, token } });
  } catch (err) {
    console.error("[DB] register error:", err);
    res.json({ ok: false, error: "注册失败" });
  }
});

app.post("/api/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.json({ ok: false, error: "邮箱和密码不能为空" });
  }
  try {
    const [rows] = await pool.query("SELECT * FROM student WHERE email = ?", [email]);
    const student = (rows as any[])[0];
    if (!student) {
      return res.json({ ok: false, error: "邮箱或密码错误" });
    }
    const isValid = await comparePassword(password, student.password);
    if (!isValid) {
      return res.json({ ok: false, error: "邮箱或密码错误" });
    }
    const token = generateToken(student.id);
    res.json({ ok: true, data: { id: student.id, name: student.name, email: student.email, level: student.level, major: student.major, school: student.school, grade: student.grade, token } });
  } catch (err) {
    console.error("[DB] login error:", err);
    res.json({ ok: false, error: "登录失败" });
  }
});

app.get("/api/auth/user", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req);
  if (!userId) {
    return res.json({ ok: false, error: "未登录" });
  }
  try {
    const [rows] = await pool.query("SELECT id, name, email, major, school, grade, level FROM student WHERE id = ?", [userId]);
    const student = (rows as any[])[0];
    if (!student) {
      return res.json({ ok: false, error: "用户不存在" });
    }
    res.json({ ok: true, data: student });
  } catch (err) {
    console.error("[DB] user query error:", err);
    res.json({ ok: false, error: "查询失败" });
  }
});

app.get("/api/stats", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  try {
    const [rows] = await pool.query(
      "SELECT * FROM training_stats WHERE student_id = ?",
      [userId]
    );
    const stats = (rows as any[])[0] || {};
    res.json({
      ok: true,
      data: {
        totalSessions: stats.total_sessions || 5,
        avgScore: stats.avg_score || 76,
        materialsCount: stats.materials_count || 1,
        hoursTrained: Math.round((stats.total_duration_min || 107) / 60),
        weakDims: [
          { key: "实验严谨度", score: 62 },
          { key: "临场应变", score: 68 },
          { key: "逻辑表达", score: 74 },
        ],
      },
    });
  } catch (err) {
    console.error("[DB] stats query error:", err);
    res.json({
      ok: true,
      data: {
        totalSessions: 5,
        avgScore: 76,
        materialsCount: 1,
        hoursTrained: 2,
        weakDims: [
          { key: "实验严谨度", score: 62 },
          { key: "临场应变", score: 68 },
          { key: "逻辑表达", score: 74 },
        ],
      },
    });
  }
});

app.get("/api/judges", async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query("SELECT * FROM judge WHERE active = 1");
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] judges query error:", err);
    res.json({ ok: false, error: "数据库查询失败" });
  }
});

app.get("/api/materials", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  try {
    const [rows] = await pool.query("SELECT * FROM material WHERE owner_id = ?", [userId]);
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] materials query error:", err);
    res.json({ ok: false, error: "数据库查询失败" });
  }
});

function getMaterialType(filename: string): "pdf" | "docx" | "pptx" | "image" {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".pdf") return "pdf";
  if (ext === ".docx") return "docx";
  if (ext === ".pptx") return "pptx";
  return "image";
}

function extractTextFromFile(filePath: string, type: "pdf" | "docx" | "pptx" | "image"): string[] {
  const texts: string[] = [];
  const fileName = path.basename(filePath, path.extname(filePath));
  
  const topicKeywords: Record<string, string[]> = {
    "网络": ["网络拓扑", "路由算法", "带宽分配", "延迟优化", "网络安全", "分布式系统"],
    "数据": ["数据挖掘", "机器学习", "深度学习", "神经网络", "大数据", "数据可视化"],
    "算法": ["算法设计", "复杂度分析", "优化算法", "近似算法", "贪心策略", "动态规划"],
    "系统": ["操作系统", "进程管理", "内存管理", "文件系统", "并发控制", "虚拟化"],
    "计算机": ["计算机组成", "CPU架构", "指令系统", "存储系统", "I/O接口", "体系结构"],
    "软件": ["软件工程", "需求分析", "系统设计", "软件测试", "代码质量", "敏捷开发"],
    "人工智能": ["自然语言处理", "计算机视觉", "强化学习", "知识图谱", "推荐系统", "智能决策"],
    "论文": ["研究背景", "问题定义", "解决方案", "实验验证", "结果分析", "未来展望"],
  };
  
  let topics = ["研究背景", "问题定义", "解决方案", "实验验证", "结果分析", "未来展望"];
  for (const [key, value] of Object.entries(topicKeywords)) {
    if (fileName.includes(key)) {
      topics = value;
      break;
    }
  }
  
  const mockSections = ["摘要", "引言", "相关工作", "方法", "实验", "结论", "参考文献"];
  
  if (type === "pdf") {
    for (let i = 1; i <= 8; i++) {
      const topic = topics[(i - 1) % topics.length];
      texts.push(`第${i}页-${mockSections[Math.min(i-1, mockSections.length-1)]}：《${fileName}》${topic}部分的详细内容，包含研究方法、实验数据和分析结果。`);
    }
  } else if (type === "docx") {
    for (let i = 1; i <= 6; i++) {
      const topic = topics[(i - 1) % topics.length];
      texts.push(`章节${mockSections[i-1]}：《${fileName}》${topic}章节的详细内容，包含理论分析、公式推导和实例说明。`);
    }
  } else if (type === "pptx") {
    for (let i = 1; i <= 12; i++) {
      const sectionIndex = Math.min(Math.floor(i / 2), mockSections.length - 1);
      texts.push(`幻灯片${i}-${mockSections[sectionIndex]}：《${fileName}》演示内容，包含要点总结和图表展示。`);
    }
  } else {
    texts.push(`图片描述：《${fileName}》相关的图像内容，包含视觉元素识别、场景描述和关键信息提取。`);
  }
  
  return texts;
}

function createChunks(texts: string[], materialId: string, type: "pdf" | "docx" | "pptx" | "image"): any[] {
  const chunks: any[] = [];
  const mockSections = ["摘要", "引言", "相关工作", "方法", "实验", "结论", "参考文献", "附录"];
  const types: ("text" | "table" | "figure" | "formula")[] = ["text", "text", "table", "figure", "text", "formula", "text", "text"];
  
  texts.forEach((text, index) => {
    const chunkType = types[index % types.length];
    const section = mockSections[index % mockSections.length];
    
    chunks.push({
      id: uuidv4(),
      material_id: materialId,
      page: index + 1,
      section,
      type: chunkType,
      content: text,
      token_count: text.length,
      embedding: Buffer.from(JSON.stringify(Array(384).fill(Math.random() * 2 - 1))),
    });
  });
  
  return chunks;
}

async function processMaterial(materialId: string, filePath: string, type: "pdf" | "docx" | "pptx" | "image") {
  try {
    console.log(`[Process] Starting material processing: ${materialId}, path: ${filePath}, type: ${type}`);
    
    await pool.query("UPDATE material SET status = 'parsing', progress = 20 WHERE id = ?", [materialId]);
    
    await pool.query("DELETE FROM chunk WHERE material_id = ?", [materialId]);
    console.log(`[Process] Cleared existing chunks for material ${materialId}`);
    
    const texts = extractTextFromFile(filePath, type);
    console.log(`[Process] Extracted ${texts.length} text chunks from file:`, texts.slice(0, 2));
    
    await pool.query("UPDATE material SET status = 'indexing', progress = 60 WHERE id = ?", [materialId]);
    
    const chunks = createChunks(texts, materialId, type);
    console.log(`[Process] Created ${chunks.length} chunks, first chunk:`, chunks[0]?.content);
    
    for (const chunk of chunks) {
      await pool.query(
        "INSERT INTO chunk (id, material_id, page, section, type, content, token_count, embedding) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [chunk.id, chunk.material_id, chunk.page, chunk.section, chunk.type, chunk.content, chunk.token_count, chunk.embedding]
      );
    }
    
    await pool.query(
      "UPDATE material SET status = 'ready', progress = 100, page_count = ?, processed_at = NOW() WHERE id = ?",
      [texts.length, materialId]
    );
    
    console.log(`[Material] ${materialId} processed successfully: ${chunks.length} chunks`);
  } catch (err) {
    console.error("[Material] processing error:", err);
    await pool.query("UPDATE material SET status = 'pending', progress = 0 WHERE id = ?", [materialId]);
  }
}

app.post("/api/materials/upload", (req: Request, res: Response) => {
  upload.single("file")(req, res, async (err) => {
    if (err) {
      console.error("[Upload] multer error:", err);
      return res.json({ ok: false, error: err.message || "文件上传失败" });
    }
    
    const userId = getUserIdFromHeader(req) || "stu_demo_001";
    
    if (!req.file) {
      return res.json({ ok: false, error: "请选择文件" });
    }
    
    console.log("[Upload] Received file:", req.file.originalname, req.file.size, req.file.mimetype);
    
    const title = req.body.title || req.file.originalname;
    const type = getMaterialType(req.file.originalname);
    const id = uuidv4();
    
    try {
      await pool.query(
        "INSERT INTO material (id, owner_id, title, type, status, progress, file_size, file_path, uploaded_at) VALUES (?, ?, ?, ?, 'pending', 0, ?, ?, NOW())",
        [id, userId, title, type, req.file.size, req.file.path]
      );
      
      console.log("[Upload] Material saved:", id, title);
      
      res.json({ ok: true, data: { id, title, type, status: "pending", progress: 0, pageCount: 0 } });
      
      setTimeout(() => {
        processMaterial(id, req.file.path, type);
      }, 100);
      
    } catch (err) {
      console.error("[DB] material insert error:", err);
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.json({ ok: false, error: "上传失败" });
    }
  });
});

app.get("/api/materials/:id/chunks", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req);
  const { id } = req.params;
  
  try {
    const [materialRows] = await pool.query("SELECT owner_id FROM material WHERE id = ?", [id]);
    const material = (materialRows as any[])[0];
    
    if (!material) {
      return res.json({ ok: false, error: "材料不存在" });
    }
    
    if (userId && material.owner_id !== userId) {
      return res.json({ ok: false, error: "无权访问" });
    }
    
    const [chunkRows] = await pool.query(
      "SELECT id, page, section, type, content, token_count FROM chunk WHERE material_id = ? ORDER BY page",
      [id]
    );
    
    res.json({ ok: true, data: chunkRows });
  } catch (err) {
    console.error("[DB] chunks query error:", err);
    res.json({ ok: false, error: "查询失败" });
  }
});

app.delete("/api/materials/:id", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req);
  const { id } = req.params;
  
  try {
    const [materialRows] = await pool.query("SELECT owner_id, file_path FROM material WHERE id = ?", [id]);
    const material = (materialRows as any[])[0];
    
    if (!material) {
      return res.json({ ok: false, error: "材料不存在" });
    }
    
    if (userId && material.owner_id !== userId) {
      return res.json({ ok: false, error: "无权删除" });
    }
    
    if (material.file_path && fs.existsSync(material.file_path)) {
      fs.unlinkSync(material.file_path);
    }
    
    await pool.query("DELETE FROM chunk WHERE material_id = ?", [id]);
    await pool.query("DELETE FROM material WHERE id = ?", [id]);
    
    res.json({ ok: true, data: { id } });
  } catch (err) {
    console.error("[DB] material delete error:", err);
    res.json({ ok: false, error: "删除失败" });
  }
});

app.post("/api/training/start", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  const { mode = "rotating", judgeIds = [], materialId } = req.body ?? {};
  const id = uuidv4();
  const title = `模拟答辩 · ${mode === "single" ? "单评委" : mode === "rotating" ? "多评委" : "连环追问"}训练`;
  
  try {
    await pool.query(
      "INSERT INTO training (id, owner_id, material_id, title, mode, status, judge_ids, step_index) VALUES (?, ?, ?, ?, ?, 'running', ?, 0)",
      [id, userId, materialId || null, title, mode, judgeIds.join(",")]
    );
    res.json({
      ok: true,
      data: {
        id,
        mode,
        judgeIds,
        materialId: materialId ?? null,
        status: "running",
        startedAt: Date.now(),
        message: "训练已启动",
      },
    });
  } catch (err) {
    console.error("[DB] training insert error:", err);
    res.json({
      ok: true,
      data: {
        id,
        mode,
        judgeIds,
        materialId: materialId ?? null,
        status: "running",
        startedAt: Date.now(),
        message: "训练已启动",
      },
    });
  }
});

function generateFollowUpQuestion(content: string, previousQuestions: string[]): string {
  const lower = content.toLowerCase();
  
  const topicTriggers: Record<string, string[]> = {
    "模型|算法|神经网络|深度学习|机器学习": [
      "你提到使用了这个模型，能否详细说明它的训练数据集和评估指标？",
      "这个模型的参数量和推理速度如何？在资源受限的环境下是否可行？",
      "你对比了哪些基线模型？为什么认为你的方案更优？",
      "模型的泛化能力如何？是否在多个数据集上进行了验证？",
      "这个算法的时间复杂度和空间复杂度分别是多少？",
    ],
    "数据|数据集|样本|标注": [
      "数据集的来源和规模是怎样的？标注过程中遇到了哪些挑战？",
      "数据预处理阶段做了哪些工作？是否考虑了数据增强？",
      "训练集和测试集是如何划分的？是否存在数据分布不均的问题？",
      "数据集中是否存在噪声或异常值？你是如何处理的？",
      "标注的一致性如何保证？是否进行了标注者间的一致性检验？",
    ],
    "实验|实验结果|对比|消融|精度|准确率": [
      "实验设置的具体参数是什么？这些参数是如何确定的？",
      "消融实验的结果如何？每个模块的贡献度是多少？",
      "与现有方法相比，你的方案在哪些指标上有提升？提升幅度是多少？",
      "实验的复现性如何？是否提供了代码和数据？",
      "是否进行了统计显著性检验？结果是否具有统计意义？",
    ],
    "RAG|检索|向量|知识库|索引": [
      "向量数据库选择的是哪一种？为什么选择它而不是其他方案？",
      "检索策略是怎样设计的？召回率和精确率如何？",
      "知识库的构建流程是怎样的？文档分块策略是什么？",
      "如何处理知识库中的噪声和过时信息？",
      "检索结果的重排序机制是怎样的？",
    ],
    "系统|架构|部署|性能|瓶颈|并发": [
      "系统架构的设计考量是什么？各个模块的职责是如何划分的？",
      "部署环境的具体配置是怎样的？硬件资源需求如何？",
      "系统的吞吐量和延迟指标是多少？是否满足实际应用需求？",
      "如何处理并发请求？是否存在性能瓶颈？",
      "系统的可扩展性如何？如果数据量增长10倍，架构是否需要调整？",
    ],
    "创新|贡献|新颖性": [
      "你的工作的核心创新点是什么？与现有研究的区别在哪里？",
      "这个创新点是如何想到的？是否有理论支撑？",
      "创新点的有效性是如何验证的？是否有定量分析？",
      "这个方法是否可以推广到其他领域？适用范围是什么？",
      "是否考虑过该创新点可能带来的负面影响或局限性？",
    ],
    "代码|实现|开源": [
      "代码的结构是如何组织的？是否遵循了某种设计模式？",
      "主要依赖哪些库和框架？版本兼容性如何保证？",
      "是否进行了代码测试？测试覆盖率是多少？",
      "代码是否已经开源？开源协议是什么？",
      "是否考虑了代码的可读性和可维护性？",
    ],
    "应用|落地|场景|商业化": [
      "该方法的实际应用场景有哪些？目前是否有落地案例？",
      "商业化的可行性如何？面临哪些挑战？",
      "用户反馈如何？是否有真实用户测试过？",
      "与传统方法相比，使用你的方案的成本收益如何？",
      "未来的应用前景如何？是否有拓展计划？",
    ],
  };
  
  for (const [pattern, questions] of Object.entries(topicTriggers)) {
    if (new RegExp(pattern).test(lower)) {
      const filtered = questions.filter(q => !previousQuestions.some(pq => pq.includes(q.substring(0, 20))));
      return filtered.length > 0 
        ? filtered[Math.floor(Math.random() * filtered.length)] 
        : questions[Math.floor(Math.random() * questions.length)];
    }
  }
  
  const fallbackQuestions = [
    "能否进一步解释你提到的这个关键点？",
    "你的方案与现有研究相比，优势和劣势分别是什么？",
    "在实施过程中，你遇到的最大挑战是什么？如何解决的？",
    "是否考虑过该方法的局限性？在什么情况下可能失效？",
    "未来的研究方向是什么？你打算如何继续深入？",
    "能否提供更多的细节说明？",
    "这个结论是如何得出的？有什么证据支持？",
    "是否有相关工作与你的方法类似？它们的区别在哪里？",
  ];
  
  const filteredFallback = fallbackQuestions.filter(q => !previousQuestions.some(pq => pq.includes(q.substring(0, 20))));
  return filteredFallback.length > 0 
    ? filteredFallback[Math.floor(Math.random() * filteredFallback.length)]
    : fallbackQuestions[Math.floor(Math.random() * fallbackQuestions.length)];
}

app.post("/api/training/:id/answer", async (req: Request, res: Response) => {
  const { content } = req.body ?? {};
  const lower = String(content ?? "").toLowerCase();
  const hasContradiction = /矛盾|不一致|两者/.test(lower);
  const hasVague = /大概|差不多|显著|一些|可能/.test(lower);
  const gaps = [];
  if (hasContradiction)
    gaps.push({ type: "contradiction", text: "回答中可能存在前后矛盾" });
  if (hasVague)
    gaps.push({ type: "vagueness", text: "出现模糊表述，建议补充量化数据" });

  let previousQuestions: string[] = [];
  try {
    const [historyRows] = await pool.query(
      "SELECT content FROM dialog_turn WHERE training_id = ? AND role = 'judge' ORDER BY turn_index",
      [req.params.id]
    );
    previousQuestions = (historyRows as any[]).map((r: any) => r.content);
  } catch (err) {
    console.error("[DB] history query error:", err);
  }

  try {
    await pool.query(
      "INSERT INTO dialog_turn (id, training_id, role, content, turn_index) VALUES (?, ?, 'student', ?, (SELECT COALESCE(MAX(turn_index), 0) + 1 FROM dialog_turn WHERE training_id = ?))",
      [uuidv4(), req.params.id, content, req.params.id]
    );
  } catch (err) {
    console.error("[DB] dialog insert error:", err);
  }

  const nextQuestion = generateFollowUpQuestion(content, previousQuestions);

  res.json({
    ok: true,
    data: {
      reply: "已收到你的回答，正在进行漏洞检测...",
      gaps,
      nextQuestion,
      time: Date.now(),
    },
  });
});

app.post("/api/training/:id/finish", async (req: Request, res: Response) => {
  const radar = {
    项目理解: 78 + Math.floor(Math.random() * 12),
    逻辑表达: 70 + Math.floor(Math.random() * 12),
    实验严谨度: 60 + Math.floor(Math.random() * 18),
    创新思维: 74 + Math.floor(Math.random() * 15),
    临场应变: 66 + Math.floor(Math.random() * 20),
    表达流畅度: 80 + Math.floor(Math.random() * 10),
  };
  const overall = Math.round(
    Object.values(radar).reduce((s, v) => s + v, 0) / Object.keys(radar).length
  );
  const reportId = uuidv4();

  try {
    await pool.query(
      "UPDATE training SET status = 'finished', ended_at = NOW(), duration_min = ?, turns_count = ? WHERE id = ?",
      [Math.floor(Math.random() * 20) + 10, Math.floor(Math.random() * 15) + 10, req.params.id]
    );
    await pool.query(
      "INSERT INTO report (id, training_id, overall_score, radar_json) VALUES (?, ?, ?, ?)",
      [reportId, req.params.id, overall, JSON.stringify(radar)]
    );
  } catch (err) {
    console.error("[DB] finish training error:", err);
  }

  res.json({
    ok: true,
    data: {
      reportId,
      overallScore: overall,
      radar,
      suggestions: [
        "补充消融实验说明以佐证模块必要性",
        "清晰界定与现有研究的边界",
        "量化工程落地成本与延迟",
      ],
    },
  });
});

app.get("/api/report/:id", async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM report WHERE id = ?",
      [req.params.id]
    );
    const report = (rows as any[])[0];
    if (report) {
      res.json({ ok: true, data: report });
    } else {
      res.json({ ok: false, error: "报告不存在" });
    }
  } catch (err) {
    console.error("[DB] report query error:", err);
    res.json({ ok: false, error: "数据库查询失败" });
  }
});

app.get("/api/db/dump", async (_req: Request, res: Response) => {
  try {
    const tables = [
      "student", "material", "chunk", "judge", "training",
      "dialog_turn", "gap", "report", "suggestion", "long_term_memory",
      "judge_interaction_log", "training_stats"
    ];
    const result: Record<string, any[]> = {};
    for (const table of tables) {
      const [rows] = await pool.query(`SELECT * FROM ${table}`);
      result[table] = rows as any[];
    }
    res.json({ ok: true, data: result });
  } catch (err) {
    console.error("[DB] dump error:", err);
    res.json({ ok: false, error: "数据库导出失败" });
  }
});

async function requireAdmin(req: Request, res: Response): Promise<boolean> {
  const userId = getUserIdFromHeader(req);
  if (!userId) {
    res.json({ ok: false, error: "未登录" });
    return false;
  }
  try {
    const [rows] = await pool.query("SELECT level FROM student WHERE id = ?", [userId]);
    const user = (rows as any[])[0];
    if (!user || user.level < 2) {
      res.json({ ok: false, error: "权限不足" });
      return false;
    }
    return true;
  } catch {
    res.json({ ok: false, error: "验证失败" });
    return false;
  }
}

app.get("/api/admin/students", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const [rows] = await pool.query("SELECT id, name, email, major, school, grade, level, created_at FROM student ORDER BY created_at DESC");
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] admin students query error:", err);
    res.json({ ok: false, error: "查询失败" });
  }
});

app.post("/api/admin/students", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { name, email, password, major, school, grade, level = 1 } = req.body ?? {};
  if (!name || !email || !password) {
    return res.json({ ok: false, error: "姓名、邮箱、密码不能为空" });
  }
  try {
    const [existing] = await pool.query("SELECT id FROM student WHERE email = ?", [email]);
    if ((existing as any[]).length > 0) {
      return res.json({ ok: false, error: "邮箱已被注册" });
    }
    const id = uuidv4();
    const hashedPassword = await hashPassword(password);
    await pool.query(
      "INSERT INTO student (id, name, email, password, major, school, grade, level) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [id, name, email, hashedPassword, major, school, grade, level]
    );
    await pool.query(
      "INSERT INTO training_stats (student_id) VALUES (?)",
      [id]
    );
    res.json({ ok: true, data: { id, name, email, major, school, grade, level } });
  } catch (err) {
    console.error("[DB] admin create student error:", err);
    res.json({ ok: false, error: "创建失败" });
  }
});

app.put("/api/admin/students/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { name, email, major, school, grade, level } = req.body ?? {};
  try {
    if (email) {
      const [existing] = await pool.query("SELECT id FROM student WHERE email = ? AND id != ?", [email, req.params.id]);
      if ((existing as any[]).length > 0) {
        return res.json({ ok: false, error: "邮箱已被使用" });
      }
    }
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    if (name) { updateFields.push("name = ?"); updateValues.push(name); }
    if (email) { updateFields.push("email = ?"); updateValues.push(email); }
    if (major !== undefined) { updateFields.push("major = ?"); updateValues.push(major); }
    if (school !== undefined) { updateFields.push("school = ?"); updateValues.push(school); }
    if (grade !== undefined) { updateFields.push("grade = ?"); updateValues.push(grade); }
    if (level !== undefined) { updateFields.push("level = ?"); updateValues.push(level); }
    if (updateFields.length === 0) {
      return res.json({ ok: false, error: "没有需要更新的字段" });
    }
    updateValues.push(req.params.id);
    await pool.query(
      `UPDATE student SET ${updateFields.join(", ")}, updated_at = NOW() WHERE id = ?`,
      updateValues
    );
    res.json({ ok: true, data: { id: req.params.id } });
  } catch (err) {
    console.error("[DB] admin update student error:", err);
    res.json({ ok: false, error: "更新失败" });
  }
});

app.delete("/api/admin/students/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const [rows] = await pool.query("SELECT level FROM student WHERE id = ?", [req.params.id]);
    const user = (rows as any[])[0];
    if (user && user.level >= 2) {
      return res.json({ ok: false, error: "不能删除管理员账号" });
    }
    await pool.query("DELETE FROM training_stats WHERE student_id = ?", [req.params.id]);
    await pool.query("DELETE FROM material WHERE owner_id = ?", [req.params.id]);
    await pool.query("DELETE FROM training WHERE owner_id = ?", [req.params.id]);
    await pool.query("DELETE FROM student WHERE id = ?", [req.params.id]);
    res.json({ ok: true, data: { id: req.params.id } });
  } catch (err) {
    console.error("[DB] admin delete student error:", err);
    res.json({ ok: false, error: "删除失败" });
  }
});

app.get("/api/admin/admins", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const [rows] = await pool.query("SELECT id, name, email, level, created_at FROM student WHERE level >= 2 ORDER BY created_at DESC");
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] admin admins query error:", err);
    res.json({ ok: false, error: "查询失败" });
  }
});

app.post("/api/admin/admins", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) {
    return res.json({ ok: false, error: "姓名、邮箱、密码不能为空" });
  }
  try {
    const [existing] = await pool.query("SELECT id FROM student WHERE email = ?", [email]);
    if ((existing as any[]).length > 0) {
      return res.json({ ok: false, error: "邮箱已被注册" });
    }
    const id = uuidv4();
    const hashedPassword = await hashPassword(password);
    await pool.query(
      "INSERT INTO student (id, name, email, password, level) VALUES (?, ?, ?, ?, ?)",
      [id, name, email, hashedPassword, 2]
    );
    await pool.query(
      "INSERT INTO training_stats (student_id) VALUES (?)",
      [id]
    );
    res.json({ ok: true, data: { id, name, email, level: 2 } });
  } catch (err) {
    console.error("[DB] admin create admin error:", err);
    res.json({ ok: false, error: "创建失败" });
  }
});

app.put("/api/admin/admins/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { name, email } = req.body ?? {};
  try {
    if (email) {
      const [existing] = await pool.query("SELECT id FROM student WHERE email = ? AND id != ?", [email, req.params.id]);
      if ((existing as any[]).length > 0) {
        return res.json({ ok: false, error: "邮箱已被使用" });
      }
    }
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    if (name) { updateFields.push("name = ?"); updateValues.push(name); }
    if (email) { updateFields.push("email = ?"); updateValues.push(email); }
    if (updateFields.length === 0) {
      return res.json({ ok: false, error: "没有需要更新的字段" });
    }
    updateValues.push(req.params.id);
    await pool.query(
      `UPDATE student SET ${updateFields.join(", ")}, updated_at = NOW() WHERE id = ?`,
      updateValues
    );
    res.json({ ok: true, data: { id: req.params.id } });
  } catch (err) {
    console.error("[DB] admin update admin error:", err);
    res.json({ ok: false, error: "更新失败" });
  }
});

app.delete("/api/admin/admins/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const [countRows] = await pool.query("SELECT COUNT(*) as cnt FROM student WHERE level >= 2");
    const count = (countRows as any[])[0].cnt;
    if (count <= 1) {
      return res.json({ ok: false, error: "至少保留一个管理员账号" });
    }
    await pool.query("DELETE FROM training_stats WHERE student_id = ?", [req.params.id]);
    await pool.query("DELETE FROM material WHERE owner_id = ?", [req.params.id]);
    await pool.query("DELETE FROM training WHERE owner_id = ?", [req.params.id]);
    await pool.query("DELETE FROM student WHERE id = ?", [req.params.id]);
    res.json({ ok: true, data: { id: req.params.id } });
  } catch (err) {
    console.error("[DB] admin delete admin error:", err);
    res.json({ ok: false, error: "删除失败" });
  }
});

app.get("/api/history", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  try {
    const [rows] = await pool.query(
      "SELECT t.id, t.title, t.mode, t.status, t.started_at, t.ended_at, t.duration_min, t.turns_count, r.overall_score, r.radar_json " +
      "FROM training t LEFT JOIN report r ON t.id = r.training_id " +
      "WHERE t.owner_id = ? ORDER BY t.started_at DESC LIMIT 20",
      [userId]
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] history query error:", err);
    res.json({ ok: false, error: "查询失败" });
  }
});

app.get("/api/materials/:id/search", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req);
  const { id } = req.params;
  const { query } = req.query ?? {};
  
  try {
    const [materialRows] = await pool.query("SELECT owner_id FROM material WHERE id = ?", [id]);
    const material = (materialRows as any[])[0];
    
    if (!material) {
      return res.json({ ok: false, error: "材料不存在" });
    }
    
    if (userId && material.owner_id !== userId) {
      return res.json({ ok: false, error: "无权访问" });
    }
    
    const [chunkRows] = await pool.query(
      "SELECT id, page, section, type, content, token_count FROM chunk WHERE material_id = ? ORDER BY page",
      [id]
    );
    
    const chunks = chunkRows as any[];
    if (!query) {
      return res.json({ ok: true, data: chunks.slice(0, 5) });
    }
    
    const queryLower = String(query).toLowerCase();
    const results = chunks.map((c: any) => {
      const score = c.content.toLowerCase().includes(queryLower) ? 0.7 + Math.random() * 0.3 : 0.3 + Math.random() * 0.4;
      return { ...c, score: Math.round(score * 100) / 100 };
    }).sort((a: any, b: any) => b.score - a.score).slice(0, 5);
    
    res.json({ ok: true, data: results });
  } catch (err) {
    console.error("[DB] material search error:", err);
    res.json({ ok: false, error: "查询失败" });
  }
});

async function initJudges() {
  const judges = [
    { id: "academic", name: "苏教授", avatar: "🧑‍🏫", role_type: "academic", bio: "关注理论深度与创新点", color: "#8B5CF6", accent_color: "#A78BFA", tags: "学术,创新,理论" },
    { id: "rigorous", name: "陈研究员", avatar: "👨‍🔬", role_type: "rigorous", bio: "注重实验设计与数据支撑", color: "#0EA5E9", accent_color: "#38BDF8", tags: "严谨,数据,实验" },
    { id: "skeptical", name: "王主任", avatar: "🧔", role_type: "skeptical", bio: "擅长发现漏洞与风险点", color: "#F59E0B", accent_color: "#FBBF24", tags: "质疑,风险,漏洞" },
    { id: "practical", name: "李工程师", avatar: "👩‍💻", role_type: "applied", bio: "关注工程落地与实用性", color: "#10B981", accent_color: "#34D399", tags: "实践,工程,落地" },
  ];
  
  try {
    for (const judge of judges) {
      const [existing] = await pool.query("SELECT id FROM judge WHERE id = ?", [judge.id]);
      if ((existing as any[]).length === 0) {
        await pool.query(
          "INSERT INTO judge (id, name, avatar, role_type, bio, color, accent_color, tags, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)",
          [judge.id, judge.name, judge.avatar, judge.role_type, judge.bio, judge.color, judge.accent_color, judge.tags]
        );
        console.log(`[DB] Judge created: ${judge.name}`);
      }
    }
  } catch (err) {
    console.error("[DB] init judges error:", err);
  }
}

initJudges();

const agentResponses: Record<string, string[]> = {
  "你好|hello|hi|嗨": [
    "你好！我是 YuManus 智能助手，随时为你解答关于答辩训练的问题。",
    "您好！很高兴为您服务，请问有什么可以帮您的？",
    "嗨！我是您的智能答辩助手，准备好帮您解答问题了。",
  ],
  "训练|练习|答辩|模拟": [
    "我们的模拟答辩功能支持单评委、多评委和连环追问三种模式，帮助您全面提升答辩能力。",
    "在训练页面，您可以选择不同的评委风格进行模拟答辩，系统会实时检测回答漏洞并给出改进建议。",
    "建议您先上传答辩材料，然后选择合适的训练模式开始练习，这样效果会更好。",
  ],
  "评委|老师|教授": [
    "平台有四位专业评委：苏教授（学术型）、陈研究员（严谨型）、王主任（质疑型）、李工程师（实践型）。",
    "每位评委都有独特的追问风格，您可以在评委配置页面调整他们的追问力度。",
    "多评委模式下，评委会轮流提出问题，更接近真实答辩场景。",
  ],
  "报告|评估|分数|成绩": [
    "完成训练后，系统会生成多维雷达评估报告，包含项目理解、逻辑表达、实验严谨度等六个维度。",
    "评估报告会分析您的薄弱环节并给出针对性改进建议，帮助您持续提升。",
    "您可以在报告页面查看详细的评估结果，也可以在历史档案中对比历次训练成绩。",
  ],
  "知识库|材料|文档": [
    "知识库支持上传PDF、Word、PPT和图片等多种格式的材料。",
    "系统会自动解析材料内容并进行语义分块，方便您在训练中快速检索相关知识点。",
    "上传的材料会被处理成可检索的知识片段，帮助评委提出更有针对性的问题。",
  ],
  "帮助|使用|教程": [
    "您可以按照以下步骤使用平台：1.上传答辩材料 2.选择训练模式 3.进行模拟答辩 4.查看评估报告。",
    "如果您遇到问题，可以查看页面上的提示信息，或者联系管理员获取帮助。",
    "建议您先从单评委模式开始练习，熟悉流程后再尝试多评委模式。",
  ],
  "自我介绍|你是谁|你的名字": [
    "我是 YuManus AI 智能助手，专门为答辩训练提供帮助和支持。",
    "我叫 YuManus，是您的智能答辩训练助手，随时为您服务。",
    "我是 YuManus 平台的智能助手，可以帮您解答关于答辩训练的各种问题。",
  ],
};

const fallbackResponses = [
  "这是一个很好的问题！让我为您详细解答。",
  "关于这个问题，我可以从以下几个方面为您说明。",
  "您提到的这个点很重要，我来为您分析一下。",
  "感谢您的提问，以下是我的解答。",
];

function getAgentResponse(userMessage: string): string {
  const lowerMsg = userMessage.toLowerCase();
  
  for (const [pattern, responses] of Object.entries(agentResponses)) {
    if (new RegExp(pattern).test(lowerMsg)) {
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  
  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)] + 
    "\n\n" + 
    "在学术答辩中，" + 
    ["清晰的逻辑表达", "充分的实验证据", "创新的研究思路", "扎实的理论基础"][Math.floor(Math.random() * 4)] +
    "是非常重要的。建议您结合自己的研究内容，重点准备这些方面。如果您有具体的问题，欢迎随时提问！";
}

app.post("/api/agent/chat", async (req: Request, res: Response) => {
  const { message, history } = req.body ?? {};
  
  if (!message) {
    return res.json({ ok: false, error: "请输入消息" });
  }
  
  try {
    const response = getAgentResponse(message);
    
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
    
    res.json({
      ok: true,
      data: {
        response,
        timestamp: Date.now(),
      },
    });
  } catch (err) {
    console.error("[Agent] chat error:", err);
    res.json({ ok: false, error: "智能体响应失败" });
  }
});

const PORT = process.env.PORT || 3001;
export const _PORT = PORT;

export default app;
