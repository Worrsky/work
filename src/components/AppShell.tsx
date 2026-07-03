import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  GraduationCap,
  BrainCircuit,
  BookOpen,
  MessageSquare,
  Settings2,
  Sparkles,
  Bell,
  Search,
  ChevronRight,
  LogOut,
  User,
  Bot,
} from "lucide-react";
import { cls } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "首页" },
  { to: "/agent", icon: Bot, label: "智能助手" },
  { to: "/training", icon: BrainCircuit, label: "模拟答辩" },
  { to: "/knowledge", icon: BookOpen, label: "知识库" },
  { to: "/report", icon: GraduationCap, label: "评估报告" },
  { to: "/history", icon: MessageSquare, label: "历史档案" },
  { to: "/config", icon: Settings2, label: "评委配置" },
];

const adminNavItems = [
  { to: "/admin/students", icon: GraduationCap, label: "学生管理" },
  { to: "/admin/admins", icon: User, label: "管理员管理" },
];

const titles: Record<string, { title: string; sub: string }> = {
  "/": { title: "训练总览", sub: "实时掌握训练状态与能力画像" },
  "/agent": { title: "智能助手", sub: "语音交互 · 口型动画 · 专业解答" },
  "/training": { title: "模拟答辩训练场", sub: "多智能体协同 · 实时漏洞检测 · 追问闭环" },
  "/knowledge": { title: "答辩材料知识库", sub: "多模态解析 · 语义分块 · RAG 可信检索" },
  "/report": { title: "评估报告", sub: "多维雷达 · 漏洞热力 · 改进建议" },
  "/history": { title: "历史训练档案", sub: "历次训练对比 · 能力成长曲线" },
  "/config": { title: "AI 评委配置", sub: "自定义四类评委风格与追问力度" },
  "/admin/students": { title: "学生管理", sub: "管理平台中的所有学生账号" },
  "/admin/admins": { title: "管理员管理", sub: "管理平台中的所有管理员账号" },
};

export default function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const meta =
    titles[pathname] ??
    (pathname.startsWith("/training") ? titles["/training"] : { title: "YuManus AI", sub: "" });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen w-screen bg-ink-50 text-ink-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 h-full bg-white/70 backdrop-blur border-r border-ink-100 flex flex-col">
        <Link to="/" className="px-6 py-5 flex items-center gap-3 border-b border-ink-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-cyber-500 flex items-center justify-center shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-wide">YuManus</div>
            <div className="text-[11px] text-ink-400 tracking-widest">AI 答辩实训平台</div>
          </div>
        </Link>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cls(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                  active
                    ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow"
                    : "text-ink-500 hover:bg-brand-50 hover:text-brand-600",
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="flex-1 font-medium">{item.label}</span>
                <ChevronRight
                  className={cls(
                    "w-3.5 h-3.5 transition",
                    active ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                  )}
                />
              </NavLink>
            );
          })}
          {user?.level >= 2 && (
            <>
              <div className="my-2 border-t border-ink-100" />
              {adminNavItems.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.to);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={cls(
                      "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                      active
                        ? "bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-glow"
                        : "text-ink-500 hover:bg-purple-50 hover:text-purple-600",
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="flex-1 font-medium">{item.label}</span>
                    <ChevronRight
                      className={cls(
                        "w-3.5 h-3.5 transition",
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                      )}
                    />
                  </NavLink>
                );
              })}
            </>
          )}
        </nav>
        <div className="p-3 mt-auto">
          <div className="rounded-xl border border-brand-100 bg-gradient-to-br from-brand-50 to-cyan-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-700 mb-1">
              <GraduationCap className="w-3.5 h-3.5" /> Pro 版已激活
            </div>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              已解锁无限次追问与深度评估报告，祝你答辩顺利！
            </p>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 h-full flex flex-col overflow-hidden">
        <header className="h-16 px-8 flex items-center gap-4 bg-white/70 backdrop-blur border-b border-ink-100">
          <div>
            <div className="text-lg font-bold tracking-tight">{meta.title}</div>
            <div className="text-xs text-ink-400">{meta.sub}</div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink-50 border border-ink-100 text-xs text-ink-400 w-72">
              <Search className="w-3.5 h-3.5" />
              <span>搜索材料、知识点或训练记录…</span>
              <span className="ml-auto text-[10px] px-1.5 py-0.5 bg-white rounded border border-ink-100">
                ⌘K
              </span>
            </div>
            <button className="relative w-9 h-9 rounded-lg bg-ink-50 hover:bg-ink-100 flex items-center justify-center text-ink-500">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-rose-500" />
            </button>
            <div className="flex items-center gap-3 pl-3 border-l border-ink-200">
              <div className="flex flex-col items-end">
                <div className="text-xs font-medium text-ink-700">{user?.name || "学生"}</div>
                <div className="text-[10px] text-ink-400">{user?.email || ""}</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-cyber-500 text-white text-xs flex items-center justify-center font-semibold">
                <User className="w-4 h-4" />
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-ink-100 text-ink-400 hover:text-ink-600 transition-colors"
                title="退出登录"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
