// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";
// @ts-expect-error - plain JS dev-only plugin
import { autoArchivePlugin } from "./scripts/vite-auto-archive.mjs";

export default defineConfig({
  nitro: {
    preset: "netlify",
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  nitro: {
    cloudflare: {
      // nodejs_compat is implicit as of 2026-08-04; emitting it now hard-fails the worker loader.
      nodeCompat: false,
    },
  },
  vite: {
    plugins: [mcpPlugin(), autoArchivePlugin()],
  },
});
