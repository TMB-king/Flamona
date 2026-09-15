import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        "paper-2": "var(--paper-2)",
        "paper-3": "var(--paper-3)",
        surface: "var(--surface)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        ink: "var(--ink)",
        "ink-2": "var(--ink-2)",
        "ink-3": "var(--ink-3)",
        "ink-4": "var(--ink-4)",
        inv: "var(--inv)",
        good: "var(--good)",
        bad: "var(--bad)",
      },
      fontFamily: {
        display: ["var(--font-heading,var(--font-display))", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { sm: "3px", DEFAULT: "5px", lg: "8px", xl: "10px", "2xl": "14px" },
      boxShadow: {
        soft: "0 1px 2px rgba(11,11,12,.05), 0 8px 24px rgba(11,11,12,.07)",
        lift: "0 2px 4px rgba(11,11,12,.07), 0 18px 44px rgba(11,11,12,.13)",
      },
      letterSpacing: { tightest: "-.045em", label: ".16em" },
      maxWidth: { wrap: "1120px", tight: "760px" },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
      },
      animation: {
        "fade-up": "fade-up .7s cubic-bezier(.2,.7,.2,1) both",
        "fade-in": "fade-in .6s ease both",
        marquee: "marquee 38s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
