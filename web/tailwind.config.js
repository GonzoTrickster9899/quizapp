/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        // Enrolla palette — mirrors CSS variables for Tailwind utility classes
        "bg-base":    "#080c14",
        "bg-surface": "#0d1220",
        "bg-card":    "#0f1629",
        accent: {
          DEFAULT: "#6366f1",
          light:   "#818cf8",
          dark:    "#4f46e5",
        },
        violet: {
          DEFAULT: "#8b5cf6",
        },
      },
      animation: {
        "slide-up":   "slideUp 0.45s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in":    "fadeIn 0.3s ease both",
        "pulse-dot":  "pulseDot 1.2s ease infinite",
        "tick":       "tickIn 0.18s ease both",
      },
      keyframes: {
        slideUp:  { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        fadeIn:   { from: { opacity: "0" }, to: { opacity: "1" } },
        pulseDot: { "0%,100%": { opacity: "1", transform: "scale(1)" }, "50%": { opacity: "0.35", transform: "scale(0.7)" } },
        tickIn:   { from: { opacity: "0", transform: "scale(0.3)" }, to: { opacity: "1", transform: "scale(1)" } },
      },
      boxShadow: {
        "glow-accent": "0 0 24px rgba(99,102,241,0.25)",
        "glow-success": "0 0 16px rgba(16,185,129,0.2)",
      },
    },
  },
  plugins: [],
};
