import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // En GitHub Pages (CI) se pasa VITE_BASE_PATH=/Conecta-Komers/;
  // en desarrollo local queda "/" y no cambia nada.
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.ts",
    css: true,
  },
});
