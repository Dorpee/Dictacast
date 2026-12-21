import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0F1E3D", 700: "#1B2D54", 50: "#EEF1F7" },
        gold: { DEFAULT: "#C9A96A", 600: "#A88A4D", 50: "#F8F3E9" },
        mist: "#F5F6F8",
        line: "#E6E8EC",
        muted: "#6B7280",
      },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      borderRadius: { "4xl": "2rem" },
      boxShadow: { card: "0 1px 2px rgba(15,30,61,.04), 0 8px 24px rgba(15,30,61,.06)" },
    },
  },
  plugins: [],
};

export default config;
