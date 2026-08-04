import type { Config } from "tailwindcss";

/**
 * Every colour resolves through a CSS variable holding space-separated RGB
 * channels, so `/<alpha>` modifiers keep working (`bg-surface/95`, `text-ink/60`).
 * Light and dark values live in globals.css — nothing here is theme-specific,
 * and no component needs a `dark:` prefix.
 */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // ── Brand ────────────────────────────────────────────────────────────
        // 400–900 are the identity red and are IDENTICAL in both themes, so
        // fills and gradients never drift. Only the tints (50–300) and the
        // DEFAULT accent shift, because those sit against the page.
        brand: {
          50: token("brand-50"),
          100: token("brand-100"),
          200: token("brand-200"),
          300: token("brand-300"),
          400: token("brand-400"),
          500: token("brand-500"),
          600: token("brand-600"),
          700: token("brand-700"),
          800: token("brand-800"),
          900: token("brand-900"),
          // `text-brand` / `border-brand` — the accent, lightened on dark so it
          // stays legible. Use `bg-brand-500` for fills, never `bg-brand`.
          DEFAULT: token("brand-accent"),
        },
        // Neutral tiles. Kept apart from `ink` so the charcoal category tiles
        // can go lighter on dark without dragging body text with them.
        slate: {
          400: token("slate-400"),
          500: token("slate-500"),
          600: token("slate-600"),
          700: token("slate-700"),
        },
        // Text.
        ink: {
          DEFAULT: token("ink"),
          soft: token("ink-soft"),
          faint: token("ink-faint"),
        },
        // Backgrounds.
        surface: {
          DEFAULT: token("surface"),
          muted: token("surface-muted"),
          sunken: token("surface-sunken"),
          // The high-contrast accent card ("continue learning", toasts).
          raised: token("surface-raised"),
        },
        /** Hairlines and neutral overlays — flips from black to white on dark. */
        line: token("line"),
        // ── Status ───────────────────────────────────────────────────────────
        success: {
          // Accent for text/icons — bright on dark, so never put white on it.
          DEFAULT: token("success"),
          50: token("success-50"),
          /** Background for white text — stays deep green in both themes. */
          fill: token("success-fill"),
        },
        gold: {
          DEFAULT: token("gold"),
          50: token("gold-50"),
          /** Background for white text — deep amber in both themes. */
          fill: token("gold-fill"),
        },
      },
      fontFamily: {
        sans: ["Cairo", "Tajawal", "system-ui", "Segoe UI", "Tahoma", "sans-serif"],
      },
      boxShadow: {
        // Alphas are variables too: a 4% black shadow disappears on a dark page,
        // so dark mode leans on a heavier drop plus the surface/page contrast.
        card: "0 1px 2px rgb(var(--shadow) / var(--shadow-a1)), 0 4px 16px rgb(var(--shadow) / var(--shadow-a2))",
        nav: "0 -1px 0 rgb(var(--shadow) / var(--shadow-a2))",
        frame: "0 30px 60px -20px rgba(20,21,24,0.45)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
