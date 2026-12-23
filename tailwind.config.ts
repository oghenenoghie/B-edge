import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink) / <alpha-value>)",
        gesso: "rgb(var(--gesso) / <alpha-value>)",
        ash: "rgb(var(--ash) / <alpha-value>)",
        gilt: "rgb(var(--gilt) / <alpha-value>)",
        line: "var(--line)",
        verdigris: "#17443D",
        chalk: "#F7F9F8",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        quiet: ["var(--font-quiet)"],
      },
      fontSize: {
        "display-xl": ["clamp(3rem, 8vw, 7rem)", { lineHeight: "1.05" }],
        "display-lg": ["clamp(2rem, 5vw, 4rem)", { lineHeight: "1.1" }],
        h2: ["clamp(1.5rem, 3vw, 2.25rem)", { lineHeight: "1.2" }],
        h3: ["1.25rem", { lineHeight: "1.3" }],
        lede: ["1.25rem", { lineHeight: "1.7" }],
        label: ["0.75rem", { letterSpacing: "0.18em", lineHeight: "1" }],
        placard: ["0.875rem", { lineHeight: "1.5" }],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
