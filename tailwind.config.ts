import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "var(--brand)",
        "brand-muted": "var(--brand-muted)",
        surface: "var(--surface)",
      },
    },
  },
  plugins: [],
};

export default config;
