import React, { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { CourseWork } from "../types";

interface Message {
  role: "user" | "ai";
  content: string;
}

interface AIHelperProps {
  coursework: CourseWork[];
}

export default function AIHelper({ coursework }: AIHelperProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", content: "Yo! I'm your StudyZ assistant. Stuck on homework or need a study plan? I got you. No cap, let's get those grades up! 🚀" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const context = coursework.length > 0 
        ? `The user has the following assignments: ${coursework.slice(0, 5).map(cw => cw.title).join(", ")}.`
        : "The user has no assignments currently synced.";

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userMessage, context })
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: "ai", content: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "ai", content: "My bad, something went wrong. Try again in a bit?" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-200px)] flex flex-col brutalist-border bg-zinc-950">
      <div className="p-4 border-b-2 border-white bg-white text-black flex items-center gap-2">
        <Sparkles size={20} />
        <h3 className="font-black italic uppercase">AI HOMEWORK HELPER</h3>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`w-8 h-8 shrink-0 flex items-center justify-center brutalist-border ${msg.role === "user" ? "bg-[#FF00FF]" : "bg-[#00FF00] text-black"}`}>
                  {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`p-4 brutalist-border ${msg.role === "user" ? "bg-zinc-800" : "bg-zinc-900"}`}>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-[#00FF00] text-black flex items-center justify-center brutalist-border">
                <Bot size={16} />
              </div>
              <div className="p-4 brutalist-border bg-zinc-900 flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-xs font-mono">COOKING...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t-2 border-white bg-zinc-900">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask anything... (e.g. explain photosynthesis like I'm 5)"
            className="flex-1 bg-black border-2 border-white p-3 font-mono text-sm focus:outline-none focus:border-[#00FF00]"
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="brutalist-button bg-[#00FF00] hover:bg-[#00DD00] disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
