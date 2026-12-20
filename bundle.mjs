import { build } from "vite";
await build({
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    outDir: "runtime",
    lib: {
      entry: "player.tsx",
      name: "Player",
      formats: ["iife"],
      fileName: () => "game.js",
      cssFileName: "game",
    },
  },
});
