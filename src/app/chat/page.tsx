"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Camera, Clock, Headset, History, Images, Info, MessageCircle, Paperclip, RotateCw, Send, X } from "lucide-react";
import { useSession } from "@/lib/session";
import { seedConversations, seedThreads, type ChatMsg, type Conversation } from "@/lib/data/account";
import SignInGate from "@/components/SignInGate";
import { AppButton, AppScreen, useQueryParam } from "@/components/account/kit";

const MAX_ATTACHMENTS = 5;
const SAMPLE_IMAGES = [
  "/images/products/chem-asrar.png",
  "/images/products/bio-maher.png",
  "/images/products/eng-100.png",
  "/images/products/arabic-altaj.png",
];

interface Pending {
  id: string;
  body: string;
  images: string[];
  failed: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const nowClock = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const dayLabel = (offset: number) => {
  if (offset === 0) return "اليوم";
  if (offset === 1) return "أمس";
  const d = new Date(Date.now() - offset * 86_400_000);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
};

/** ChatScreen — the support thread with the composer pinned above the keyboard. */
export default function ChatScreen() {
  const router = useRouter();
  const requested = useQueryParam("conversation");
  const { signedIn, mode } = useSession();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [agentTyping, setAgentTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Bootstrap: the requested conversation, else the latest open one (returning user only).
  useEffect(() => {
    const list = mode === "active" ? seedConversations : [];
    const picked = list.find((c) => c.id === requested) ?? (requested ? null : list.find((c) => c.status !== "closed")) ?? null;
    setConversation(picked);
    setMessages(picked ? seedThreads[picked.id] ?? [] : []);
    setPending([]);
  }, [requested, mode]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, pending.length, agentTyping]);

  const subtitle = agentTyping
    ? "يكتب الآن..."
    : !conversation
      ? "متصل الآن"
      : conversation.status === "closed"
        ? "تم إغلاق المحادثة"
        : conversation.assignedToUserName ?? "بانتظار موظف الدعم";

  const deliver = (p: Pending) => {
    setPending((list) => list.filter((x) => x.id !== p.id));
    setMessages((list) => [
      ...list,
      {
        id: `m-${Date.now()}`,
        sender: "me",
        senderName: null,
        senderUserId: "me",
        body: p.body,
        time: nowClock(),
        dayOffset: 0,
        attachments: p.images.map((src, i) => ({ fileName: `photo-${i + 1}.jpg`, image: src })),
      },
    ]);
  };

  const attempt = (p: Pending) => {
    setTimeout(() => {
      // Demo: a message reading "fail" is refused, to show the retry row.
      if (p.body.trim() === "fail" && !p.failed) {
        setPending((list) => list.map((x) => (x.id === p.id ? { ...x, failed: true } : x)));
        return;
      }
      deliver(p);
      if (!conversation) {
        // The first message opens a conversation that waits for an agent.
        setConversation({
          id: "cv-new",
          status: "open",
          assignedToUserName: null,
          lastMessagePreview: p.body,
          lastMessageDate: null,
        });
        return;
      }
      if (conversation.assignedToUserName && conversation.status !== "closed") {
        setTimeout(() => setAgentTyping(true), 600);
        setTimeout(() => {
          setAgentTyping(false);
          setMessages((list) => [
            ...list,
            {
              id: `m-${Date.now()}-a`,
              sender: "agent",
              senderName: conversation.assignedToUserName,
              senderUserId: "agent",
              body: "شكراً لتواصلك 🙏 راح نراجع طلبك ونرد عليك بأقرب وقت.",
              time: nowClock(),
              dayOffset: 0,
            },
          ]);
        }, 2200);
      }
    }, 700);
  };

  const send = (body: string, images: string[]) => {
    const p: Pending = { id: `p-${Date.now()}`, body, images, failed: false };
    setPending((list) => [...list, p]);
    attempt(p);
  };

  const retry = (p: Pending) => {
    const again = { ...p, failed: false, body: p.body === "fail" ? "fail " : p.body };
    setPending((list) => list.map((x) => (x.id === p.id ? again : x)));
    attempt(again);
  };

  const isEmpty = messages.length === 0 && pending.length === 0;

  return (
    <AppScreen
      title="الدعم الفني"
      subtitle={subtitle}
      scroll={false}
      right={
        <div className="flex items-center gap-1">
          <button
            aria-label="محادثاتي مع الدعم"
            onClick={() => router.push(`/conversations${conversation ? `?current=${conversation.id}` : ""}`)}
            className="tap flex h-9 w-9 items-center justify-center text-ink"
          >
            <History className="h-[19px] w-[19px]" />
          </button>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-success-50 text-success">
            <Headset className="h-[19px] w-[19px]" />
          </span>
        </div>
      }
      footer={signedIn ? <Composer hasThread={!!conversation} onSend={send} /> : undefined}
    >
      {!signedIn ? (
        <div className="scroll-area flex flex-col">
          <SignInGate body="سجّل دخولك حتى تتواصل مع الدعم الفني وتتابع محادثاتك." />
        </div>
      ) : isEmpty ? (
        <div className="scroll-area flex flex-col justify-center">
          <div className="flex flex-col items-center px-8 py-16 text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
              <MessageCircle className="h-7 w-7" />
            </div>
            <p className="text-[15px] font-extrabold text-ink">ابدأ محادثة مع الدعم</p>
            <p className="mt-1 text-[13px] font-medium text-ink-soft">اكتب رسالتك وراح يجاوبك أحد موظفي الدعم بأقرب وقت.</p>
          </div>
        </div>
      ) : (
        <div ref={scrollRef} className="scroll-area">
          <Thread
            messages={messages}
            pending={pending}
            agentTyping={agentTyping}
            onRetry={retry}
            onDiscard={(p) => setPending((list) => list.filter((x) => x.id !== p.id))}
          />
        </div>
      )}
    </AppScreen>
  );
}

function Thread({
  messages,
  pending,
  agentTyping,
  onRetry,
  onDiscard,
}: {
  messages: ChatMsg[];
  pending: Pending[];
  agentTyping: boolean;
  onRetry: (p: Pending) => void;
  onDiscard: (p: Pending) => void;
}) {
  const rows: React.ReactNode[] = [];
  let lastDay: number | null = null;
  let lastSender: string | null = null;

  const dayFor = (offset: number) => {
    if (lastDay === null || offset !== lastDay) {
      rows.push(
        <div key={`d-${offset}-${rows.length}`} className="flex justify-center">
          <span className="my-1 rounded-full bg-line/5 px-3 py-1 text-[11px] font-semibold text-ink-faint">{dayLabel(offset)}</span>
        </div>
      );
      lastDay = offset;
      lastSender = null;
    }
  };

  for (const m of messages) {
    dayFor(m.dayOffset);
    if (m.sender === "system") {
      rows.push(
        <div key={m.id} className="flex justify-center">
          <span className="my-0.5 flex max-w-[86%] items-center gap-1.5 rounded-full bg-surface-sunken px-3 py-[7px]">
            <Info className="h-3 w-3 shrink-0 text-ink-soft" />
            <span className="text-center text-[11.5px] font-semibold leading-normal text-ink-soft">{m.body}</span>
          </span>
        </div>
      );
      lastSender = null;
      continue;
    }
    const mine = m.sender === "me";
    rows.push(<Bubble key={m.id} m={m} mine={mine} showSender={!mine && lastSender !== m.senderUserId} />);
    lastSender = m.senderUserId;
  }

  for (const p of pending) {
    dayFor(0);
    rows.push(<PendingBubble key={p.id} p={p} onRetry={() => onRetry(p)} onDiscard={p.failed ? () => onDiscard(p) : undefined} />);
    lastSender = null;
  }

  if (agentTyping) rows.push(<TypingBubble key="typing" />);

  return <div className="flex flex-col gap-2.5 p-4">{rows}</div>;
}

function Shell({
  mine,
  className,
  children,
  faded = false,
}: {
  mine: boolean;
  className: string;
  children: React.ReactNode;
  faded?: boolean;
}) {
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[78%] rounded-se-2xl rounded-ss-2xl px-3.5 py-2.5 shadow-card ${
          mine ? "rounded-ee-[6px] rounded-es-2xl" : "rounded-ee-2xl rounded-es-[6px]"
        } ${faded ? "opacity-65" : ""} ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

function Attachments({ items, onFill }: { items: { fileName: string; image?: string }[]; onFill: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((a, i) =>
        a.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={a.image} alt={a.fileName} className="h-[132px] w-[132px] rounded-xl bg-surface-sunken object-cover" />
        ) : (
          <span
            key={i}
            className={`flex max-w-[234px] items-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold ${
              onFill ? "bg-white/15 text-white" : "bg-ink/15 text-ink"
            }`}
          >
            <Paperclip className="h-3 w-3" />
            <span className="truncate">{a.fileName}</span>
          </span>
        )
      )}
    </div>
  );
}

function Bubble({ m, mine, showSender }: { m: ChatMsg; mine: boolean; showSender: boolean }) {
  if (m.deleted) {
    return (
      <Shell mine={mine} className="border border-line/5 bg-surface-muted">
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink-faint">
          <Ban className="h-[13px] w-[13px]" /> تم حذف هذه الرسالة
        </span>
      </Shell>
    );
  }
  return (
    <Shell mine={mine} className={mine ? "bg-brand-500 text-white" : "bg-surface text-ink"}>
      {showSender && !mine && m.senderName && (
        <p className="mb-1 text-[11.5px] font-extrabold leading-tight text-brand">{m.senderName}</p>
      )}
      {m.body && <p className="whitespace-pre-wrap text-[13.5px] font-medium leading-[1.7]">{m.body}</p>}
      {m.attachments && m.attachments.length > 0 && (
        <div className={m.body ? "mt-1.5" : ""}>
          <Attachments items={m.attachments} onFill={mine} />
        </div>
      )}
      <p className={`mt-1 flex gap-1 text-[10px] font-semibold leading-tight ${mine ? "text-white/70" : "text-ink-faint"}`}>
        <span dir="ltr">{m.time}</span>
        {m.edited && <span>معدّلة</span>}
      </p>
    </Shell>
  );
}

function PendingBubble({ p, onRetry, onDiscard }: { p: Pending; onRetry: () => void; onDiscard?: () => void }) {
  return (
    <Shell mine className="bg-brand-500 text-white" faded={!p.failed}>
      {p.body && <p className="whitespace-pre-wrap text-[13.5px] font-medium leading-[1.7]">{p.body}</p>}
      {p.images.length > 0 && (
        <div className={p.body ? "mt-1.5" : ""}>
          <Attachments items={p.images.map((src, i) => ({ fileName: `photo-${i + 1}.jpg`, image: src }))} onFill />
        </div>
      )}
      <div className="mt-1">
        {p.failed ? (
          <span className="flex items-center gap-3">
            <button onClick={onRetry} className="tap flex items-center gap-1 text-[10px] font-extrabold leading-tight text-white">
              <RotateCw className="h-[11px] w-[11px]" /> لم تُرسل — اضغط للإعادة
            </button>
            {onDiscard && (
              <button onClick={onDiscard} className="tap text-[10px] font-extrabold leading-tight text-white/70">
                حذف الرسالة
              </button>
            )}
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10px] font-semibold leading-tight text-white/70">
            <Clock className="h-[11px] w-[11px]" /> جاري الإرسال
          </span>
        )}
      </div>
    </Shell>
  );
}

function TypingBubble() {
  return (
    <div className="flex">
      <div className="flex gap-1 rounded-ee-2xl rounded-es-[6px] rounded-se-2xl rounded-ss-2xl bg-surface px-3.5 py-3 shadow-card">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint"
            style={{ animationDelay: `${i * 0.15}s`, animationDuration: "1.2s" }}
          />
        ))}
      </div>
    </div>
  );
}

/** ChatComposer — paperclip, pill field, send. Up to five photos per message. */
function Composer({ hasThread, onSend }: { hasThread: boolean; onSend: (body: string, images: string[]) => void }) {
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [askSource, setAskSource] = useState(false);

  // The server refuses an attachment-only first message.
  const needsBody = !hasThread;
  const canSend = text.trim().length > 0 || (images.length > 0 && !needsBody);
  const canAttach = images.length < MAX_ATTACHMENTS;
  const hint = notice ?? (needsBody && images.length > 0 && !text.trim() ? "اكتب رسالتك أول، بعدين تكدر ترفق الصور." : null);

  const attach = () => {
    setAskSource(false);
    if (images.length >= MAX_ATTACHMENTS) return setNotice("تقدر ترفق ٥ صور بالرسالة الوحدة.");
    setImages((list) => [...list, SAMPLE_IMAGES[list.length % SAMPLE_IMAGES.length]]);
    setNotice(null);
  };

  const send = () => {
    if (!canSend) return;
    onSend(text.trim(), images);
    setText("");
    setImages([]);
    setNotice(null);
  };

  return (
    <>
      <div className="border-t border-line/5 bg-surface p-2.5">
        {images.length > 0 && (
          <div className="no-scrollbar mb-2 flex h-[62px] gap-2 overflow-x-auto px-1 pt-1.5">
            {images.map((src, i) => (
              <div key={i} className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-[52px] w-[52px] rounded-xl bg-surface-muted object-cover" />
                <button
                  aria-label="إزالة"
                  onClick={() => {
                    setImages((list) => list.filter((_, j) => j !== i));
                    setNotice(null);
                  }}
                  className="tap absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-surface-raised text-white"
                >
                  <X className="h-[11px] w-[11px]" />
                </button>
              </div>
            ))}
          </div>
        )}
        {hint && <p className="mb-1.5 ps-1.5 text-[11px] font-semibold text-ink-soft">{hint}</p>}
        <div className="flex items-end gap-2">
          <button
            aria-label="إرفاق صورة"
            disabled={!canAttach}
            onClick={() => setAskSource(true)}
            className={`tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-soft ${
              canAttach ? "" : "opacity-40"
            }`}
          >
            <Paperclip className="h-[18px] w-[18px]" />
          </button>
          <div className="flex min-h-[44px] flex-1 items-center rounded-full bg-surface-muted">
            <textarea
              rows={1}
              value={text}
              maxLength={4000}
              onChange={(e) => {
                setText(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 4 * 20 + 20)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="اكتب رسالتك..."
              className="no-scrollbar max-h-[100px] w-full resize-none bg-transparent px-4 py-2.5 text-[13.5px] font-medium leading-normal text-ink outline-none placeholder:text-ink-faint"
            />
          </div>
          <button
            aria-label="إرسال"
            disabled={!canSend}
            onClick={send}
            className={`tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-card ${
              canSend ? "" : "opacity-40"
            }`}
          >
            <Send className="h-[19px] w-[19px] -scale-x-100" />
          </button>
        </div>
      </div>

      {askSource && (
        <div className="absolute inset-0 z-50 flex items-center justify-center">
          <button aria-label="إغلاق" onClick={() => setAskSource(false)} className="fade-in absolute inset-0 bg-black/45" />
          <div className="pop-in relative w-[300px] rounded-xl2 bg-surface p-4 shadow-card">
            <p className="text-[15px] font-extrabold text-ink">إرفاق صورة</p>
            <div className="mt-3 flex flex-col gap-2">
              <AppButton icon={Camera} onClick={attach}>
                التقاط صورة
              </AppButton>
              <AppButton icon={Images} variant="ghost" onClick={attach}>
                اختيار من المعرض
              </AppButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
