"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { courses, type Course } from "./mock";

interface EntitlementContextValue {
  /** Does the user have access to this course? (free, owned, purchased, or code-unlocked) */
  isEntitled: (course: Course) => boolean;
  /** Mark a course as accessible (after a correct access code or a purchase). */
  unlock: (courseId: string) => void;
}

const EntitlementContext = createContext<EntitlementContextValue | null>(null);

// Courses the user already owns when the app opens (paid-owned + started free).
const initialOwned = courses.filter((c) => c.entitled).map((c) => c.id);

export function EntitlementProvider({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set(initialOwned));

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
