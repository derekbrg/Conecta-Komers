/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      black: "#000000",
      canvas: "rgb(var(--c-canvas) / <alpha-value>)",
      surface: "rgb(var(--c-surface) / <alpha-value>)",
      "surface-soft": "rgb(var(--c-surface-soft) / <alpha-value>)",
      ink: "rgb(var(--c-ink) / <alpha-value>)",
      "ink-2": "rgb(var(--c-ink-2) / <alpha-value>)",
      line: "rgb(var(--c-line) / 0.12)",
      violet: {
        DEFAULT: "rgb(var(--c-violet) / <alpha-value>)",
        strong: "rgb(var(--c-violet-strong) / <alpha-value>)",
        deep: "rgb(var(--c-violet-deep) / <alpha-value>)",
        soft: "rgb(var(--c-violet-soft) / <alpha-value>)",
      },
      action: {
        DEFAULT: "rgb(var(--c-action) / <alpha-value>)",
        hover: "rgb(var(--c-action-hover) / <alpha-value>)",
      },
      mint: {
        DEFAULT: "rgb(var(--c-mint) / <alpha-value>)",
        soft: "rgb(var(--c-mint-soft) / <alpha-value>)",
      },
      danger: "rgb(var(--c-danger) / <alpha-value>)",
      warning: "rgb(var(--c-warning) / <alpha-value>)",
    },
    fontFamily: {
      sans: [
        "Instrument Sans Variable",
        "Instrument Sans",
        "system-ui",
        "sans-serif",
      ],
      mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
    },
    fontSize: {
      display: ["2.5rem", { lineHeight: "2.75rem", letterSpacing: "-0.02em" }],
      title: ["1.5rem", { lineHeight: "1.875rem", letterSpacing: "-0.01em" }],
      lead: ["1.0625rem", { lineHeight: "1.625rem" }],
      body: ["1rem", { lineHeight: "1.5rem" }],
      meta: ["0.8125rem", { lineHeight: "1.125rem" }],
      code: ["0.8125rem", { lineHeight: "1.125rem" }],
    },
    borderRadius: {
      none: "0",
      input: "14px",
      card: "20px",
      sheet: "24px",
      action: "999px",
      pill: "999px",
    },
    extend: {
      boxShadow: {
        card: "0 1px 2px rgba(32,33,38,0.05), 0 10px 30px rgba(32,33,38,0.07)",
        lift: "0 2px 4px rgba(32,33,38,0.06), 0 16px 40px rgba(32,33,38,0.12)",
        overlay: "0 8px 24px rgba(32, 33, 38, 0.12)",
      },
    },
  },
  plugins: [],
};
