import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // MKTZ Barce palette: deep navy, coral, grana and gold.
        navy: { DEFAULT: "#0B1638", 700: "#16244F", 50: "#EEF1F8" },
        coral: { DEFAULT: "#F18F72", 50: "#FDEEE9", 700: "#B5472E" },
        grana: { DEFAULT: "#8E1846", 50: "#FBEAF0" },
        gold: { DEFAULT: "#F2B705", 600: "#B58700", 50: "#FEF6DA" },
        mist: "#F5F6F8",
        line: "#E6E8EC",
        muted: "#6B7280",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: { card: "0 1px 2px rgba(11,22,56,.04), 0 8px 24px rgba(11,22,56,.06)" },
    },
  },
  plugins: [],
};

export default config;
