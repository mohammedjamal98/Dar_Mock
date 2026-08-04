"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Headset } from "lucide-react";
import { chat as seed, type ChatMessage } from "@/lib/mock";
import Header from "@/components/Header";

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>(seed);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    setMessages((prev) => [...prev, { id: `m-${prev.length}`, from: "me", text: t, timeLabel: "الآن" }]);
    setText("");
    // Fake support auto-reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `m-${prev.length}`, from: "support", text: "شكراً لتواصلك 🙏 راح يجاوبك أحد موظفي الدعم بأقرب وقت.", timeLabel: "الآن" },
      ]);
    }, 900);
  };

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header
        title="الدعم الفني"
        subtitle="متصل الآن"
        right={
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-success-50 text-success">
            <Headset className="h-5 w-5" />
          </div>
        }
      />

      <div className="scroll-area flex-1">
        <div className="flex flex-col gap-2.5 p-4">
          <p className="mx-auto rounded-full bg-line/5 px-3 py-1 text-[11px] font-semibold text-ink-faint">اليوم</p>
          {messages.map((m) => {
            const me = m.from === "me";
            return (
              <div key={m.id} className={`flex ${me ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                    me ? "rounded-bl-md bg-brand-500 text-white" : "rounded-br-md bg-surface text-ink"
                  }`}
                >
                  <p className="text-[13.5px] font-medium leading-relaxed">{m.text}</p>
                  <p className={`mt-1 text-[10px] font-semibold ${me ? "text-white/70" : "text-ink-faint"}`}>
                    {m.timeLabel}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-line/5 bg-surface p-2.5">
        <div className="flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="اكتب رسالتك..."
            className="h-11 flex-1 rounded-full bg-surface-muted px-4 text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-faint"
          />
          <button
            onClick={send}
            disabled={!text.trim()}
            className="tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white disabled:opacity-40"
            aria-label="إرسال"
          >
            <Send className="h-5 w-5 -scale-x-100" />
          </button>
        </div>
      </div>
    </div>
  );
}
