"use client";

import { Sun, Moon, Check, SunMoon } from "lucide-react";
import { useTheme, themeLabels, type ThemeChoice } from "@/lib/theme";

/** Icon button in the home top bar — flips straight between light and dark. */
export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const goingDark = resolved === "light";
  return (
    <button
      onClick={toggle}
      aria-label={goingDark ? "الوضع الداكن" : "الوضع الفاتح"}
      className="tap flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink shadow-card"
    >
      {goingDark ? <Moon className="h-[19px] w-[19px]" /> : <Sun className="h-[19px] w-[19px]" />}
    </button>
  );
}

const hints: Record<ThemeChoice, string> = {
  light: "خلفية بيضاء طول الوقت",
  dark: "خلفية داكنة تريّح العين بالليل",
  system: "يتبع إعدادات جهازك تلقائياً",
};

const icons: Record<ThemeChoice, React.ReactNode> = {
  light: <Sun className="h-4 w-4" />,
  dark: <Moon className="h-4 w-4" />,
  system: <SunMoon className="h-4 w-4" />,
};

/** Full three-way picker for the profile screen. */
export function ThemeSwitcher() {
  const { choice, resolved, setChoice } = useTheme();
  return (
    <div className="overflow-hidden rounded-xl2 bg-surface shadow-card">
      <div className="flex items-center gap-2 px-4 pb-1 pt-3.5">
        {resolved === "dark" ? <Moon className="h-4 w-4 text-brand" /> : <Sun className="h-4 w-4 text-brand" />}
        <p className="flex-1 text-[13px] font-extrabold text-ink">المظهر</p>
        <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-[10.5px] font-bold text-ink-faint">
          {resolved === "dark" ? "داكن" : "فاتح"}
        </span>
      </div>
      <p className="px-4 pb-2 text-[11.5px] font-medium text-ink-faint">اختر مظهر التطبيق.</p>
      <div className="p-2 pt-0">
        {(Object.keys(themeLabels) as ThemeChoice[]).map((c) => (
          <button
            key={c}
            onClick={() => setChoice(c)}
            className={`tap flex w-full items-center gap-3 rounded-2xl p-3 text-right ${choice === c ? "bg-brand-50" : ""}`}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                choice === c ? "border-brand bg-brand-500 text-white" : "border-line/20"
              }`}
            >
              {choice === c && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`flex items-center gap-1.5 text-[13px] font-extrabold ${
                  choice === c ? "text-brand" : "text-ink"
                }`}
              >
                {icons[c]}
                {themeLabels[c]}
              </span>
              <span className="block text-[11px] font-medium text-ink-soft">{hints[c]}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
