import { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  GraduationCap,
  BrainCircuit,
  BookOpen,
  MessageSquare,
  Settings2,
  Sparkles,
  Search,
  ChevronRight,
  LogOut,
  User,
  FileText,
  Clock,
  Target,
  Hash,
} from "lucide-react";
import Notifications from "./Notifications";
import { cls } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "首页" },
  { to: "/training", icon: BrainCircuit, label: "模拟答辩" },
  { to: "/knowledge", icon: BookOpen, label: "知识库" },
  { to: "/report", icon: GraduationCap, label: "评估报告" },
  { to: "/history", icon: MessageSquare, label: "历史档案" },
  { to: "/config", icon: Settings2, label: "评委配置" },
];

const titles: Record<string, { title: string; sub: string }> = {
  "/": { title: "训练总览", sub: "实时掌握训练状态与能力画像" },
  "/training": { title: "模拟答辩训练场", sub: "多智能体协同 · 实时漏洞检测 · 追问闭环" },
  "/knowledge": { title: "答辩材料知识库", sub: "多模态解析 · 语义分块 · RAG 可信检索" },
  "/report": { title: "评估报告", sub: "多维雷达 · 漏洞热力 · 改进建议" },
  "/history": { title: "历史训练档案", sub: "历次训练对比 · 能力成长曲线" },
  "/config": { title: "AI 评委配置", sub: "自定义四类评委风格与追问力度" },
};

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  type: "material" | "training" | "knowledge" | "report" | "page";
  icon: typeof FileText;
  path: string;
}

const defaultSuggestions: SearchItem[] = [
  { id: "1", title: "毕业设计说明书", subtitle: "已解析 · 12 页 · 就绪", type: "material", icon: FileText, path: "/knowledge" },
  { id: "2", title: "模拟答辩训练", subtitle: "多评委模式 · 进行中", type: "training", icon: BrainCircuit, path: "/training" },
  { id: "3", title: "实验设计与方法", subtitle: "知识点 · RAG 检索", type: "knowledge", icon: BookOpen, path: "/knowledge" },
  { id: "4", title: "评估报告 - 第3次训练", subtitle: "综合评分 84", type: "report", icon: Target, path: "/report" },
  { id: "5", title: "历史训练记录", subtitle: "查看所有历史", type: "page", icon: Clock, path: "/history" },
  { id: "6", title: "评委配置", subtitle: "自定义评委风格", type: "page", icon: Settings2, path: "/config" },
];

export default function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout, materials, history } = useAppStore();
  const meta =
    titles[pathname] ??
    (pathname.startsWith("/training") ? titles["/training"] : { title: "YuManus AI", sub: "" });

  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getSearchResults = (): SearchItem[] => {
    if (!searchQuery.trim()) return defaultSuggestions;
    
    const query = searchQuery.toLowerCase();
    const results: SearchItem[] = [];
    
    materials.forEach((m) => {
      if (m.title.toLowerCase().includes(query)) {
        results.push({
          id: m.id,
          title: m.title,
          subtitle: `${m.status === "ready" ? "已就绪" : m.status} · ${m.pageCount || 0} 页`,
          type: "material",
          icon: FileText,
          path: "/knowledge",
        });
      }
    });
    
    history.forEach((h) => {
      if (h.title.toLowerCase().includes(query) || h.mode.toLowerCase().includes(query)) {
        results.push({
          id: h.id,
          title: h.title,
          subtitle: `评分 ${h.score} · ${h.date}`,
          type: "training",
          icon: Target,
          path: "/history",
        });
      }
    });
    
    const knowledgeKeywords = ["实验", "设计", "方法", "算法", "模型", "数据", "分析"];
    knowledgeKeywords.forEach((kw) => {
      if (kw.includes(query) || query.includes(kw)) {
        results.push({
          id: `kw-${kw}`,
          title: `${kw}相关知识`,
          subtitle: "知识库 · RAG 检索",
          type: "knowledge",
          icon: BookOpen,
          path: "/knowledge",
        });
      }
    });
    
    navItems.forEach((item) => {
      if (item.label.toLowerCase().includes(query)) {
        results.push({
          id: `nav-${item.to}`,
          title: item.label,
          subtitle: `跳转到 ${item.label}`,
          type: "page",
          icon: item.icon,
          path: item.to,
        });
      }
    });
    
    return results.slice(0, 8);
  };

  const handleSearchSelect = (item: SearchItem) => {
    navigate(item.path);
    setSearchQuery("");
    setShowDropdown(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showDropdown) {
        if ((e.metaKey || e.ctrlKey) && e.key === "k") {
          e.preventDefault();
          searchRef.current?.focus();
          setShowDropdown(true);
        }
        return;
      }
      
      const results = getSearchResults();
      
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) => (i < results.length - 1 ? i + 1 : i));
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) => (i > 0 ? i - 1 : i));
          break;
        case "Enter":
          e.preventDefault();
          if (results[selectedIndex]) {
            handleSearchSelect(results[selectedIndex]);
          }
          break;
        case "Escape":
          setShowDropdown(false);
          break;
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showDropdown, selectedIndex]);

  const results = getSearchResults();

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
        <header className="h-16 px-8 flex items-center gap-4 bg-white/70 backdrop-blur border-b border-ink-100 relative z-50">
          <div>
            <div className="text-lg font-bold tracking-tight">{meta.title}</div>
            <div className="text-xs text-ink-400">{meta.sub}</div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div ref={searchContainerRef} className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink-50 border border-ink-100 text-xs w-72 focus-within:border-brand-300 focus-within:ring-1 focus-within:ring-brand-100 transition-all relative">
              <Search className="w-3.5 h-3.5 text-ink-400" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onFocus={() => setShowDropdown(true)}
                onClick={(e) => e.stopPropagation()}
                placeholder="搜索材料、知识点或训练记录…"
                className="flex-1 bg-transparent outline-none text-ink-700 placeholder:text-ink-400 text-xs"
              />
              <span className="text-[10px] px-1.5 py-0.5 bg-white rounded border border-ink-100 text-ink-400">
                ⌘K
              </span>
              
              {showDropdown && (
                <div
                  ref={dropdownRef}
                  className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-ink-100 shadow-xl z-[100] overflow-hidden"
                >
                  <div className="px-3 py-2 border-b border-ink-50">
                    <div className="text-[10px] font-semibold text-ink-400 tracking-widest">搜索结果</div>
                  </div>
                  <div className="max-h-[320px] overflow-y-auto">
                    {results.map((item, index) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSearchSelect(item)}
                          className={cls(
                            "w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-brand-50 transition-colors",
                            index === selectedIndex ? "bg-brand-50" : "",
                          )}
                        >
                          <div className={cls(
                            "w-7 h-7 rounded-md flex items-center justify-center",
                            item.type === "material" && "bg-rose-50 text-rose-500",
                            item.type === "training" && "bg-brand-50 text-brand-500",
                            item.type === "knowledge" && "bg-violet-50 text-violet-500",
                            item.type === "report" && "bg-emerald-50 text-emerald-500",
                            item.type === "page" && "bg-ink-50 text-ink-500",
                          )}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-ink-700 truncate">{item.title}</div>
                            <div className="text-[11px] text-ink-400">{item.subtitle}</div>
                          </div>
                          <Hash className="w-3 h-3 text-ink-300" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="px-3 py-2 border-t border-ink-50 flex items-center justify-between text-[10px] text-ink-400">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <span className="px-1.5 py-0.5 bg-ink-100 rounded">↑↓</span> 导航
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="px-1.5 py-0.5 bg-ink-100 rounded">↵</span> 选择
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="px-1.5 py-0.5 bg-ink-100 rounded">ESC</span> 关闭
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <Notifications />
            <div className="flex items-center gap-3 pl-3 border-l border-ink-200">
              <div className="flex flex-col items-end">
                <div className="text-xs font-medium text-ink-700">{user?.name || "学生"}</div>
                <div className="text-[10px] text-ink-400">{user?.email || ""}</div>
              </div>
              <button
                onClick={() => navigate("/profile")}
                className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-cyber-500 text-white text-xs flex items-center justify-center font-semibold hover:opacity-90 transition-opacity"
                title="个人首页"
              >
                <User className="w-4 h-4" />
              </button>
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
