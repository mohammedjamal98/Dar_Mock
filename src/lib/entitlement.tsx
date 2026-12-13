"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { findAccessCode, type AccessCode, type Course } from "./mock";
import { useSession } from "./session";
import {
  allCourses,
  couponErrors,
  extraCourses,
  flatLessons,
  REDEEM_EXPIRES_AT,
  seedSubscriptions,
  TODAY,
  type FlatLesson,
  type MySubscription,
} from "./data/learning";

/** What a successful redemption hands back (`CouponRedemptionModel`). */
export interface Redemption {
  code: string;
  label: string;
  courseIds: string[];
  /** yyyy/MM/dd, or undefined for a card with no expiry. */
  expiresAt?: string;
}

export type RedeemResult = { ok: true; usage: Redemption } | { ok: false; message: string };

interface EntitlementContextValue {
  /** Does the user have access to this course? (free, owned, or code-unlocked) */
  isEntitled: (course: Course) => boolean;
  /**
   * The server's `isAccessible` — what the Flutter app actually reads. A guest's
   * catalog carries none, so it is false for every course until sign-in.
   */
  isAccessible: (course: Course) => boolean;
  /** `lesson.isAccessible` — free courses and free previews open without a card. */
  isLessonAccessible: (f: FlatLesson) => boolean;
  /** Mark a course as accessible (after a correct access code). */
  unlock: (courseId: string) => void;
  /**
   * Redeem a code printed inside an original copy. Unlocks every course the code
   * covers and hands back the matched code, or null when it isn't recognised.
   */
  redeem: (raw: string) => AccessCode | null;
  /**
   * The scratch-card flow (`POST /coupon/redeem`) with the server's error copy.
   * Passing `courseId` narrows the card to that course, as the course page does.
   */
  redeemCard: (raw: string, courseId?: string) => RedeemResult;
  /** Courses the user actually owns — the "كورساتي" list. */
  myCourses: Course[];
  /** `GET /subscription/mine`. */
  subscriptions: MySubscription[];
  /** Any subscription currently live — drives the Learn hub's unlock prompt. */
  hasActiveAccess: boolean;
  /** Lesson completion, keyed by the stable lesson key (`lessonKey`). */
  isLessonDone: (key: string) => boolean;
  markLessonDone: (key: string) => void;
}

const EntitlementContext = createContext<EntitlementContextValue | null>(null);

// Courses the returning user already owns when the app opens.
const initialOwned = allCourses.filter((c) => c.entitled).map((c) => c.id);

const ownedFor = (mode: string) => new Set(mode === "active" ? initialOwned : []);

/** Lessons the returning learner has already finished (`progressPct === 100`). */
const doneFor = (mode: string) =>
  new Set(
    mode === "active"
      ? allCourses.flatMap((c) => flatLessons(c).filter((f) => f.lesson.progressPct >= 100).map((f) => f.key))
      : []
  );

const subsFor = (mode: string) => (mode === "active" ? seedSubscriptions : []);

/** The shared code table plus this slice's extra catalog rows. */
function lookupCode(raw: string): AccessCode | undefined {
  const hit = findAccessCode(raw);
  if (hit) return hit;
  const needle = raw.trim().replace(/\s+/g, "").toUpperCase();
  const extra = extraCourses.find((c) => c.accessCode === needle);
  return extra ? { code: extra.accessCode!, label: extra.title, courseIds: [extra.id] } : undefined;
}

export function EntitlementProvider({ children }: { children: React.ReactNode }) {
  const { mode } = useSession();
  const signedIn = mode !== "guest";
  const [unlocked, setUnlocked] = useState<Set<string>>(() => ownedFor(mode));
  const [done, setDone] = useState<Set<string>>(() => doneFor(mode));
  const [subs, setSubs] = useState<MySubscription[]>(() => subsFor(mode));

  // A guest or a first-time user starts with nothing unlocked; switching the
  // demo state resets what is owned.
  useEffect(() => {
    setUnlocked(ownedFor(mode));
    setDone(doneFor(mode));
    setSubs(subsFor(mode));
  }, [mode]);

  const value = useMemo<EntitlementContextValue>(() => {
    const isEntitled = (course: Course) => course.access === "free" || unlocked.has(course.id);
    const isAccessible = (course: Course) => signedIn && isEntitled(course);
    const grant = (ids: string[]) =>
      setUnlocked((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return next;
      });

    return {
      isEntitled,
      isAccessible,
      isLessonAccessible: (f) => f.course.access === "free" || f.lesson.isFree || isAccessible(f.course),
      unlock: (courseId) => grant([courseId]),
      redeem: (raw) => {
        const match = lookupCode(raw);
        if (!match) return null;
        grant(match.courseIds);
        return match;
      },
      redeemCard: (raw, courseId) => {
        const match = lookupCode(raw);
        if (!match) return { ok: false, message: couponErrors.notFound };
        if (courseId && !match.courseIds.includes(courseId)) return { ok: false, message: couponErrors.outsideScope };
        if (subs.some((s) => s.code === match.code)) return { ok: false, message: couponErrors.alreadyUsed };
        grant(match.courseIds);
        setSubs((prev) => [
          {
            id: `sub-${match.code}`,
            title: match.label,
            scope: match.courseIds.length > 1 ? "plan" : "course",
            status: "active",
            startsAt: TODAY,
            endsAt: REDEEM_EXPIRES_AT,
            daysRemaining: 365,
            courseIds: match.courseIds,
            code: match.code,
          },
          ...prev,
        ]);
        return {
          ok: true,
          usage: { code: match.code, label: match.label, courseIds: match.courseIds, expiresAt: REDEEM_EXPIRES_AT },
        };
      },
      myCourses: allCourses.filter((c) => unlocked.has(c.id)),
      subscriptions: subs,
      hasActiveAccess: subs.some((s) => s.status === "active"),
      isLessonDone: (key) => done.has(key),
      markLessonDone: (key) =>
        setDone((prev) => {
          if (prev.has(key)) return prev;
          const next = new Set(prev);
          next.add(key);
          return next;
        }),
    };
  }, [unlocked, done, subs, signedIn]);

  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

export function useEntitlement(): EntitlementContextValue {
  const ctx = useContext(EntitlementContext);
  if (!ctx) throw new Error("useEntitlement must be used within EntitlementProvider");
  return ctx;
}
