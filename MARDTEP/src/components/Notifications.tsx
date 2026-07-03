import { useState } from "react";
import { Bell, X, Award, BookOpen, Target, TrendingUp, MessageSquare, CheckCircle } from "lucide-react";

interface Notification {
  id: string;
  type: "score" | "progress" | "question" | "system";
  title: string;
  content: string;
  time: string;
  read: boolean;
  icon: typeof Award;
  color: string;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "score",
    title: "模拟面试成绩出炉",
    content: "您的最新模拟面试获得了 85 分，表现优秀！评委评价：逻辑清晰，表达流畅，建议加强专业术语使用。",
    time: "10分钟前",
    read: false,
    icon: Award,
    color: "text-amber-500",
  },
  {
    id: "2",
    type: "progress",
    title: "学习进度更新",
    content: "本周已完成 3 次训练，累计训练时长 45 分钟。距离目标还差 1 次训练，加油！",
    time: "1小时前",
    read: false,
    icon: TrendingUp,
    color: "text-emerald-500",
  },
  {
    id: "3",
    type: "question",
    title: "新题型推送",
    content: "发现 5 道与您专业相关的新题型，涵盖数据结构、算法设计等领域，快去挑战吧！",
    time: "2小时前",
    read: false,
    icon: Target,
    color: "text-blue-500",
  },
  {
    id: "4",
    type: "system",
    title: "系统升级通知",
    content: "平台已完成升级，新增智能评委点评功能，支持语音实时反馈。",
    time: "3小时前",
    read: true,
    icon: MessageSquare,
    color: "text-violet-500",
  },
  {
    id: "5",
    type: "score",
    title: "面试成绩提醒",
    content: "您的模拟面试成绩已录入系统，排名第 12 位，超过 85% 的学员。",
    time: "昨天",
    read: true,
    icon: Award,
    color: "text-amber-500",
  },
  {
    id: "6",
    type: "progress",
    title: "知识库更新",
    content: "新增 20 篇专业文献，涵盖机器学习、深度学习等热门领域，已同步到您的知识库。",
    time: "昨天",
    read: true,
    icon: BookOpen,
    color: "text-cyan-500",
  },
];

export default function Notifications() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 rounded-lg bg-ink-50 hover:bg-ink-100 flex items-center justify-center text-ink-500 transition-colors"
        title="消息通知"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-12 w-80 bg-white rounded-xl border border-ink-100 shadow-xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-ink-100">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-ink-500" />
                <span className="font-semibold text-ink-700">消息通知</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 text-xs bg-rose-100 text-rose-600 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
              <button
                onClick={markAllAsRead}
                className="text-xs text-ink-400 hover:text-ink-600"
              >
                全部已读
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => markAsRead(notification.id)}
                  className={`px-4 py-3 cursor-pointer transition-colors border-b border-ink-50 last:border-b-0 ${
                    notification.read ? "hover:bg-ink-50" : "bg-ink-50/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        notification.read ? "bg-ink-100" : "bg-brand-50"
                      }`}
                    >
                      <notification.icon
                        className={`w-4 h-4 ${notification.color}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium ${
                            notification.read ? "text-ink-500" : "text-ink-700"
                          }`}
                        >
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-ink-400 mt-1 line-clamp-2">
                        {notification.content}
                      </p>
                      <span className="text-[10px] text-ink-300 mt-2 block">
                        {notification.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-ink-100">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full py-2 text-sm text-ink-500 hover:text-ink-700 hover:bg-ink-50 rounded-lg transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
