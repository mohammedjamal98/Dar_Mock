"use client";

// The digital booklet (الملزمة الرقمية) that opens with its course — the app's
// `features/booklets` (`by-course`, `BookletReaderFlow`). The printed booklet
// carries the scratch code; the same code that unlocks the course unlocks its
// digital copy, so access here is the course's access, never a separate buy.
//
// Reading progress (the page the learner stopped on) lives in a small
// sessionStorage store, seeded per demo mode like the other mock stores.

import { useSyncExternalStore } from "react";
import { useSession } from "@/lib/session";

export interface CourseBooklet {
  id: string;
  courseId: string;
  title: string;
  pages: number;
  editionLabel: string;
  /** Cover artwork; without one the cover is drawn from the course gradient. */
  cover?: string;
}

export const courseBooklets: CourseBooklet[] = [
  { id: "bk-math-calc", courseId: "c-math-calc", title: "ملزمة التفاضل والتكامل — السادس العلمي", pages: 164, editionLabel: "الطبعة الخامسة — 2025" },
  {
    id: "bk-phys-mech",
    courseId: "c-phys-mech",
    title: "كلاميات الفيزياء — الميكانيك",
    pages: 186,
    editionLabel: "الطبعة الثالثة — 2025",
    cover: "/images/products/physics-kalamiyat.png",
  },
  {
    id: "bk-chem-org",
    courseId: "c-chem-org",
    title: "أسرار الكيمياء — العضوية",
    pages: 142,
    editionLabel: "الطبعة الثانية — 2025",
    cover: "/images/products/chem-asrar.png",
  },
  {
    id: "bk-bio-cell",
    courseId: "c-bio-cell",
    title: "الأحياء — الخلية والوراثة",
    pages: 128,
    editionLabel: "الطبعة الأولى — 2025",
    cover: "/images/products/bio-maher.png",
  },
  {
    id: "bk-eng-gram",
    courseId: "c-eng-gram",
    title: "المنقذ في اللغة الإنكليزية — Grammar",
    pages: 96,
    editionLabel: "الطبعة الرابعة — 2025",
    cover: "/images/products/eng-almunqidh.png",
  },
];

export const bookletOfCourse = (courseId: string) => courseBooklets.find((b) => b.courseId === courseId);
export const getBooklet = (id: string) => courseBooklets.find((b) => b.id === id);
export const bookletHref = (b: CourseBooklet, page?: number) => `/booklet/${b.id}${page && page > 1 ? `?page=${page}` : ""}`;

// ── Reading progress ─────────────────────────────────────────────────────────

export interface ReadingState {
  /** The 1-based page the learner stopped on. */
  page: number;
  /** ms epoch of the last time the reader was open. */
  at: number;
}

type ModeKey = "guest" | "new" | "active";
type Store = Record<ModeKey, Record<string, ReadingState>>;

const STORAGE_KEY = "dar-mock-booklet-reading";
const HOUR = 3_600_000;

function initial(): Store {
  const now = Date.now();
  return {
    guest: {},
    new: {},
    // The returning learner is mid-way through physics and has opened maths.
    active: {
      "bk-phys-mech": { page: 42, at: now - 3 * HOUR },
      "bk-math-calc": { page: 9, at: now - 30 * HOUR },
    },
  };
}

let state: Store = initial();
let hydrated = false;
const listeners = new Set<() => void>();
const serverSnapshot = initial();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
}

function set(next: Store) {
  state = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  hydrate();
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Reading progress for the current demo mode, plus the reader's save. */
export function useBookletReading() {
  const { mode } = useSession();
  const s = useSyncExternalStore(
    subscribe,
    () => {
      hydrate();
      return state;
    },
    () => serverSnapshot,
  );
  const k: ModeKey = mode;
  const map = s[k] ?? {};
  return {
    readingOf: (bookletId: string): ReadingState | undefined => map[bookletId],
    saveReading: (bookletId: string, page: number) =>
      set({ ...state, [k]: { ...state[k], [bookletId]: { page, at: Date.now() } } }),
    /** The booklet read most recently, among the given ones. */
    lastRead: (candidates: CourseBooklet[]) =>
      candidates
        .filter((b) => map[b.id])
        .sort((a, b) => map[b.id].at - map[a.id].at)[0],
  };
}

export const readingPercent = (b: CourseBooklet, r?: ReadingState) => (r ? Math.round((r.page / b.pages) * 100) : 0);

export function lastReadLabel(r: ReadingState) {
  const hours = (Date.now() - r.at) / HOUR;
  if (hours < 1) return "قبل قليل";
  if (hours < 24) return `قبل ${Math.round(hours)} ساعة`;
  const days = Math.round(hours / 24);
  return days === 1 ? "أمس" : `قبل ${days} أيام`;
}
