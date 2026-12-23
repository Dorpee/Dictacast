import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // MKTZ Barce palette: grana and coral only. "navy" is the deep grana used for
        // text and dark sections; "gold" is the coral accent (names kept to avoid churn).
        navy: { DEFAULT: "#3A0B1F", 700: "#55122F", 50: "#FBEAF0" },
        coral: { DEFAULT: "#F18F72", 50: "#FDEEE9", 700: "#B5472E" },
        grana: { DEFAULT: "#8E1846", 700: "#6E1236", 50: "#FBEAF0" },
        gold: { DEFAULT: "#F18F72", 600: "#B5472E", 50: "#FDEEE9" },
        mist: "#F5F6F8",
        line: "#E6E8EC",
        muted: "#6B7280",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: { card: "0 1px 2px rgba(58,11,31,.04), 0 8px 24px rgba(58,11,31,.06)" },
    },
  },
  plugins: [],
};

export default config;
