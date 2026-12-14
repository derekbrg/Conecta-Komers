import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // En GitHub Pages (CI) se pasa VITE_BASE_PATH=/Conecta-Komers/;
  // en desarrollo local queda "/" y no cambia nada.
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  server: {
    // Dev: /api/* -> backend Django local (evita CORS y tuneles de puertos)
    proxy: {
      "/api": {
        target: process.env.VITE_API_PROXY_TARGET || "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.ts",
    css: true,
  },
});
