import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tanstackStart(), viteReact()],
  build: {
    // Tailwind v4 emits `@media source(none)` for its source(none) import option.
    // Lightning CSS cannot parse that generated at-rule, so use Vite's esbuild CSS minifier.
    cssMinify: "esbuild",
  },
});
