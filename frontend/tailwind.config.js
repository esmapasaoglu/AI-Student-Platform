/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#9b87f5",
        textDark: "#374151",
        textGray: "#9CA3AF",
      },
      boxShadow: {
        soft: "0 10px 40px -10px rgba(155, 135, 245, 0.15)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "3rem",
      }
    },
  },
  plugins: [],
}