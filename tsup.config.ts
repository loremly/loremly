import { readFileSync } from "node:fs";
import { defineConfig } from "tsup";

const { version } = JSON.parse(readFileSync("./package.json", "utf8"));

export default defineConfig([
  // Library: ESM + CommonJS + type declarations.
  // "index" is universal (browser-safe); "node" adds image files (sharp) and photo downloads.
  {
    entry: { index: "src/index.ts", node: "src/node.ts" },
    format: ["esm", "cjs"],
    dts: true,
    target: "es2020",
    sourcemap: false,
  },
  // CLI: one ESM file with a shebang so `npx loremly` runs it.
  {
    entry: { cli: "src/cli.ts" },
    format: ["esm"],
    target: "node20",
    platform: "node",
    banner: { js: "#!/usr/bin/env node" },
    define: { __VERSION__: JSON.stringify(version) },
  },
]);
