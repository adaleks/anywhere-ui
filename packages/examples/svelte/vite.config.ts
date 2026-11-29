import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  base: process.env.EXAMPLE_BASE ?? "/",
  plugins: [svelte()],
  server: { port: 3105 },
  preview: { port: 3105 },
});
