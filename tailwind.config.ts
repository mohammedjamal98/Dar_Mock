import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ── Brand ────────────────────────────────────────────────────────────
        // One tonal ramp off the storefront red (#BA2027). Every decorative
        // surface in the app is a step on this ramp — no third-party hues.
        brand: {
          50: "#FDF3F3",
          100: "#FBE4E5",
          200: "#F5C7CA",
          300: "#EC9A9F",
          400: "#E8535A",
          500: "#BA2027",
          600: "#A11B21",
          700: "#7A161C",
          800: "#5A1015",
          900: "#3E0B0F",
          // `bg-brand` / `text-brand` — the 500 step. Deliberately the only
          // alias: everything else must name a numeric step so the ramp stays
          // the single source of truth.
          DEFAULT: "#BA2027",
        },
        // Charcoal — the second half of the identity (the print team's
        // primary-school tiles are this, not a colour).
        ink: {
          DEFAULT: "#141518",
          muted: "#3A3F49",
          soft: "#5B6069",
          faint: "#9AA0AA",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F4F5F7",
          sunken: "#EDEEF1",
        },
        // ── Status ───────────────────────────────────────────────────────────
        // Deliberately desaturated so they read as signals next to the red
        // rather than competing with it.
        success: {
          DEFAULT: "#0F7A57",
          soft: "#158F67",
          50: "#ECF6F2",
        },
        gold: {
          DEFAULT: "#B8801C",
          soft: "#D19A2B",
          50: "#FBF3E4",
        },
      },
      fontFamily: {
        sans: ["Cairo", "Tajawal", "system-ui", "Segoe UI", "Tahoma", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,21,24,0.04), 0 4px 16px rgba(20,21,24,0.06)",
        nav: "0 -1px 0 rgba(20,21,24,0.06)",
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
