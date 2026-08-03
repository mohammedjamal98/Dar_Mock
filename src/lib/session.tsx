"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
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

const STORAGE_KEY = "daralaraji-mock-mode";

/** The freshly-registered user — same identity, none of the history. */
const newUser: User = {
  ...seedUser,
  streakDays: 0,
  joinedLabel: "عضو منذ اليوم",
};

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
  unreadCount: number;
  /** Lesson to resume — only the returning user has one. */
  continueLesson: ReturnType<typeof seedContinueLesson>;
  /** Course progress, zeroed out for anyone without history. */
  progressOf: (course: Course) => number;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppMode>("active");

  // Restore the demo state after mount — the first render must match the
  // server-rendered "active" markup.
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as AppMode | null;
    if (stored === "guest" || stored === "new" || stored === "active") setModeState(stored);
  }, []);

  const setMode = (next: AppMode) => {
    setModeState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  const value = useMemo<SessionValue>(() => {
    const active = mode === "active";
    const notifications = active ? seedNotifications : [];
    return {
      mode,
      setMode,
      isGuest: mode === "guest",
      isNew: mode === "new",
      signedIn: mode !== "guest",
      profile: mode === "guest" ? null : active ? seedUser : newUser,
      streakDays: active ? seedUser.streakDays : 0,
      assessments: active ? seedAssessments : [],
      sessions: active ? seedSessions : [],
      notifications,
      orders: active ? seedOrders : [],
      cart: active ? initialCart : [],
      unreadCount: notifications.filter((n) => n.unread).length,
      continueLesson: active ? seedContinueLesson() : undefined,
      progressOf: (course) => (active ? courseProgress(course) : 0),
    };
  }, [mode]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
