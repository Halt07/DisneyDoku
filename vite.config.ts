import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // Built for GitHub Pages at /DisneyDoku/ (see .github/workflows/deploy.yml), and
  // previewed there too (vite preview). The dev server stays at /.
  base: command === "build" || isPreview ? "/DisneyDoku/" : "/",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
}));
