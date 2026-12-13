"use client";

import { useRouter } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { seedConversations, type ConversationStatus } from "@/lib/data/account";
import { useSession } from "@/lib/session";
import { AppScreen, useQueryParam } from "@/components/account/kit";

const statusBadge: Record<ConversationStatus, { label: string; cls: string }> = {
  open: { label: "مفتوحة", cls: "bg-gold-50 text-gold" },
  assigned: { label: "قيد المعالجة", cls: "bg-surface-sunken text-ink-soft" },
  closed: { label: "مغلقة", cls: "bg-surface-sunken text-ink-soft" },
};

/** ConversationsScreen — past support threads; opening one replaces the chat screen. */
export default function ConversationsScreen() {
  const router = useRouter();
  const current = useQueryParam("current");
  const { mode } = useSession();
  const conversations = mode === "active" ? seedConversations : [];

  return (
    <AppScreen title="محادثاتي مع الدعم">
      {conversations.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-16 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
            <MessageSquare className="h-7 w-7" />
          </div>
          <p className="text-[15px] font-extrabold text-ink">ما عندك محادثات سابقة</p>
          <p className="mt-1 text-[13px] font-medium text-ink-soft">اكتب رسالتك وراح يجاوبك أحد موظفي الدعم بأقرب وقت.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 px-4 pb-6 pt-4">
          {conversations.map((c) => {
            const isCurrent = c.id === current;
            const preview = (c.lastMessagePreview ?? "").trim();
            const badge = statusBadge[c.status];
            return (
              <button
                key={c.id}
                disabled={isCurrent}
                onClick={() => router.replace(`/chat?conversation=${c.id}`)}
                className={`flex flex-col rounded-xl2 bg-surface p-3.5 text-start shadow-card ${isCurrent ? "" : "tap"}`}
              >
                <span className="flex w-full items-center">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>
                    {badge.label}
                  </span>
                  {isCurrent && (
                    <span className="ms-2 inline-flex items-center rounded-full bg-success-50 px-2.5 py-1 text-[11px] font-bold text-success">
                      الحالية
                    </span>
                  )}
                  <span className="flex-1" />
                  {c.lastMessageDate && (
                    <span className="text-[11px] font-semibold leading-tight text-ink-faint">{c.lastMessageDate}</span>
                  )}
                </span>
                <span className="mt-2 line-clamp-2 text-[13px] font-medium leading-normal text-ink">{preview || "مرفق"}</span>
              </button>
            );
          })}
        </div>
      )}
    </AppScreen>
  );
}
