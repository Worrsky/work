import { useState, useEffect, useRef, useCallback } from "react";
import { Send, Volume2, VolumeX, Mic, MicOff, Sparkles, User, Loader2, Zap, Brain, Shield, MessageCircle } from "lucide-react";
import { cls, formatTime } from "../lib/utils";

interface Message {
  id: string;
  content: string;
  role: "user" | "agent";
  timestamp: number;
  isSpeaking: boolean;
}

export default function AgentChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "你好！我是 YuManus 智能助手，随时为你解答关于答辩训练的问题。请问有什么可以帮您的？",
      role: "agent",
      timestamp: Date.now(),
      isSpeaking: false,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(0);
  const [eyeBlink, setEyeBlink] = useState(false);
  const [glowIntensity, setGlowIntensity] = useState(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    speechRef.current = window.speechSynthesis;
    return () => {
      if (speechRef.current) {
        speechRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const animateMouth = () => {
      if (isSpeaking) {
        setMouthOpen(Math.random() * 0.8 + 0.2);
        setGlowIntensity(0.8 + Math.random() * 0.4);
      } else {
        setMouthOpen(0);
        setGlowIntensity(1);
      }
    };

    const interval = setInterval(animateMouth, isSpeaking ? 120 + Math.random() * 80 : 500);
    return () => clearInterval(interval);
  }, [isSpeaking]);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setEyeBlink(true);
      setTimeout(() => setEyeBlink(false), 150);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(blinkInterval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speakText = useCallback((text: string) => {
    if (!speechRef.current || isMuted) return;

    speechRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === prev.length - 1 && msg.role === "agent"
            ? { ...msg, isSpeaking: true }
            : msg
        )
      );
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === prev.length - 1 && msg.role === "agent"
            ? { ...msg, isSpeaking: false }
            : msg
        )
      );
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === prev.length - 1 && msg.role === "agent"
            ? { ...msg, isSpeaking: false }
            : msg
        )
      );
    };

    utteranceRef.current = utterance;
    speechRef.current.speak(utterance);
  }, [isMuted]);

  const stopSpeaking = useCallback(() => {
    if (speechRef.current) {
      speechRef.current.cancel();
    }
    setIsSpeaking(false);
    setMessages((prev) =>
      prev.map((msg) => ({ ...msg, isSpeaking: false }))
    );
  }, []);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      role: "user",
      timestamp: Date.now(),
      isSpeaking: false,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages.slice(-5).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();

      if (data.ok) {
        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: data.data.response,
          role: "agent",
          timestamp: Date.now(),
          isSpeaking: false,
        };

        setMessages((prev) => [...prev, agentMessage]);

        setTimeout(() => {
          speakText(data.data.response);
        }, 500);
      }
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "抱歉，我暂时无法回答您的问题，请稍后再试。",
        role: "agent",
        timestamp: Date.now(),
        isSpeaking: false,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      stopSpeaking();
    }
  };

  const handleSpeakLast = () => {
    const lastAgentMessage = [...messages].reverse().find((m) => m.role === "agent");
    if (lastAgentMessage) {
      speakText(lastAgentMessage.content);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-ink-50 via-white to-brand-50/30">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600 to-cyber-500 flex items-center justify-center shadow-glow">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink-800 tracking-tight">智能助手</h1>
            <p className="text-sm text-ink-400 mt-0.5">语音交互 · 智能问答 · 专业指导</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleMute}
            className={cls(
              "flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300",
              isMuted
                ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                : "border-brand-200 bg-white text-brand-600 hover:bg-brand-50 shadow-sm"
            )}
          >
            {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span className="text-sm font-medium">{isMuted ? "已静音" : "语音开"}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        <div className="w-80 shrink-0 flex flex-col items-center justify-center bg-gradient-to-br from-brand-600 via-cyber-600 to-cyan-500 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-cyan-300/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
          </div>
          
          <div className="relative mb-6 z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-full blur-xl" 
                 style={{ transform: `scale(${glowIntensity})`, transition: "transform 0.15s ease" }} />
            <div className="relative w-40 h-40 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
              <svg viewBox="0 0 100 100" className="w-36 h-36">
                <circle cx="50" cy="50" r="48" fill="#2563eb" />
                <ellipse cx="50" cy="50" rx="32" ry="30" fill="#f5deb3" />
                <circle cx="38" cy="42" r="7" fill="#000000" />
                <circle cx="62" cy="42" r="7" fill="#000000" />
                <ellipse cx="50" cy="58" rx={10 + mouthOpen * 6} ry={4 + mouthOpen * 4} fill="#dc143c" className="transition-all duration-100" />
              </svg>
            </div>
            {isSpeaking && (
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-end gap-1.5">
                <span className="w-2 h-4 bg-white/90 rounded-full animate-bounce" style={{ animationDelay: "0ms", animationDuration: "0.6s" }} />
                <span className="w-2 h-6 bg-white/90 rounded-full animate-bounce" style={{ animationDelay: "0.1s", animationDuration: "0.5s" }} />
                <span className="w-2 h-5 bg-white/90 rounded-full animate-bounce" style={{ animationDelay: "0.2s", animationDuration: "0.7s" }} />
                <span className="w-2 h-7 bg-white/90 rounded-full animate-bounce" style={{ animationDelay: "0.3s", animationDuration: "0.55s" }} />
                <span className="w-2 h-4 bg-white/90 rounded-full animate-bounce" style={{ animationDelay: "0.4s", animationDuration: "0.65s" }} />
              </div>
            )}
          </div>
          
          <div className="text-center z-10">
            <h3 className="text-xl font-bold text-white flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              YuManus 助手
            </h3>
            <p className="text-sm text-white/80 mt-1">智能答辩训练助手</p>
          </div>
          
          <div className="mt-6 flex items-center gap-4 z-10">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg backdrop-blur-sm">
              <Zap className="w-3.5 h-3.5 text-yellow-300" />
              <span className="text-xs text-white/90">智能问答</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg backdrop-blur-sm">
              <Shield className="w-3.5 h-3.5 text-green-300" />
              <span className="text-xs text-white/90">专业指导</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg backdrop-blur-sm">
              <MessageCircle className="w-3.5 h-3.5 text-blue-300" />
              <span className="text-xs text-white/90">语音交互</span>
            </div>
          </div>
          
          <div className="mt-4 flex items-center gap-2 z-10">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-white/80">在线</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-white/80 backdrop-blur-xl rounded-3xl border border-ink-100 shadow-xl overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cls(
                  "flex gap-4",
                  message.role === "user" ? "flex-row-reverse" : ""
                )}
              >
                <div
                  className={cls(
                    "w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105",
                    message.role === "user"
                      ? "bg-gradient-to-br from-brand-600 to-cyber-500 text-white shadow-lg shadow-brand-500/30"
                      : "bg-gradient-to-br from-brand-100 to-cyan-100 text-brand-600"
                  )}
                >
                  {message.role === "user" ? (
                    <User className="w-5 h-5" />
                  ) : (
                    <Brain className="w-5 h-5" />
                  )}
                </div>
                <div className="max-w-[75%]">
                  <div
                    className={cls(
                      "px-5 py-4 rounded-2xl relative",
                      message.role === "user"
                        ? "bg-gradient-to-br from-brand-600 to-brand-500 text-white rounded-tr-md shadow-lg shadow-brand-500/20"
                        : "bg-gradient-to-br from-ink-50 to-brand-50/50 text-ink-700 rounded-tl-md border border-ink-100"
                    )}
                  >
                    {message.role === "agent" && (
                      <div className="absolute -left-2 top-4 w-3 h-3 bg-gradient-to-br from-ink-50 to-brand-50/50 border-l border-b border-ink-100 rounded-bl-lg" />
                    )}
                    {message.role === "user" && (
                      <div className="absolute -right-2 top-4 w-3 h-3 bg-gradient-to-br from-brand-600 to-brand-500 rounded-br-lg" />
                    )}
                    {message.role === "agent" && message.isSpeaking && (
                      <div className="flex items-center gap-2 mb-2.5">
                        <Volume2 className="w-4 h-4 text-brand-500 animate-pulse" />
                        <span className="text-xs text-brand-600 font-medium">正在语音播报...</span>
                      </div>
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                  </div>
                  <div className={cls(
                    "mt-2 text-xs text-ink-400",
                    message.role === "user" ? "text-right" : "text-left"
                  )}>
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-100 to-cyan-100 text-brand-600 flex items-center justify-center shrink-0">
                  <Brain className="w-5 h-5" />
                </div>
                <div className="bg-gradient-to-br from-ink-50 to-brand-50/50 px-5 py-4 rounded-2xl rounded-tl-md border border-ink-100">
                  <div className="flex items-center gap-2">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-5 border-t border-ink-100 bg-white/50">
            <div className="flex items-end gap-3">
              <div className="flex-1 bg-white rounded-2xl border border-ink-200 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100 transition-all shadow-sm">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="输入您的问题，例如：如何进行模拟答辩？"
                  className="w-full px-5 py-3.5 bg-transparent text-sm text-ink-700 placeholder:text-ink-400 resize-none focus:outline-none"
                  rows={2}
                  style={{ maxHeight: "120px" }}
                />
              </div>
              <button
                onClick={handleSpeakLast}
                disabled={isSpeaking || !isMuted}
                className={cls(
                  "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300",
                  isSpeaking || !isMuted
                    ? "bg-ink-100 text-ink-300 cursor-not-allowed"
                    : "bg-gradient-to-br from-brand-100 to-cyan-100 text-brand-600 hover:from-brand-200 hover:to-cyan-200 hover:scale-105 shadow-md"
                )}
              >
                {isSpeaking ? (
                  <Volume2 className="w-5 h-5 animate-pulse" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className={cls(
                  "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300",
                  !inputValue.trim() || isLoading
                    ? "bg-ink-100 text-ink-300 cursor-not-allowed"
                    : "bg-gradient-to-br from-brand-600 to-cyber-500 text-white shadow-lg shadow-brand-500/30 hover:shadow-xl hover:scale-105"
                )}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
            <div className="mt-3 flex items-center gap-6">
              <span className="text-xs text-ink-400">
                按 <kbd className="px-2 py-1 bg-ink-100 rounded-lg text-[10px] font-medium">Enter</kbd> 发送
              </span>
              <span className="text-xs text-ink-400">
                支持语音播报，点击喇叭图标重播
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}