import { useState, useRef, useEffect } from "react";
import { MessageCircle, Send, Sparkles, Mic, MicOff, X, Minus } from "lucide-react";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  mode: "professional" | "casual";
}

const professionalKeywords = [
  "功能", "操作", "数据库", "登录", "注册", "业务", "配置", "训练",
  "知识", "报告", "历史", "评委", "材料", "上传", "解析", "漏洞",
  "评估", "答辩", "API", "接口", "后端", "前端", "项目", "代码",
  "连接", "数据源", "yumanus", "MySQL", "账号", "密码", "权限",
  "路由", "页面", "导航", "搜索", "跳转", "状态", "管理", "设置"
];

const casualKeywords = [
  "心情", "开心", "难过", "郁闷", "烦恼", "吐槽", "唠嗑", "聊天",
  "生活", "今天", "周末", "吃饭", "睡觉", "玩", "追剧", "听歌",
  "安慰", "抱抱", "加油", "鼓励", "累", "压力", "焦虑", "迷茫",
  "你好", "嗨", "哈喽", "在吗", "忙吗", "无聊", "发呆", "摸鱼"
];

const professionalResponses = {
  default: "您好！我是 YuManus AI 智能助手，很高兴为您提供专业的功能咨询服务。请问您想了解哪些方面？",
  login: "**登录注册流程说明：**\n\n1. **注册**：点击登录页「立即注册」，填写邮箱、密码、姓名即可完成注册，密码采用 bcrypt 加密存储\n2. **登录**：输入邮箱密码后，系统验证身份并生成 JWT 令牌，有效期 7 天\n3. **认证机制**：后端使用 JWT 中间件验证请求合法性，未登录用户自动跳转登录页\n\n**数据库连接：**\n- 主库 yumanus：存储用户信息（student 表）、材料数据\n- 业务库 yumanus_biz：存储训练记录、对话数据、评估报告",
  features: "**平台功能概览：**\n\n1. **首页仪表盘**：实时显示训练统计、能力画像、快捷入口\n2. **模拟答辩**：多评委协同训练、实时漏洞检测、智能追问\n3. **知识库**：多模态文档解析、语义分块、RAG 可信检索\n4. **评估报告**：多维雷达图、漏洞热力图、改进建议\n5. **历史档案**：历次训练对比、能力成长曲线\n6. **评委配置**：自定义四类评委风格与追问力度\n7. **个人中心**：查看个人信息、扫码添加好友",
  database: "**数据库架构说明：**\n\n**认证库 (yumanus)：**\n- student：用户表（含密码 bcrypt 加密）\n- material：材料表\n- chunk：文档分块表\n- judge：评委表\n\n**业务库 (yumanus_biz)：**\n- training：训练会话表\n- dialog_turn：对话回合表\n- gap：漏洞检测表\n- report：评估报告表\n- suggestion：建议表\n\n**连接方式：** 使用 MySQL 连接池，支持多数据源路由，配置文件位于 .env",
  training: "**模拟答辩训练流程：**\n\n1. 选择训练模式（多评委 / 单评委）\n2. 上传或选择答辩材料\n3. AI 评委基于材料提出问题\n4. 用户输入回答\n5. 系统实时检测漏洞并追问\n6. 训练结束生成评估报告\n\n支持实时漏洞检测、多轮追问闭环、RAG 知识检索",
};

const casualResponses = {
  default: "你好呀～ 我是你的专属小助手！工作累了吗？来聊聊天放松一下吧～ ☕️",
  hello: "哈喽哈喽！看到你啦～ 今天心情怎么样呀？😊",
  sad: "抱抱你～ 难过的时候记得我一直在哦！说出来会好受一些的，我愿意当你的树洞～ 🫂",
  happy: "哇！太棒啦！听到你开心我也跟着开心起来了！🎉 快跟我分享一下是什么好事呀～",
  tired: "辛苦了辛苦了！工作学习确实不容易，适当休息一下吧～ 给自己泡杯茶，放松放松～ 🍵",
  anxiety: "别担心别担心～ 一切都会好起来的！你已经很棒了，慢慢来，相信自己可以的！💪",
  bored: "哈哈，无聊啦？那我们来聊点有趣的！你平时喜欢做什么呀？追剧？玩游戏？还是发呆？😜",
  thanks: "不客气呀～ 能帮到你我很开心！有什么需要随时找我哦～ 💕",
};

function detectMode(message: string): "professional" | "casual" {
  const lowerMsg = message.toLowerCase();
  
  const hasProKeyword = professionalKeywords.some(kw => lowerMsg.includes(kw));
  const hasCasualKeyword = casualKeywords.some(kw => lowerMsg.includes(kw));
  
  if (hasProKeyword && !hasCasualKeyword) return "professional";
  if (hasCasualKeyword && !hasProKeyword) return "casual";
  
  const proScore = professionalKeywords.filter(kw => lowerMsg.includes(kw)).length;
  const casualScore = casualKeywords.filter(kw => lowerMsg.includes(kw)).length;
  
  return proScore >= casualScore ? "professional" : "casual";
}

function generateResponse(message: string, mode: "professional" | "casual"): string {
  const lowerMsg = message.toLowerCase();
  
  if (mode === "professional") {
    if (lowerMsg.includes("登录") || lowerMsg.includes("注册")) {
      return professionalResponses.login;
    }
    if (lowerMsg.includes("功能") || lowerMsg.includes("页面")) {
      return professionalResponses.features;
    }
    if (lowerMsg.includes("数据库") || lowerMsg.includes("连接") || lowerMsg.includes("yumanus")) {
      return professionalResponses.database;
    }
    if (lowerMsg.includes("训练") || lowerMsg.includes("答辩")) {
      return professionalResponses.training;
    }
    return professionalResponses.default;
  } else {
    if (lowerMsg.includes("你好") || lowerMsg.includes("嗨") || lowerMsg.includes("哈喽") || lowerMsg.includes("在吗")) {
      return casualResponses.hello;
    }
    if (lowerMsg.includes("难过") || lowerMsg.includes("伤心") || lowerMsg.includes("郁闷") || lowerMsg.includes("哭")) {
      return casualResponses.sad;
    }
    if (lowerMsg.includes("开心") || lowerMsg.includes("高兴") || lowerMsg.includes("棒") || lowerMsg.includes("好")) {
      return casualResponses.happy;
    }
    if (lowerMsg.includes("累") || lowerMsg.includes("疲惫") || lowerMsg.includes("困")) {
      return casualResponses.tired;
    }
    if (lowerMsg.includes("焦虑") || lowerMsg.includes("担心") || lowerMsg.includes("害怕")) {
      return casualResponses.anxiety;
    }
    if (lowerMsg.includes("无聊") || lowerMsg.includes("没事")) {
      return casualResponses.bored;
    }
    if (lowerMsg.includes("谢谢") || lowerMsg.includes("感谢")) {
      return casualResponses.thanks;
    }
    return casualResponses.default;
  }
}

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "您好！我是 YuManus AI 智能助手，很高兴为您服务！请问有什么可以帮您的？",
      isUser: false,
      mode: "professional",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingText, setRecordingText] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const positionRef = useRef({ x: window.innerWidth - 80, y: window.innerHeight - 80 });
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isClickRef = useRef(true);
  const startPosRef = useRef({ x: 0, y: 0 });
  const chatRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "zh-CN";

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setRecordingText(transcript);
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("语音识别错误:", event.error);
        setIsRecording(false);
        setRecordingText("");
      };

      recognitionRef.current.onend = () => {
        if (isRecording && recognitionRef.current) {
          recognitionRef.current.start();
        }
      };

      return () => {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      };
    }
  }, [isRecording]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      setInputValue("您的浏览器不支持语音识别功能，请使用其他浏览器或手动输入。");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      if (recordingText.trim()) {
        setInputValue(recordingText);
      }
      setRecordingText("");
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
      setRecordingText("");
    }
  };

  const handleSend = () => {
    const content = inputValue.trim() || recordingText.trim();
    if (!content) return;

    const mode = detectMode(content);
    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      isUser: true,
      mode,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setRecordingText("");

    setTimeout(() => {
      const response = generateResponse(content, mode);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response,
        isUser: false,
        mode,
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 800);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMinimize = () => {
    setIsMinimized(true);
  };

  const handleRestore = () => {
    setIsMinimized(false);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) {
      return;
    }
    e.preventDefault();
    
    isClickRef.current = true;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffsetRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    } else {
      dragOffsetRef.current = {
        x: e.clientX - positionRef.current.x,
        y: e.clientY - positionRef.current.y,
      };
    }
    
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
  };

  const getChatPosition = () => {
    const { x, y } = positionRef.current;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const buttonWidth = 48;
    const chatWidth = 320;
    const chatHeight = 350;
    
    const isLeft = x < windowWidth / 2;
    const isTop = y < chatHeight + 60;
    
    let chatX = x;
    let chatY = y - chatHeight;
    
    if (!isLeft) {
      chatX = x + buttonWidth - chatWidth;
    }
    
    if (isTop) {
      chatY = y + buttonWidth + 8;
    }
    
    return { x: chatX, y: chatY, isLeft, isTop };
  };

  const handlePointerMove = (e: PointerEvent) => {
    const startPos = startPosRef.current;
    const distance = Math.sqrt(
      Math.pow(e.clientX - startPos.x, 2) + Math.pow(e.clientY - startPos.y, 2)
    );
    
    if (distance > 5) {
      isClickRef.current = false;
      setIsDragging(true);
    }
    
    if (!isDragging && !isClickRef.current) {
      setIsDragging(true);
    }
    
    const offset = dragOffsetRef.current;
    
    const maxX = window.innerWidth - 48;
    const maxY = window.innerHeight - 48;
    
    const newX = Math.max(0, Math.min(maxX, e.clientX - offset.x));
    const newY = Math.max(0, Math.min(maxY, e.clientY - offset.y));
    
    positionRef.current = { x: newX, y: newY };
    
    if (buttonRef.current) {
      buttonRef.current.style.transform = `translate(${newX}px, ${newY}px)`;
    }
    
    if (chatRef.current) {
      const chatPos = getChatPosition();
      chatRef.current.style.transform = `translate(${chatPos.x}px, ${chatPos.y}px)`;
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    document.removeEventListener("pointermove", handlePointerMove);
    document.removeEventListener("pointerup", handlePointerUp);
  };

  return (
    <>
      <button
        ref={buttonRef}
        onPointerDown={handlePointerDown}
        onClick={() => {
          if (!isClickRef.current) {
            isClickRef.current = true;
            return;
          }
          if (isOpen) {
            if (isMinimized) {
              handleRestore();
            } else {
              handleMinimize();
            }
          } else {
            setIsOpen(true);
          }
        }}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          transform: `translate(${positionRef.current.x}px, ${positionRef.current.y}px)`,
          zIndex: 100,
        }}
        className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-xl hover:shadow-2xl hover:scale-110 flex items-center justify-center select-none"
        title={isOpen && !isMinimized ? "最小化" : "打开 AI 助手"}
      >
        {isOpen && !isMinimized ? (
          <MessageCircle className="w-5 h-5" />
        ) : (
          <Sparkles className="w-5 h-5" />
        )}
      </button>

      {isOpen && !isMinimized && (
        <div
          ref={chatRef}
          onPointerDown={handlePointerDown}
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            transform: `translate(${getChatPosition().x}px, ${getChatPosition().y}px)`,
            zIndex: 99,
          }}
          className="w-80 bg-white rounded-2xl border border-ink-100 shadow-2xl overflow-hidden flex flex-col select-none"
        >
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-500 to-purple-600 text-white">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">AI 智能助手</div>
                <div className="text-[10px] opacity-80">专业咨询 · 闲聊陪伴</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleMinimize}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                title="最小化"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                title="关闭"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 h-64 overflow-y-auto p-3 space-y-3 bg-ink-50/30">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs ${
                    msg.isUser
                      ? "bg-brand-600 text-white rounded-tr-none"
                      : msg.mode === "professional"
                      ? "bg-white text-ink-700 rounded-tl-none border border-ink-100"
                      : "bg-gradient-to-r from-violet-50 to-purple-50 text-ink-700 rounded-tl-none border border-violet-100"
                  }`}
                >
                  {msg.content.split("\n").map((line, i) => (
                    <p
                      key={i}
                      className={`${line.startsWith("**") ? "font-semibold" : ""} ${
                        line.startsWith("- ") || line.match(/^\d+\./) ? "pl-2" : ""
                      }`}
                    >
                      {line.replace(/\*\*/g, "")}
                    </p>
                  ))}
                  {!msg.isUser && (
                    <div
                      className={`mt-1 text-[9px] opacity-60 ${
                        msg.mode === "professional" ? "text-ink-400" : "text-violet-500"
                      }`}
                    >
                      {msg.mode === "professional" ? "【专业咨询】" : "【闲聊陪伴】"}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-ink-100 bg-white">
            {isRecording && (
              <div className="mb-2 p-2 bg-rose-50 rounded-lg flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-xs text-rose-600">正在录音...</span>
                <span className="text-xs text-ink-400 flex-1 truncate">{recordingText}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleRecording}
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                  isRecording
                    ? "bg-rose-500 text-white animate-pulse"
                    : "bg-ink-100 text-ink-500 hover:bg-ink-200"
                }`}
                title={isRecording ? "停止录音" : "开始录音"}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入消息或点击麦克风..."
                className="flex-1 px-3 py-2.5 bg-ink-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-violet-200 transition-all"
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() && !recordingText.trim()}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  inputValue.trim() || recordingText.trim()
                    ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:opacity-90"
                    : "bg-ink-100 text-ink-300 cursor-not-allowed"
                }`}
                title="发送"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
