"use client";

// A tiny cross-screen store for slice E. The study calendar, "my plans", the
// plan preview and the assessments list all read and write the same learner
// state, and the mock has no provider for it — so it lives in a module-level
// store that survives client-side navigation and re-seeds when the demo mode
// (guest / new / active) changes.

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSession, type AppMode } from "@/lib/session";
import {
  generateSessions,
  getStudyPlan,
  scoreQuiz,
  seedCalendar,
  studyAssessments,
  type CalendarSession,
  type Enrollment,
  type StudyAssessment,
  type SubmissionStatus,
} from "./study";

interface AssessmentOverride {
  status?: SubmissionStatus;
  photoCount?: number;
  /** A quiz scored in this session — questionId → optionId. */
  selections?: Record<string, string>;
}

interface StudyState {
  mode: AppMode | null;
  enrollments: Enrollment[];
  sessions: CalendarSession[];
  assessments: Record<string, AssessmentOverride>;
  /** A toast to show on the next screen (adopt → calendar). */
  pendingToast: string | null;
}

let state: StudyState = { mode: null, enrollments: [], sessions: [], assessments: {}, pendingToast: null };
const listeners = new Set<() => void>();

function set(next: Partial<StudyState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function seed(mode: AppMode) {
  const cal = mode === "active" ? seedCalendar() : { enrollments: [], sessions: [] };
  state = { mode, ...cal, assessments: {}, pendingToast: null };
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/**
 * Returns null until mounted: everything here is relative to "now", so
 * rendering it on the server would only produce a hydration mismatch.
 */
export function useStudyStore(): StudyState | null {
  const { mode } = useSession();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (mounted && state.mode !== mode) seed(mode);
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => state
  );
  return mounted ? snapshot : null;
}

// ── Assessments ──────────────────────────────────────────────────────────────

/** The learner's view of one assessment: seed data plus anything done this session. */
export function resolveAssessment(s: StudyState, a: StudyAssessment): StudyAssessment {
  // A first-time learner has opened nothing yet: every paper starts as a fresh draft.
  const base: StudyAssessment = s.mode === "active" ? a : { ...a, status: "draft", photoCount: 0, result: undefined, activityLabel: "الآن" };
  const o = s.assessments[a.id];
  if (!o) return base;
  const next = { ...base, ...(o.status && { status: o.status }), ...(o.photoCount !== undefined && { photoCount: o.photoCount }) };
  if (o.selections) {
    next.result = { score: scoreQuiz(a, o.selections).score, isAutoGraded: true, selections: o.selections };
    next.activityLabel = "الآن";
  }
  return next;
}

/** The "submission/mine" list — only what the learner has opened. */
export function assessmentsFor(s: StudyState | null): StudyAssessment[] {
  if (!s) return [];
  return studyAssessments
    .filter((a) => s.mode === "active" || s.assessments[a.id])
    .map((a) => resolveAssessment(s, a));
}

export function setAssessment(id: string, override: AssessmentOverride) {
  set({ assessments: { ...state.assessments, [id]: { ...state.assessments[id], ...override } } });
}

// ── Calendar ─────────────────────────────────────────────────────────────────

export function updateSession(id: string, patch: Partial<CalendarSession>) {
  set({ sessions: state.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
}

/** Adopting copies the plan's items onto the calendar. Returns the count. */
export function adoptPlan(planId: string, start: Date): number {
  const plan = getStudyPlan(planId);
  if (!plan) return 0;
  const existing = state.enrollments.find((e) => e.planId === planId && e.status === "active");
  if (existing) return -1; // alreadyEnrolled — not an error, just open the calendar
  const id = `en-${planId}-${state.enrollments.length + 1}`;
  const sessions = generateSessions(plan, id, start);
  set({
    enrollments: [{ id, planId, title: plan.title, startDate: start, status: "active" }, ...state.enrollments],
    sessions: [...state.sessions, ...sessions],
  });
  return sessions.length;
}

/** Leaving cancels the future sessions only; history stays. Returns the count. */
export function leavePlan(enrollmentId: string): number {
  const now = new Date();
  let cancelled = 0;
  const sessions = state.sessions.map((s) => {
    if (s.enrollmentId === enrollmentId && s.status === "planned" && s.scheduledAt >= now) {
      cancelled++;
      return { ...s, status: "cancelled" as const };
    }
    return s;
  });
  set({
    sessions,
    enrollments: state.enrollments.map((e) => (e.id === enrollmentId ? { ...e, status: "left" as const } : e)),
  });
  return cancelled;
}

export const isFollowing = (s: StudyState | null, planId: string) =>
  !!s?.enrollments.some((e) => e.planId === planId && e.status === "active");

export function setPendingToast(msg: string | null) {
  set({ pendingToast: msg });
}
