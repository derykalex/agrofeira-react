import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // Desenvolvimento na raiz; produção e preview no caminho do GitHub Pages.
  base: command === "build" || isPreview ? "/agrofeira-react/" : "/",
  build: { outDir: "docs", emptyOutDir: true },
}));
