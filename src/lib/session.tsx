"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  user as seedUser,
  assessments as seedAssessments,
  sessions as seedSessions,
  notifications as seedNotifications,
  orders as seedOrders,
  initialCart,
  continueLesson as seedContinueLesson,
  courseProgress,
  type Assessment,
  type Course,
  type Notification,
  type Order,
  type OrderLine,
  type StudySession,
  type User,
} from "./mock";
import {
  seedAccount,
  newAccount,
  seedInbox,
  seedAnnouncements,
  getStageOption,
  localIraqiPhone,
  type AccountProfile,
  type Announcement,
  type InboxNotification,
} from "./data/account";

/**
 * The three states the mock can demo:
 * - guest  → browsing without an account
 * - new    → signed in for the first time; no history yet
 * - active → the returning user with seeded data (the original design)
 */
export type AppMode = "guest" | "new" | "active";

export const modeLabels: Record<AppMode, string> = {
  guest: "ضيف",
  new: "أول تسجيل دخول",
  active: "مستخدم نشط",
};

/**
 * Backend-decided switches the Flutter app reads from ABP's client
 * configuration (`AppSettings`). The mock exposes them as demo toggles.
 */
export interface DemoSettings {
  /** `App.Auth.LoginMode` — one form or the other, never both. */
  loginMode: "otp" | "password";
  /** `App.Storefront.SupportChatEnabled` — off shows the WhatsApp row instead. */
  supportChatEnabled: boolean;
  /** `App.Auth.AllowEmailPasswordReset`. */
  allowEmailPasswordReset: boolean;
  /** Analytics consent (profile → "تحسين التطبيق"). */
  analyticsConsent: boolean;
}

const defaultSettings: DemoSettings = {
  loginMode: "otp",
  supportChatEnabled: true,
  allowEmailPasswordReset: false,
  analyticsConsent: true,
};

const STORAGE_KEY = "daralaraji-mock-mode";
const SETTINGS_KEY = "daralaraji-mock-settings";
const ACCOUNT_KEY = "daralaraji-mock-account";

/** The freshly-registered user — same identity, none of the history. */
const newUser: User = {
  ...seedUser,
  streakDays: 0,
  joinedLabel: "عضو منذ اليوم",
};

interface SignInOptions {
  isNew?: boolean;
  phone?: string;
  fullName?: string;
  provinceName?: string;
  stageId?: string | null;
}

interface SessionValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  isGuest: boolean;
  /** Signed in, but with no history yet. */
  isNew: boolean;
  signedIn: boolean;
  /** null while browsing as a guest. */
  profile: User | null;
  streakDays: number;
  assessments: Assessment[];
  sessions: StudySession[];
  notifications: Notification[];
  orders: Order[];
  cart: OrderLine[];
  /** Total unread (inbox + announcements) — the bell's badge. */
  unreadCount: number;
  /** Lesson to resume — only the returning user has one. */
  continueLesson: ReturnType<typeof seedContinueLesson>;
  /** Course progress, zeroed out for anyone without history. */
  progressOf: (course: Course) => number;

  // ── Account slice ──────────────────────────────────────────────────────────
  settings: DemoSettings;
  setSetting: <K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => void;
  /** The editable customer profile; null for a guest. */
  account: AccountProfile | null;
  updateAccount: (patch: Partial<AccountProfile>) => void;
  /** Signs in; `isNew` lands in the first-login state with the details just collected. */
  signIn: (opts?: SignInOptions) => void;
  signOut: () => void;
  inbox: InboxNotification[];
  announcements: Announcement[];
  inboxUnread: number;
  announcementUnread: number;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  deleteNotification: (id: string) => void;
  markAnnouncementRead: (id: string) => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppMode>("active");
  const [settings, setSettings] = useState<DemoSettings>(defaultSettings);
  const [accountOverride, setAccountOverride] = useState<AccountProfile | null>(null);
  const [inbox, setInbox] = useState<InboxNotification[]>(seedInbox);
  const [announcements, setAnnouncements] = useState<Announcement[]>(seedAnnouncements);

  // Restore the demo state after mount — the first render must match the
  // server-rendered "active" markup.
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as AppMode | null;
    if (stored === "guest" || stored === "new" || stored === "active") {
      setModeState(stored);
      setInbox(stored === "active" ? seedInbox : []);
    }
    try {
      const s = window.localStorage.getItem(SETTINGS_KEY);
      if (s) setSettings({ ...defaultSettings, ...JSON.parse(s) });
      const a = window.localStorage.getItem(ACCOUNT_KEY);
      if (a) setAccountOverride(JSON.parse(a));
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const setMode = useCallback((next: AppMode) => {
    setModeState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    // Switching the demo state drops edits made under the previous one.
    setAccountOverride(null);
    window.localStorage.removeItem(ACCOUNT_KEY);
    setInbox(next === "active" ? seedInbox : []);
    setAnnouncements(seedAnnouncements);
  }, []);

  const setSetting = useCallback(<K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const baseAccount = mode === "guest" ? null : mode === "active" ? seedAccount : newAccount;
  const account = mode === "guest" ? null : accountOverride ?? baseAccount;

  const updateAccount = useCallback(
    (patch: Partial<AccountProfile>) => {
      setAccountOverride((prev) => {
        const next = { ...(prev ?? baseAccount ?? seedAccount), ...patch };
        window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(next));
        return next;
      });
    },
    [baseAccount]
  );

  const signIn = useCallback(
    (opts?: SignInOptions) => {
      setMode(opts?.isNew ? "new" : "active");
      if (opts?.isNew) {
        const created: AccountProfile = {
          ...newAccount,
          phone: opts.phone ?? newAccount.phone,
          fullName: opts.fullName?.trim() || newAccount.fullName,
          provinceName: opts.provinceName ?? newAccount.provinceName,
          educationalStageId: opts.stageId ?? null,
        };
        setAccountOverride(created);
        window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(created));
      }
    },
    [setMode]
  );

  const signOut = useCallback(() => setMode("guest"), [setMode]);

  const markNotificationRead = useCallback(
    (id: string) => setInbox((list) => list.map((n) => (n.id === id ? { ...n, isRead: true } : n))),
    []
  );
  const markAllRead = useCallback(() => {
    setInbox((list) => list.map((n) => ({ ...n, isRead: true })));
    setAnnouncements((list) => list.map((a) => ({ ...a, isRead: true })));
  }, []);
  const deleteNotification = useCallback((id: string) => setInbox((list) => list.filter((n) => n.id !== id)), []);
  const markAnnouncementRead = useCallback(
    (id: string) => setAnnouncements((list) => list.map((a) => (a.id === id ? { ...a, isRead: true } : a))),
    []
  );

  const value = useMemo<SessionValue>(() => {
    const active = mode === "active";
    const guest = mode === "guest";
    const notifications = active ? seedNotifications : [];
    const inboxUnread = guest ? 0 : inbox.filter((n) => !n.isRead).length;
    const announcementUnread = guest ? 0 : announcements.filter((a) => !a.isRead).length;

    const baseUser = guest ? null : active ? seedUser : newUser;
    const profile: User | null =
      baseUser && account
        ? {
            ...baseUser,
            name: account.fullName,
            initial: account.fullName.trim().slice(0, 1) || baseUser.initial,
            phone: localIraqiPhone(account.phone) || baseUser.phone,
            stageLabel: getStageOption(account.educationalStageId)?.name ?? baseUser.stageLabel,
          }
        : baseUser;

    return {
      mode,
      setMode,
      isGuest: guest,
      isNew: mode === "new",
      signedIn: !guest,
      profile,
      streakDays: active ? seedUser.streakDays : 0,
      assessments: active ? seedAssessments : [],
      sessions: active ? seedSessions : [],
      notifications,
      orders: active ? seedOrders : [],
      cart: active ? initialCart : [],
      unreadCount: inboxUnread + announcementUnread,
      continueLesson: active ? seedContinueLesson() : undefined,
      progressOf: (course) => (active ? courseProgress(course) : 0),

      settings,
      setSetting,
      account,
      updateAccount,
      signIn,
      signOut,
      inbox: guest ? [] : inbox,
      announcements: guest ? [] : announcements,
      inboxUnread,
      announcementUnread,
      markNotificationRead,
      markAllRead,
      deleteNotification,
      markAnnouncementRead,
    };
  }, [
    mode,
    setMode,
    settings,
    setSetting,
    account,
    updateAccount,
    signIn,
    signOut,
    inbox,
    announcements,
    markNotificationRead,
    markAllRead,
    deleteNotification,
    markAnnouncementRead,
  ]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
