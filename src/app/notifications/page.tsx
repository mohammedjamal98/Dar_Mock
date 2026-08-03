"use client";

import { useState } from "react";
import { Award, Megaphone, Bell, Info, CheckCheck } from "lucide-react";
import { notifications as seed, type NotifKind } from "@/lib/mock";
import Header from "@/components/Header";

const kindMeta: Record<NotifKind, { icon: React.ReactNode; ring: string }> = {
  grade: { icon: <Award className="h-5 w-5" />, ring: "bg-emerald-50 text-emerald-600" },
  announcement: { icon: <Megaphone className="h-5 w-5" />, ring: "bg-brand-50 text-brand" },
  reminder: { icon: <Bell className="h-5 w-5" />, ring: "bg-amber-50 text-amber-600" },
  system: { icon: <Info className="h-5 w-5" />, ring: "bg-indigo-50 text-indigo-600" },
};

export default function NotificationsScreen() {
  const [items, setItems] = useState(seed);
  const markAll = () => setItems((prev) => prev.map((n) => ({ ...n, unread: false })));

  return (
    <div className="flex h-full flex-col bg-surface-muted">
      <Header
        title="الإشعارات"
        right={
          <button onClick={markAll} className="tap flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1.5 text-[12px] font-bold text-brand">
            <CheckCheck className="h-4 w-4" /> تعليم الكل
          </button>
        }
      />

      <div className="scroll-area flex-1">
        <div className="space-y-2 p-3">
          {items.map((n) => {
            const meta = kindMeta[n.kind];
            return (
              <div
                key={n.id}
                onClick={() => setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
                className={`tap flex gap-3 rounded-xl2 p-3.5 ${n.unread ? "bg-white shadow-card" : "bg-white/60"}`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${meta.ring}`}>
                  {meta.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="flex-1 truncate text-[13.5px] font-extrabold text-ink">{n.title}</p>
                    {n.unread && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />}
                  </div>
                  <p className="mt-0.5 text-[12.5px] font-medium leading-relaxed text-ink-soft">{n.body}</p>
                  <p className="mt-1 text-[11px] font-semibold text-ink-faint">{n.timeLabel}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
