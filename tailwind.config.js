/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "400px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
    },
    extend: {
      fontFamily: {
        kid: ['"Fredoka"', '"Comic Sans MS"', "system-ui", "sans-serif"],
        dyslexic: ['"OpenDyslexic"', '"Fredoka"', "system-ui", "sans-serif"],
      },
      colors: {
        sky: {
          50: "#f0faff",
        },
        candy: {
          pink: "#ff6fb3",
          purple: "#a064ff",
          yellow: "#ffd84d",
          green: "#4ddf8a",
          blue: "#4dbcff",
          orange: "#ff9147",
          red: "#ff5a5a",
        },
      },
      boxShadow: {
        kid: "0 6px 14px -4px rgba(43,29,72,0.28), 0 12px 28px -8px rgba(43,29,72,0.18)",
        "kid-lg": "0 10px 22px -6px rgba(43,29,72,0.32), 0 18px 36px -10px rgba(43,29,72,0.22)",
        "soft-xl": "0 1px 4px rgba(43,29,72,0.06), 0 12px 28px -10px rgba(43,29,72,0.18), 0 28px 60px -24px rgba(43,29,72,0.18)",
        glow: "0 0 0 6px rgba(160,100,255,0.18)",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "60%": { transform: "scale(1.1)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        wiggle: {
          "0%,100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(2deg)" },
        },
        bounceSlow: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "20%,60%": { transform: "translateX(-8px)" },
          "40%,80%": { transform: "translateX(8px)" },
        },
        floatUp: {
          "0%": { transform: "translateY(0) scale(0.6)", opacity: "1" },
          "100%": { transform: "translateY(-160px) scale(1.2)", opacity: "0" },
        },
        rainbow: {
          "0%": { color: "#ff5a5a" },
          "16%": { color: "#ff9147" },
          "33%": { color: "#ffd84d" },
          "50%": { color: "#4ddf8a" },
          "66%": { color: "#4dbcff" },
          "83%": { color: "#a064ff" },
          "100%": { color: "#ff6fb3" },
        },
      },
      animation: {
        pop: "pop 0.4s ease-out",
        wiggle: "wiggle 0.6s ease-in-out infinite",
        "bounce-slow": "bounceSlow 2s ease-in-out infinite",
        shake: "shake 0.5s ease-in-out",
        "float-up": "floatUp 1.5s ease-out forwards",
        rainbow: "rainbow 3s linear infinite",
      },
    },
  },
  plugins: [],
};
