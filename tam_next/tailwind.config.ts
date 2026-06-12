import type { Config } from "tailwindcss";


const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "scrollbar-track": "#f1f1f1", // Example track color
        "scrollbar-thumb": "#888", // Example thumb color
        "scrollbar-thumb-hover": "#555", // Example hover state thumb color,
        "torus-bg": "var(--torus-bg)",
        "torus-bg-card": "var(--torus-bg-card)",
        "torus-text": "var(--torus-text)",
        "torus-border": "var(--torus-border)",
        "torus-border-line": "var(--torus-border-line)",
        "torus-clip-path-text": "var(--torus-clip-path-text)",
        "torus-text-opacity-15": "var(--torus-text-opacity-15)",
        "torus-text-opacity-35": "var(--torus-text-opacity-35)",
        "torus-text-opacity-50": "var(--torus-text-opacity-50)",
        "torus-opacity": "var(--torus-opacity)",
        "torus-profile-color": "var(--torus-profile-color)",
        "torus-accent-color": "var(--torus-accent-color)",
        "torus-accent-text-color": "var(--torus-accent-text-color)",
      },
      fontSize: {
        "torus-text-xs": "var(--torus-text-xs)",
        "torus-text-sm": "var(--torus-text-sm)",
        "torus-text-md": "var(--torus-text-md)",
        "torus-text-lg": "var(--torus-text-lg)",
        "torus-text-xl": "var(--torus-text-xl)",
        "torus-text-2xl": "var(--torus-text-2xl)",
        "torus-text-3xl": "var(--torus-text-3xl)",
      }
    },
  },
  plugins: [],
};

export default config;
