import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: "var(--theme-bg)",
          card: "var(--theme-card)",
          input: "var(--theme-input)",
          nav: "var(--theme-nav)",
          border: "var(--theme-border)",
          text: "var(--theme-text)",
          "text-sec": "var(--theme-text-sec)",
          "text-muted": "var(--theme-text-muted)",
          "overlay": "var(--theme-overlay)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
