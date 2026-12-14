import type { Config } from "tailwindcss";

const withVar = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Montserrat: tipografía complementaria del Manual de Identidad Visual 2024 de la Alcaldía
        sans: ['"Montserrat Variable"', "Arial", "system-ui", "sans-serif"],
        // Fredoka: tipografía redondeada de las piezas de la campaña (marca CALI PREPARADA)
        campana: ['"Fredoka Variable"', '"Montserrat Variable"', "system-ui", "sans-serif"],
      },
      colors: {
        // Azul institucional (configurable desde Administración técnica)
        brand: {
          DEFAULT: withVar("--brand"),
          deep: withVar("--brand-deep"),
          soft: withVar("--brand-soft"),
        },
        // Verde del escudo de Santiago de Cali (ref. Pantone 355 C)
        guadua: {
          DEFAULT: "#00843D",
          dark: "#006B32",
          soft: "#E5F3EA",
        },
        // Ocre/dorado del escudo (ref. Pantone 145 C)
        oro: { DEFAULT: "#CF7F00", soft: "#FBF1E0" },
        fog: "#F4F6F8",
        line: "#E3E8EE",
        ink: {
          DEFAULT: "#1B2733",
          muted: "#5B6B7F",
          faint: "#8A97A8",
        },
        alerta: { DEFAULT: "#A86400", soft: "#FBF1E0" },
        // Rojo del escudo (ref. Pantone 485 C)
        peligro: { DEFAULT: "#C8211A", soft: "#FCE9E7" },
      },
      borderRadius: {
        card: "16px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0, 50, 92, 0.06), 0 1px 1px rgba(0, 50, 92, 0.03)",
        pop: "0 12px 32px -8px rgba(0, 50, 92, 0.25)",
      },
      keyframes: {
        trace: { from: { strokeDashoffset: "1" }, to: { strokeDashoffset: "0" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        trace: "trace 2.4s ease-out forwards",
        "fade-in": "fade-in 150ms ease-out",
        "slide-up": "slide-up 180ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
