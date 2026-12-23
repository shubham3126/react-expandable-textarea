import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  // Keeps the component usable from Next.js server components.
  banner: { js: '"use client";' },
});
