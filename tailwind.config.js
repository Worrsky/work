/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "Noto Sans SC",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        ink: {
          50: "#f5f7fb",
          100: "#e9edf5",
          200: "#c9d2e4",
          300: "#98a7c4",
          400: "#5e6f93",
          500: "#3a4a6e",
          600: "#243254",
          700: "#172240",
          800: "#0e1830",
          900: "#070e20",
        },
        brand: {
          50: "#eef4ff",
          100: "#dae7ff",
          200: "#b5ceff",
          300: "#7fa8ff",
          400: "#4b83ff",
          500: "#2563eb",
          600: "#1e3a8a",
          700: "#172c68",
        },
        cyber: {
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
        },
        amber2: {
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
        rose2: {
          400: "#fb7185",
          500: "#f43f5e",
          600: "#e11d48",
        },
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(37, 99, 235, 0.45)",
        cyber: "0 0 24px -4px rgba(6, 182, 212, 0.45)",
        card: "0 10px 30px -15px rgba(15, 23, 42, 0.25)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "float-slow": "float 6s ease-in-out infinite",
        "typing": "typing 1.4s steps(2) infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        typing: {
          "0%, 100%": { opacity: "0.2" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
