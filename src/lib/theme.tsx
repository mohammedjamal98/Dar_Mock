"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeChoice = "light" | "dark" | "system";

export const themeLabels: Record<ThemeChoice, string> = {
  light: "فاتح",
  dark: "داكن",
  system: "حسب النظام",
};

const STORAGE_KEY = "dar-theme";

/**
 * Runs before paint (see layout.tsx) so the first frame is already the right
 * theme — otherwise a dark-mode user gets a white flash on every load.
 * Kept as a string because it has to be inlined into <head>.
 */
export const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY
)});document.documentElement.setAttribute("data-theme",t==="light"||t==="dark"?t:"system")}catch(e){document.documentElement.setAttribute("data-theme","system")}})()`;

interface ThemeCtx {
  /** What the user picked — may be "system". */
  choice: ThemeChoice;
  /** What is actually on screen right now. */
  resolved: "light" | "dark";
  setChoice: (c: ThemeChoice) => void;
  /** Flips between light and dark, resolving "system" first. */
  toggle: () => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

const systemPrefersDark = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Always start at "system" so server and first client render agree; the real
  // choice is read from storage in the effect below (the inline bootstrap has
  // already put the right attribute on <html>, so nothing visibly changes).
  const [choice, setChoiceState] = useState<ThemeChoice>("system");
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") setChoiceState(stored);
    setSystemDark(systemPrefersDark());
  }, []);

  // Keep "system" live if the OS flips while the app is open.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", choice);
    if (choice === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  }, [choice]);

  const resolved: "light" | "dark" = choice === "system" ? (systemDark ? "dark" : "light") : choice;

  const setChoice = useCallback((c: ThemeChoice) => setChoiceState(c), []);
  const toggle = useCallback(
    () => setChoiceState(resolved === "dark" ? "light" : "dark"),
    [resolved]
  );

  return <Ctx.Provider value={{ choice, resolved, setChoice, toggle }}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
