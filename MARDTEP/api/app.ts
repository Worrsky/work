import express, { type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { pools, testConnection, initDatabase } from "./db";
import { generateToken, verifyToken, hashPassword, comparePassword } from "./auth";

const app = express();
app.use(express.json({ limit: "10mb" }));

async function initDB() {
  await testConnection();
  await initDatabase();
  await seedInitialData();
}

initDB();

async function seedInitialData() {
  const [judges] = await pools.auth.query("SELECT COUNT(*) as cnt FROM judge");
  if ((judges as any[])[0].cnt === 0) {
    const seedJudges = [
      { id: "academic", name: "学术型评委", title: "教授", specialty: "人工智能" },
      { id: "applied", name: "应用型评委", title: "高级工程师", specialty: "软件工程" },
      { id: "rigorous", name: "严谨型评委", title: "副教授", specialty: "计算机科学" },
      { id: "skeptical", name: "质疑型评委", title: "研究员", specialty: "机器学习" },
    ];
    for (const judge of seedJudges) {
      await pools.auth.query(
        "INSERT INTO judge (id, name, title, specialty, active) VALUES (?, ?, ?, ?, 1)",
        [judge.id, judge.name, judge.title, judge.specialty]
      );
    }
    console.log("[DB] Judges seeded successfully");
  }
}

function getUserIdFromHeader(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  return decoded?.userId || null;
}

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    const authConn = await pools.auth.getConnection();
    await authConn.ping();
    authConn.release();
    const bizConn = await pools.biz.getConnection();
    await bizConn.ping();
    bizConn.release();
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
    const [existing] = await pools.auth.query("SELECT id FROM student WHERE email = ?", [email]);
    if ((existing as any[]).length > 0) {
      return res.json({ ok: false, error: "邮箱已被注册" });
    }
    const id = uuidv4();
    const hashedPassword = await hashPassword(password);
    await pools.auth.query(
      "INSERT INTO student (id, name, email, password, major, school, grade, level) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
      [id, name, email, hashedPassword, major, school, grade]
    );
    await pools.auth.query(
      "INSERT INTO training_stats (id, student_id) VALUES (?, ?)",
      [uuidv4(), id]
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
    const [rows] = await pools.auth.query("SELECT * FROM student WHERE email = ?", [email]);
    const student = (rows as any[])[0];
    if (!student) {
      return res.json({ ok: false, error: "邮箱或密码错误" });
    }
    if (student.status !== undefined && student.status !== 1) {
      return res.json({ ok: false, error: "账号已被禁用" });
    }
    const isValid = await comparePassword(password, student.password);
    if (!isValid) {
      return res.json({ ok: false, error: "邮箱或密码错误" });
    }
    const token = generateToken(student.id);
    res.json({ ok: true, data: { id: student.id, name: student.name, email: student.email, token } });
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
    const [rows] = await pools.auth.query("SELECT id, name, email, major, school, grade, level FROM student WHERE id = ?", [userId]);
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
    const [rows] = await pools.auth.query(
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
    const [rows] = await pools.auth.query("SELECT * FROM judge WHERE active = 1");
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] judges query error:", err);
    res.json({ ok: false, error: "数据库查询失败" });
  }
});

app.get("/api/materials", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  try {
    const [rows] = await pools.auth.query("SELECT * FROM material WHERE owner_id = ?", [userId]);
    res.json({ ok: true, data: rows });
  } catch (err) {
    console.error("[DB] materials query error:", err);
    res.json({ ok: false, error: "数据库查询失败" });
  }
});

app.post("/api/materials/upload", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  const { title, type = "pdf" } = req.body ?? {};
  const id = uuidv4();
  try {
    await pools.auth.query(
      "INSERT INTO material (id, owner_id, title, type, status, progress) VALUES (?, ?, ?, ?, 'pending', 0)",
      [id, userId, title, type]
    );
    res.json({ ok: true, data: { id, title, type, status: "pending", progress: 0 } });
  } catch (err) {
    console.error("[DB] material insert error:", err);
    res.json({ ok: false, error: "数据库插入失败" });
  }
});

app.post("/api/training/start", async (req: Request, res: Response) => {
  const userId = getUserIdFromHeader(req) || "stu_demo_001";
  const { mode = "rotating", judgeIds = [], materialId } = req.body ?? {};
  const id = uuidv4();
  const title = `模拟答辩 · ${mode === "single" ? "单评委" : mode === "rotating" ? "多评委" : "连环追问"}训练`;
  
  try {
    await pools.biz.query(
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

  try {
    await pools.biz.query(
      "INSERT INTO dialog_turn (id, training_id, role, content, turn_index) VALUES (?, ?, 'student', ?, (SELECT COALESCE(MAX(turn_index), 0) + 1 FROM dialog_turn WHERE training_id = ?))",
      [uuidv4(), req.params.id, content, req.params.id]
    );
  } catch (err) {
    console.error("[DB] dialog insert error:", err);
  }

  res.json({
    ok: true,
    data: {
      reply: "已收到你的回答，正在进行漏洞检测...",
      gaps,
      nextQuestion: "基于你的回答，我想进一步了解：在实际部署中，你认为系统的主要瓶颈会在哪里？",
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
    await pools.biz.query(
      "UPDATE training SET status = 'finished', ended_at = NOW(), duration_min = ?, turns_count = ? WHERE id = ?",
      [Math.floor(Math.random() * 20) + 10, Math.floor(Math.random() * 15) + 10, req.params.id]
    );
    await pools.biz.query(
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
    const [rows] = await pools.biz.query(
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
    const authTables = ["student", "material", "chunk", "judge", "training_stats"];
    const bizTables = ["training", "dialog_turn", "gap", "report", "suggestion", "long_term_memory", "judge_interaction_log"];
    const result: Record<string, any[]> = {};
    
    for (const table of authTables) {
      const [rows] = await pools.auth.query(`SELECT * FROM ${table}`);
      result[table] = rows as any[];
    }
    
    for (const table of bizTables) {
      const [rows] = await pools.biz.query(`SELECT * FROM ${table}`);
      result[table] = rows as any[];
    }
    
    res.json({ ok: true, data: result });
  } catch (err) {
    console.error("[DB] dump error:", err);
    res.json({ ok: false, error: "数据库导出失败" });
  }
});

const PORT = process.env.PORT || 3001;
export const _PORT = PORT;

export default app;
