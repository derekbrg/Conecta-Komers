/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dbe7ff",
          500: "#3b5bdb",
          600: "#2f49b0",
          700: "#263a8a",
        },
      },
    },
  },
  plugins: [],
};
