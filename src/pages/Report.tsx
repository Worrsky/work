import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import {
  GraduationCap,
  Download,
  Share2,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  BookOpen,
  Copy,
  Check,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import RadarChart from "../components/RadarChart";
import RadarBars from "../components/RadarBars";
import JudgeAvatar from "../components/JudgeAvatar";
import { useAppStore } from "../store/useAppStore";
import type { Suggestion } from "../../shared/types";
import { cls, formatDate } from "../lib/utils";

const severityStyle: Record<Suggestion["severity"], { bg: string; text: string; dot: string; label: string }> = {
  low: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500", label: "低" },
  medium: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500", label: "中" },
  high: { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500", label: "高" },
};

export default function Report() {
  const { report, judges, history, user } = useAppStore();
  const reportRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  if (!report) {
    return (
      <div className="bg-white rounded-2xl border border-ink-100 p-12 text-center">
        <GraduationCap className="w-10 h-10 text-ink-300 mx-auto" />
        <div className="mt-3 text-sm text-ink-500">暂无评估报告，请先完成一次模拟答辩</div>
        <Link
          to="/training"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold"
        >
          去训练 <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const [isExporting, setIsExporting] = useState(false);

  const downloadPDF = async () => {
    const content = reportRef.current;
    if (!content || isExporting) return;
    
    setIsExporting(true);
    
    try {
      const canvas = await html2canvas(content, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      const pdf = new jsPDF({
        orientation: imgHeight > imgWidth ? 'portrait' : 'landscape',
        unit: 'px',
        format: [imgWidth, imgHeight],
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      
      const fileName = `YuManus_评估报告_${formatDate(report.createdAt).replace(/\//g, '-')}.pdf`;
      pdf.save(fileName);
      
    } catch (error) {
      console.error('PDF导出失败:', error);
      
      const fallbackWindow = window.open("", "_blank");
      if (!fallbackWindow) {
        alert('PDF导出失败，请检查浏览器弹窗设置');
        return;
      }
      
      const fallbackContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>YuManus 评估报告</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            body { font-family: 'Inter', sans-serif; margin: 0; padding: 40px; color: #1e293b; }
            .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #6366f1; }
            .header h1 { color: #4f46e5; margin: 0; font-size: 28px; }
            .header p { color: #64748b; margin: 8px 0 0; font-size: 14px; }
            .score-section { display: flex; align-items: center; justify-content: center; gap: 30px; margin-bottom: 40px; }
            .score-box { text-align: center; }
            .score-box .label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
            .score-box .value { font-size: 56px; font-weight: 700; color: #4f46e5; }
            .grade-box { width: 80px; height: 80px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 700; color: white; }
            .section { margin-bottom: 30px; }
            .section-title { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 15px; padding-left: 10px; border-left: 4px solid #6366f1; }
            .highlight-list { list-style: none; padding: 0; }
            .highlight-list li { padding: 8px 0; font-size: 14px; color: #334155; display: flex; align-items: center; gap: 8px; }
            .highlight-list li::before { content: '✓'; color: #10b981; font-weight: bold; }
            .dimension-item { display: flex; align-items: center; gap: 15px; margin-bottom: 10px; }
            .dimension-name { width: 80px; font-size: 13px; color: #64748b; }
            .dimension-bar { flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
            .dimension-bar-fill { height: 100%; border-radius: 4px; }
            .dimension-score { width: 40px; text-align: right; font-size: 13px; font-weight: 600; color: #1e293b; }
            .suggestion-card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; }
            .suggestion-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
            .suggestion-title { font-size: 14px; font-weight: 600; color: #1e293b; }
            .suggestion-tag { font-size: 10px; padding: 2px 8px; border-radius: 4px; font-weight: 600; }
            .suggestion-desc { font-size: 13px; color: #475569; line-height: 1.5; }
            .judge-list { display: flex; gap: 20px; flex-wrap: wrap; }
            .judge-item { display: flex; align-items: center; gap: 10px; }
            .judge-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; }
            .judge-info { font-size: 13px; }
            .judge-name { font-weight: 600; color: #1e293b; }
            .judge-role { color: #64748b; font-size: 11px; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>YuManus 智能答辩实训平台</h1>
            <p>AI 评估报告</p>
          </div>
          
          <div class="score-section">
            <div class="score-box">
              <div class="label">综合得分</div>
              <div class="value">${report.overallScore}<span style="font-size:24px;color:#64748b;">/ 100</span></div>
            </div>
            <div class="grade-box" style="background: linear-gradient(135deg, ${scoreGrade === 'S' ? '#fbbf24, #f43f5e' : scoreGrade === 'A' ? '#10b981, #06b6d4' : scoreGrade === 'B' ? '#6366f1, #06b6d4' : scoreGrade === 'C' ? '#f59e0b, #fbbf24' : '#f43f5e, #ef4444'});">
              ${scoreGrade}
            </div>
          </div>

          <div class="section">
            <div class="section-title">能力亮点</div>
            <ul class="highlight-list">
              ${report.highlights.map(h => `<li>${h}</li>`).join('')}
            </ul>
          </div>

          <div class="section">
            <div class="section-title">六维能力画像</div>
            ${Object.entries(report.radar).map(([key, value]) => `
              <div class="dimension-item">
                <div class="dimension-name">${key}</div>
                <div class="dimension-bar">
                  <div class="dimension-bar-fill" style="width:${value}%;background:linear-gradient(90deg,#6366f1,#8b5cf6);"></div>
                </div>
                <div class="dimension-score">${value}</div>
              </div>
            `).join('')}
          </div>

          <div class="section">
            <div class="section-title">改进建议</div>
            ${report.suggestions.map(s => {
              const color = s.severity === 'high' ? 'background:#fef2f2;color:#dc2626;' : s.severity === 'medium' ? 'background:#fffbeb;color:#d97706;' : 'background:#ecfdf5;color:#059669;';
              return `
                <div class="suggestion-card">
                  <div class="suggestion-header">
                    <span class="suggestion-title">${s.title}</span>
                    <span class="suggestion-tag" style="${color}">${s.severity === 'high' ? '高' : s.severity === 'medium' ? '中' : '低'}优先</span>
                    <span class="suggestion-tag" style="background:#f1f5f9;color:#64748b;">${s.dimension}</span>
                  </div>
                  <div class="suggestion-desc">${s.description}</div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="section">
            <div class="section-title">本轮参与评委</div>
            <div class="judge-list">
              ${judges.map(j => `
                <div class="judge-item">
                  <div class="judge-avatar" style="background:${j.color}20;color:${j.color};">${j.avatar}</div>
                  <div class="judge-info">
                    <div class="judge-name">${j.name}</div>
                    <div class="judge-role">${j.role}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="footer">
            <p>报告生成时间：${formatDate(report.createdAt)}</p>
            <p>基于 ${history[0]?.turns ?? 0} 轮对话分析</p>
            <p>YuManus 智能答辩实训平台 · AI 驱动的答辩训练助手</p>
          </div>
        </body>
        </html>
      `;
      
      fallbackWindow.document.write(fallbackContent);
      fallbackWindow.document.close();
      fallbackWindow.focus();
      setTimeout(() => fallbackWindow.print(), 500);
    } finally {
      setIsExporting(false);
    }
  };

  const shareToMentor = () => {
    const reportUrl = `${window.location.origin}/report?id=${report.id}`;
    navigator.clipboard.writeText(reportUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const sendEmailToMentor = () => {
    const reportUrl = `${window.location.origin}/report?id=${report.id}`;
    const subject = encodeURIComponent(`YuManus 模拟答辩评估报告 - ${user?.name || '学生'}`);
    const body = encodeURIComponent(
      `尊敬的导师：\n\n我已完成 YuManus 智能答辩实训平台的模拟答辩，以下是我的评估报告链接：\n${reportUrl}\n\n报告综合得分：${report.overallScore} 分\n能力等级：${scoreGrade}\n\n请您查阅并给出指导意见，谢谢！\n\n此致\n敬礼`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const { radar, previousRadar, overallScore, suggestions, highlights, createdAt } = report;
  const radarEntries = Object.entries(radar) as Array<[keyof typeof radar, number]>;
  const prevEntries = previousRadar
    ? (Object.entries(previousRadar) as Array<[keyof typeof radar, number]>)
    : [];

  const delta = (key: keyof typeof radar) => {
    if (!previousRadar) return 0;
    return radar[key] - (previousRadar[key] ?? 0);
  };

  const strongest = [...radarEntries].sort((a, b) => b[1] - a[1])[0];
  const weakest = [...radarEntries].sort((a, b) => a[1] - b[1])[0];

  const scoreGrade =
    overallScore >= 90 ? "S" : overallScore >= 80 ? "A" : overallScore >= 70 ? "B" : overallScore >= 60 ? "C" : "D";
  const gradeColor =
    scoreGrade === "S"
      ? "from-amber-400 to-rose2-500"
      : scoreGrade === "A"
        ? "from-emerald-500 to-cyan-500"
        : scoreGrade === "B"
          ? "from-brand-500 to-cyber-500"
          : scoreGrade === "C"
            ? "from-amber-500 to-amber2-500"
            : "from-rose2-500 to-rose-500";

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-brand-700 via-brand-600 to-cyber-600 text-white shadow-card">
        <div className="absolute inset-0 grid-pattern opacity-40" />
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-medium tracking-widest">
              <Sparkles className="w-3 h-3" /> AI 生成 · 多维能力画像
            </div>
            <div className="mt-4 flex items-end gap-4">
              <div>
                <div className="text-xs text-white/70 tracking-widest">综合得分</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <div className="text-6xl font-bold gradient-text">{overallScore}</div>
                  <div className="text-sm text-white/70 mb-2">/ 100</div>
                </div>
              </div>
              <div
                className={cls(
                  "w-20 h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center text-3xl font-bold shadow-glow mb-1",
                  gradeColor,
                )}
              >
                {scoreGrade}
              </div>
            </div>
            <div className="mt-3 text-sm text-white/80 max-w-2xl leading-relaxed">
              报告生成时间 · {formatDate(createdAt)} · 基于 {history[0]?.turns ?? 0} 轮对话分析。
              综合表现<span className="font-semibold text-amber2-400"> {strongest[0]} </span>最为突出，
              建议重点强化<span className="font-semibold text-amber2-400"> {weakest[0]} </span>维度。
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={downloadPDF}
                disabled={isExporting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-brand-700 text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:-translate-y-0"
              >
                {isExporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" /> 下载 PDF 报告
                  </>
                )}
              </button>
              <button
                onClick={shareToMentor}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? '链接已复制' : '复制分享链接'}
              </button>
              <button
                onClick={sendEmailToMentor}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all"
              >
                <Share2 className="w-4 h-4" /> 邮件发送给导师
              </button>
              <Link
                to="/training"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all"
              >
                再来一轮 <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="hidden lg:block w-72">
            <div className="glass rounded-2xl p-5 text-ink-700 shadow-card">
              <div className="text-xs font-semibold text-ink-400 tracking-widest">能力亮点</div>
              <div className="mt-3 space-y-2">
                {highlights.slice(0, 3).map((h) => (
                  <div key={h} className="flex items-start gap-2 text-xs leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl border border-ink-100 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-ink-700">六维能力画像</div>
              <div className="text-xs text-ink-400 mt-0.5">与上一次训练对比 · 虚线为上次成绩</div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-50 text-brand-600 font-semibold">
                本次
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-ink-50 text-ink-500 font-semibold">
                上次
              </span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <RadarChart data={radar} compare={previousRadar} size={300} />
            <RadarBars data={radar} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-ink-100 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
            <TrendingUp className="w-4 h-4 text-brand-500" /> 维度变化
          </div>
          <div className="mt-1 text-xs text-ink-400">对比上一次训练</div>
          <div className="mt-4 space-y-3">
            {radarEntries.map(([k, v]) => {
              const d = delta(k);
              const improved = d > 0;
              const declined = d < 0;
              return (
                <div key={k} className="flex items-center gap-3">
                  <div className="w-20 text-xs font-medium text-ink-500">{k}</div>
                  <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden">
                    <div
                      className={cls(
                        "h-full rounded-full transition-all",
                        improved
                          ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                          : declined
                            ? "bg-gradient-to-r from-rose2-400 to-rose2-500"
                            : "bg-brand-400",
                      )}
                      style={{ width: `${v}%` }}
                    />
                  </div>
                  <div className="w-14 flex items-center justify-end gap-0.5">
                    <span className="text-xs font-semibold text-ink-600">{v}</span>
                    {improved && <ArrowUpRight className="w-3 h-3 text-emerald-500" />}
                    {declined && <ArrowDownRight className="w-3 h-3 text-rose2-500" />}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-ink-100 grid grid-cols-2 gap-3 text-center">
            <div>
              <div className="text-xs text-ink-400">进步维度</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600">
                {radarEntries.filter(([k]) => delta(k) > 0).length}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-400">下降维度</div>
              <div className="mt-1 text-2xl font-bold text-rose2-500">
                {radarEntries.filter(([k]) => delta(k) < 0).length}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        <div className="bg-white rounded-2xl border border-ink-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-rose2-500" />
              <div className="text-sm font-semibold text-ink-700">改进建议</div>
            </div>
            <div className="text-xs text-ink-400">
              {suggestions.length} 条 · 按严重程度排序
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {suggestions.map((s) => {
              const st = severityStyle[s.severity];
              return (
                <div
                  key={s.id}
                  className="rounded-xl border border-ink-100 p-4 hover:border-brand-300 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className={cls("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", st.bg, st.text)}>
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="text-sm font-semibold text-ink-700">{s.title}</div>
                        <span className={cls("text-[10px] px-2 py-0.5 rounded font-semibold", st.bg, st.text)}>
                          {st.label}优先
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-ink-100 text-ink-500 font-semibold">
                          {s.dimension}
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm text-ink-600 leading-relaxed">{s.description}</div>
                      {s.refs && s.refs.length > 0 && (
                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                          {s.refs.map((r, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 font-semibold"
                            >
                              <BookOpen className="w-3 h-3" />
                              {r.source} · P.{r.page}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
              <FileText className="w-4 h-4 text-brand-500" /> 本轮参与评委
            </div>
            <div className="mt-4 space-y-3">
              {judges.map((j) => (
                <div key={j.id} className="flex items-center gap-3">
                  <JudgeAvatar judge={j} size={40} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink-700 truncate">{j.name}</div>
                    <div className="text-[11px] text-ink-400">{j.role}</div>
                  </div>
                  <div className="text-[11px] text-ink-400">{j.style.专业侧重}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-ink-100 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-700">
              <Sparkles className="w-4 h-4 text-amber-500" /> 下一步建议
            </div>
            <div className="mt-3 space-y-2">
              {[
                { text: "针对薄弱维度进行专项训练", action: "/training" },
                { text: "补充相关答辩材料到知识库", action: "/knowledge" },
                { text: "查看历史能力成长曲线", action: "/history" },
              ].map((item) => (
                <Link
                  key={item.text}
                  to={item.action}
                  className="flex items-center justify-between p-3 rounded-lg bg-brand-50/50 hover:bg-brand-50 border border-brand-100 text-xs text-ink-700 font-semibold transition-all"
                >
                  <span>{item.text}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-brand-500" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
