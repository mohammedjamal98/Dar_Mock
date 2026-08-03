"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { courses, type Course } from "./mock";
import { useSession } from "./session";

interface EntitlementContextValue {
  /** Does the user have access to this course? (free, owned, or code-unlocked) */
  isEntitled: (course: Course) => boolean;
  /** Mark a course as accessible (after a correct access code). */
  unlock: (courseId: string) => void;
  /** Courses the user actually owns — the "كورساتي" list. */
  myCourses: Course[];
}

const EntitlementContext = createContext<EntitlementContextValue | null>(null);

// Courses the returning user already owns when the app opens.
const initialOwned = courses.filter((c) => c.entitled).map((c) => c.id);

const ownedFor = (mode: string) => new Set(mode === "active" ? initialOwned : []);

export function EntitlementProvider({ children }: { children: React.ReactNode }) {
  const { mode } = useSession();
  const [unlocked, setUnlocked] = useState<Set<string>>(() => ownedFor(mode));

  // A guest or a first-time user starts with nothing unlocked; switching the
  // demo state resets what is owned.
  useEffect(() => setUnlocked(ownedFor(mode)), [mode]);

  const value = useMemo<EntitlementContextValue>(
    () => ({
      isEntitled: (course) => course.access === "free" || unlocked.has(course.id),
      unlock: (courseId) =>
        setUnlocked((prev) => {
          if (prev.has(courseId)) return prev;
          const next = new Set(prev);
          next.add(courseId);
          return next;
        }),
      myCourses: courses.filter((c) => unlocked.has(c.id)),
    }),
    [unlocked]
  );

  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

export function useEntitlement(): EntitlementContextValue {
  const ctx = useContext(EntitlementContext);
  if (!ctx) throw new Error("useEntitlement must be used within EntitlementProvider");
  return ctx;
}
