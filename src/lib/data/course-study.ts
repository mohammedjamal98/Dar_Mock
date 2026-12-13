"use client";

// "What belongs to this course" — the joins behind the course-centred Learn tab.
// Everything reads the live study store, so completing a session or handing in
// homework shows up on the course tabs, the Learn tab and the detail screens alike.

import { assessmentsFor, useStudyStore } from "./study-store";
import {
  bankPapers,
  getStudyPlan,
  sameDay,
  studyPlans,
  type CalendarSession,
  type Enrollment,
  type StudyAssessment,
} from "./study";

type Store = NonNullable<ReturnType<typeof useStudyStore>>;

export type CourseTab = "lessons" | "assessments" | "bank" | "schedule";
export const courseTabs: { id: CourseTab; label: string }[] = [
  { id: "lessons", label: "الدروس" },
  { id: "assessments", label: "الواجبات" },
  { id: "bank", label: "بنك الأسئلة" },
  { id: "schedule", label: "الجدول" },
];
export const courseTabHref = (courseId: string, tab: CourseTab) =>
  tab === "lessons" ? `/course/${courseId}` : `/course/${courseId}?tab=${tab}`;

/** A session carries no course of its own — it comes from its plan. */
export function courseIdOfEnrollment(e: Enrollment | undefined): string | undefined {
  return e ? getStudyPlan(e.planId)?.courseId : undefined;
}

export function courseIdOfSession(store: Store, s: CalendarSession): string | undefined {
  return courseIdOfEnrollment(store.enrollments.find((e) => e.id === s.enrollmentId));
}

export const courseAssessments = (store: Store | null, courseId: string): StudyAssessment[] =>
  assessmentsFor(store).filter((a) => a.courseId === courseId);

/** Still to hand in — the «مطلوب» state. */
export const pendingAssessments = (store: Store | null): StudyAssessment[] =>
  assessmentsFor(store).filter((a) => a.status === "draft");

export const coursePapers = (courseId: string) => bankPapers.filter((p) => p.linkedCourseIds.includes(courseId));

export const coursePlans = (courseId: string) => studyPlans.filter((p) => p.courseId === courseId);

export const courseEnrollments = (store: Store, courseId: string) =>
  store.enrollments.filter((e) => e.status === "active" && courseIdOfEnrollment(e) === courseId);

export const courseSessions = (store: Store, courseId: string) =>
  store.sessions.filter((s) => courseIdOfSession(store, s) === courseId);

/** Today's sessions still to do, across every course, earliest first. */
export function todaysSessions(store: Store, now = new Date()): CalendarSession[] {
  return store.sessions
    .filter((s) => s.status === "planned" && sameDay(s.scheduledAt, now))
    .sort((a, b) => +a.scheduledAt - +b.scheduledAt);
}

/** Href for an assessment row: graded work opens its result directly. */
export const assessmentHref = (a: StudyAssessment) =>
  a.status === "graded" ? `/assessments/${a.id}/result` : `/assessments/${a.id}`;
