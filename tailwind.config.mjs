import { Config } from "tailwindcss";

/**
 * @type {Config}
 */
const config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    ".src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ".src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        "4xl": "1920px",
      },
      fontFamily: {
        font: ["var(--font-font)"],
        playfair: ["'Playfair Display'", "serif"],
        nunito: ["'Nunito'", "sans-serif"],
        plexmono: ["'IBM Plex Mono'", "monospace"],
      },
      keyframes: {
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(24px) rotate(-0.5deg)" },
          "100%": { opacity: "1", transform: "translateY(0) rotate(0deg)" },
        },
        blink: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(-6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "rise-in": "riseIn 0.5s ease-out both",
        blink: "blink 2s ease-in-out infinite",
        "fade-in": "fadeIn 0.25s ease-out",
      },
      colors: {
        primary: {
          base: "#0067C0",
          DEFAULT: "#1E4174",
          light: "#0067FF",
          lighter: "#2A5BA3",
          lightest: "#A3C2E6",
          subtle: "#cfe2ff",
          border: "#cfe2ff",
          bgsubtle: "#e8f0ff",
          dark: "#132B4E",
        },
        success: { DEFAULT: "#198754", subtle: "#d1e7dd" },
        danger: { DEFAULT: "#dc3545", subtle: "#f8d7da" },
        warning: { DEFAULT: "#ffc107", subtle: "#fff3cd" },
        info: { DEFAULT: "#0dcaf0", subtle: "#cff4fc" },
        dark: { DEFAULT: "#212529", subtle: "#ced4da", text: "#212529" },
        light: { DEFAULT: "#f7f7f7", gray: "#ffffffa8" },
        secondary: "#6c757d",
        muted: "#6c757d",
        paragraphColor: "#212529",
        "list-open": "#27a860",
        "list-close": "#d73939",
        "featured-list": "#FF9800",
        price: "#97bf25",
        booking: "#ff5500",
        "grid-900": "rgba(35,35,37,0.9)",
        "grid-450": "rgba(35,35,37,0.45)",
        border: "#ededed",
        "dashboard-bg": "#2e3338",
        white: "#ffffff",
      },
      lineHeight: { custom: "19.5px" },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
    container: {
      center: true,
      padding: "0.25rem",
      screens: {
        sm: "540px",
        md: "720px",
        lg: "960px",
        xl: "1170px",
        '2xl': "1440px",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["light"],
  },
  safelist: [],
};

export default config;
