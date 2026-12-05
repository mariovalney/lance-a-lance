import { execSync } from "node:child_process";
import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { CLIENT_PATHS } from "./shared/routes.ts";

/**
 * What the footer shows. Easypanel hands the commit it is building to the
 * Dockerfile as the GIT_SHA build arg; outside it, the checkout answers.
 */
function version(): string {
  const fromBuild = process.env.GIT_SHA?.trim();
  if (fromBuild) return fromBuild.slice(0, 7);
  try {
    return execSync("git rev-parse --short=7 HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

export default defineConfig({
  plugins: [react(), ...pwaPlugin()],
  define: { __APP_VERSION__: JSON.stringify(version()) },
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src"), "@shared": path.resolve(import.meta.dirname, "./shared") },
  },
  // ffish-es6 is an Emscripten blob loaded on demand inside the friendly worker;
  // the dep optimizer must not try to prebundle it.
  optimizeDeps: { exclude: ["ffish-es6"] },
  // The friendly worker is started as a module worker, so it is built as one.
  worker: { format: "es" },
  // In development the API is the server in watch mode (`pnpm dev:server`); the
  // app has no store of its own to fall back on.
  server: { proxy: { "/api": process.env.API_URL ?? "http://127.0.0.1:3000" } },
  build: {
    target: "es2020",
    // Real files, so the service worker can cache them and skip the unchanged.
    assetsInlineLimit: 4096,
    // The lesson data and the 5.353 puzzles are one big chunk on purpose.
    chunkSizeWarningLimit: 2048,
  },
});

function pwaPlugin(): Plugin[] {
  return VitePWA({
    registerType: "prompt",
    includeAssets: ["favicon.svg", "apple-touch-icon.png"],
    manifest: {
      id: "/",
      name: "Lance a Lance",
      short_name: "Lance a Lance",
      description: "Curso de xadrez do zero ao intermediário, em português, com treino de puzzles.",
      lang: "pt-BR",
      dir: "ltr",
      start_url: "/",
      scope: "/",
      display: "standalone",
      orientation: "portrait",
      // Matches --background and --primary in src/index.css.
      background_color: "#eff1f5",
      theme_color: "#2f4fd4",
      categories: ["education", "games"],
      icons: [
        { src: "icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    workbox: {
      // Everything is precached: the lessons and the puzzles are in the bundle
      // and the sounds are synthesized, so the app works fully offline.
      globPatterns: ["**/*.{js,css,html,woff2,png,svg,ico,webmanifest}"],
      maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      // Except the chess engine (about 1.8 MB), which only a game needs: it is
      // cached the first time somebody plays, not on every install.
      globIgnores: ["engine/**"],
      runtimeCaching: [
        {
          urlPattern: ({ url }) => url.pathname.startsWith("/engine/"),
          handler: "CacheFirst",
          options: { cacheName: "engine", expiration: { maxEntries: 4 } },
        },
        {
          // Fairy-Stockfish's wasm (friendly games), cached the first time
          // somebody opens a friendly game rather than precached on install.
          urlPattern: ({ url }) => url.pathname.endsWith(".wasm") && !url.pathname.startsWith("/engine/"),
          handler: "CacheFirst",
          options: { cacheName: "ffish", expiration: { maxEntries: 4 } },
        },
      ],
      // Only the addresses the app answers fall back to the shell. Anything
      // else has to reach the server, which answers 404. The list is
      // shared/routes.ts; here a trailing slash is allowed too.
      navigateFallback: "index.html",
      navigateFallbackAllowlist: CLIENT_PATHS.map((pattern) => new RegExp(pattern.source.replace(/\$$/, "\\/?$"))),
      navigateFallbackDenylist: [/^\/api\//],
      cleanupOutdatedCaches: true,
    },
    devOptions: { enabled: false },
  }) as Plugin[];
}
