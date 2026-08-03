import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand — matches the storefront (#BA2027 primary / #7A161C dark)
        brand: {
          DEFAULT: "#BA2027",
          dark: "#7A161C",
          light: "#E8535A",
          50: "#FDF3F3",
          100: "#FBE4E5",
        },
        ink: {
          DEFAULT: "#141518",
          soft: "#5B6069",
          faint: "#9AA0AA",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F4F5F7",
          sunken: "#EDEEF1",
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
