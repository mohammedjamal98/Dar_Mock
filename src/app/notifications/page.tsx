"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BellOff,
  CheckCheck,
  ExternalLink,
  Info,
  Megaphone,
  Pin,
  Settings,
  Trash2,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { useSession } from "@/lib/session";
import {
  kindOf,
  relativeTimeLabel,
  type Announcement,
  type InboxNotification,
  type NotificationKind,
} from "@/lib/data/account";
import SignInGate from "@/components/SignInGate";
import { AppScreen, useQueryParam, useToast } from "@/components/account/kit";

type Tab = "inbox" | "announcements";

/**
 * Resolves a notification tap the way the app does: the deep link first
 * (`NotificationDeepLink.open`), then the trigger (`openNotificationTarget`).
 * Returns a mock route, "announcements" for the tab switch, or null when the
 * destination isn't built (the app's "هذي الشاشة قيد التجهيز" toast).
 */
function resolveTarget(n: InboxNotification): string | null {
  const link = n.deepLink?.trim() ?? "";
  if (link) {
    if (/^https?:\/\//.test(link)) return link;
    const [path, query = ""] = link.split("?");
    const seg = path.split("/").filter(Boolean);
    const target = seg[1];
    switch (seg[0]) {
      case "orders":
        return target ? `/orders/${target}` : "/orders";
      case "courses":
        return target ? `/course/${target}` : "/courses";
      case "question-banks":
        // Banks live inside courses now; a named paper still opens directly.
        return target ? `/bank/${target}` : "/learn";
      case "announcements":
        return "announcements";
      case "notifications":
        return "/notifications";
      case "account": {
        const id = seg[2];
        switch (seg[1]) {
          case "orders":
            return id ? `/orders/${id}` : "/orders";
          case "messages": {
            const conv = new URLSearchParams(query).get("conversation");
            return conv ? `/chat?conversation=${conv}` : "/chat";
          }
          case "subscriptions":
            return "/subscriptions";
          case "assignments":
            return id ? `/assessments/${id}` : "/learn";
          case "study-plan":
            return "/learn";
          case "devices":
            return "/devices";
        }
        break;
      }
    }
  }
  switch (n.trigger) {
    case "orderCreated":
    case "orderCancelled":
    case "orderStatusChanged":
      return "/orders";
    case "announcementPublished":
      return "announcements";
    case "newChatMessage":
      return "/chat";
    case "subscriptionExpired":
    case "subscriptionExpiringSoon":
    case "subscriptionActivated":
      return "/subscriptions";
    default:
      return null;
  }
}

/** NotificationsScreen — inbox + announcements tabs, mark-all, swipe to delete. */
export default function NotificationsScreen() {
  const router = useRouter();
  const initialTab = useQueryParam("tab");
  const {
    signedIn,
    inbox,
    announcements,
    inboxUnread,
    announcementUnread,
    markNotificationRead,
    markAllRead,
    deleteNotification,
    markAnnouncementRead,
  } = useSession();
  const { show, node } = useToast();
  const [tab, setTab] = useState<Tab>("inbox");

  useEffect(() => {
    if (initialTab === "announcements") setTab("announcements");
  }, [initialTab]);

  if (!signedIn) {
    return (
      <AppScreen title="الإشعارات">
        <SignInGate body="إشعارات الدروس والواجبات والطلبات تظهر هنا بعد تسجيل الدخول." />
      </AppScreen>
    );
  }

  const totalUnread = inboxUnread + announcementUnread;

  const onTap = (n: InboxNotification) => {
    markNotificationRead(n.id);
    const target = resolveTarget(n);
    if (target === "announcements") return setTab("announcements");
    if (target === null) return show("هذي الشاشة قيد التجهيز");
    if (/^https?:\/\//.test(target)) return void window.open(target, "_blank");
    router.push(target);
  };

  const label = (text: string, unread: number) => (unread > 0 ? `${text} (${unread})` : text);

  return (
    <AppScreen
      title="الإشعارات"
      scroll={false}
      right={
        <div className="flex items-center">
          {totalUnread > 0 && (
            <button
              onClick={markAllRead}
              className="tap flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1.5 text-[12px] font-bold leading-tight text-brand"
            >
              <CheckCheck className="h-[15px] w-[15px]" /> تعليم الكل
            </button>
          )}
          <button
            onClick={() => router.push("/notifications/preferences")}
            aria-label="إعدادات الإشعارات"
            className="tap ms-2 flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-ink-soft"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      }
    >
      <div className="flex gap-2 px-3 pb-1 pt-3">
        {(
          [
            ["inbox", label("الإشعارات", inboxUnread)],
            ["announcements", label("الإعلانات", announcementUnread)],
          ] as const
        ).map(([key, text]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`tap rounded-full px-3 py-1.5 text-[12.5px] font-bold leading-tight ${
              tab === key ? "bg-brand-500 text-white" : "bg-surface-muted text-ink-soft"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      <div className="scroll-area">
        {tab === "inbox" ? (
          inbox.length === 0 ? (
            <Empty icon={BellOff} title="ما عندك إشعارات" body="راح نخبرك هنا بكل جديد عن كورساتك وطلباتك." />
          ) : (
            <div className="flex flex-col gap-2 px-3 pb-6 pt-1">
              {inbox.map((n) => (
                <NotificationTile key={n.id} n={n} onTap={() => onTap(n)} onDelete={() => deleteNotification(n.id)} />
              ))}
            </div>
          )
        ) : announcements.length === 0 ? (
          <Empty icon={Megaphone} title="ما في إعلانات" body="أي إعلان جديد من إدارة دار العراجي راح يوصلك هنا." />
        ) : (
          <div className="flex flex-col gap-2 px-3 pb-6 pt-1">
            {announcements.map((a) => (
              <AnnouncementCard key={a.id} a={a} onDisplayed={() => markAnnouncementRead(a.id)} />
            ))}
          </div>
        )}
      </div>
      {node}
    </AppScreen>
  );
}

function Empty({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center px-8 py-16 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
        <Icon className="h-7 w-7" />
      </div>
      <p className="text-[15px] font-extrabold text-ink">{title}</p>
      <p className="mt-1 text-[13px] font-medium text-ink-soft">{body}</p>
    </div>
  );
}

const kindMeta: Record<NotificationKind, { icon: LucideIcon; cls: string }> = {
  grade: { icon: Award, cls: "bg-success-50 text-success" },
  announcement: { icon: Megaphone, cls: "bg-brand-50 text-brand" },
  reminder: { icon: Bell, cls: "bg-gold-50 text-gold" },
  system: { icon: Info, cls: "bg-brand-50 text-brand" },
};

/** NotificationTile — `Dismissible(endToStart)`: in RTL the tile drags rightwards to reveal delete. */
function NotificationTile({ n, onTap, onDelete }: { n: InboxNotification; onTap: () => void; onDelete: () => void }) {
  const unread = !n.isRead;
  const { icon: Icon, cls } = kindMeta[kindOf(n.trigger)];
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  const moved = useRef(false);

  const onDown = (e: React.PointerEvent) => {
    start.current = e.clientX;
    moved.current = false;
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (start.current === null) return;
    const d = Math.max(0, e.clientX - start.current);
    if (d > 6) moved.current = true;
    setDx(d);
  };
  const onUp = () => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    if (dx > 110) {
      setDx(400);
      setTimeout(onDelete, 180);
    } else setDx(0);
  };

  return (
    <div className="relative">
      {dx > 0 && (
        <div className="absolute inset-0 flex items-center justify-end rounded-xl2 bg-brand-500 pe-[22px] text-white">
          <span className="flex flex-col items-center">
            <Trash2 className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-bold leading-tight">حذف</span>
          </span>
        </div>
      )}
      <button
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onClick={() => !moved.current && onTap()}
        style={{ transform: `translateX(${dx}px)`, transition: dragging ? "none" : "transform .18s ease" }}
        className={`tap relative flex w-full touch-pan-y select-none items-start gap-3 rounded-xl2 p-3.5 text-start ${
          unread ? "bg-surface shadow-card" : "bg-surface/60"
        }`}
      >
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${cls}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center">
            <span className="flex-1 truncate text-[13.5px] font-extrabold text-ink">{n.title}</span>
            {unread && <span className="ms-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
          </span>
          {n.body && <span className="mt-0.5 block text-[12.5px] font-medium leading-[1.65] text-ink-soft">{n.body}</span>}
          <span className="mt-1 block text-[11px] font-semibold text-ink-faint">{relativeTimeLabel(n.minutesAgo)}</span>
        </span>
      </button>
    </div>
  );
}

/** AnnouncementCard — marks itself read once displayed (the dot stays for this visit). */
function AnnouncementCard({ a, onDisplayed }: { a: Announcement; onDisplayed: () => void }) {
  const [unread] = useState(!a.isRead);
  useEffect(() => {
    if (!a.isRead) onDisplayed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const urgent = a.priority === "urgent";
  const accent = urgent ? "bg-gold-50 text-gold" : "bg-brand-50 text-brand";
  const border = a.isPinned ? (urgent ? "border border-gold/35" : "border border-brand/35") : "";
  const hasChips = a.isPinned || a.priority !== "normal" || a.targetLabel;

  return (
    <div className={`rounded-xl2 p-3.5 ${unread ? "bg-surface shadow-card" : "bg-surface/60"} ${border}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
          <Megaphone className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center">
            <p className="line-clamp-2 flex-1 text-[14px] font-extrabold text-ink">{a.title}</p>
            {unread && <span className="ms-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
          </div>
          <p className="mt-0.5 text-[11px] font-semibold text-ink-faint">{relativeTimeLabel(a.minutesAgo)}</p>
        </div>
      </div>

      {hasChips && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {a.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-sunken px-2.5 py-1 text-[11px] font-bold text-ink-soft">
              <Pin className="h-3 w-3" /> مثبّت
            </span>
          )}
          {urgent ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-50 px-2.5 py-1 text-[11px] font-bold text-gold">
              <TriangleAlert className="h-3 w-3" /> عاجل
            </span>
          ) : a.priority === "important" ? (
            <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand">مهم</span>
          ) : null}
          {a.targetLabel && (
            <span className="inline-flex items-center rounded-full bg-surface-sunken px-2.5 py-1 text-[11px] font-bold text-ink-soft">
              {a.targetLabel}
            </span>
          )}
        </div>
      )}

      {a.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a.imageUrl} alt="" className="mt-3 h-[150px] w-full rounded-2xl bg-surface-sunken object-cover" />
      )}

      {a.body && <p className="mt-2.5 text-[12.5px] font-medium leading-[1.75] text-ink-soft">{a.body}</p>}

      {a.linkUrl && (
        <a
          href={a.linkUrl}
          target="_blank"
          rel="noreferrer"
          className="tap mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-brand"
        >
          <ExternalLink className="h-3.5 w-3.5" /> فتح الرابط
        </a>
      )}
    </div>
  );
}
