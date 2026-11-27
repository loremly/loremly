// Copy the shared modules from the website so npm, the site and the API stay identical.
// Usage: npm run sync   (optionally: node scripts/sync-engine.mjs <path-to-website-src/lib>)
// The files are copied unchanged into src/site/ with the same layout, so their imports keep working.
import { cpSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lib = resolve(process.argv[2] ?? join(root, "../loremly/src/lib"));
const to = join(root, "src/site");

// Pure, framework-free modules only (no Next.js, no fs, no sharp).
const FILES = ["images.ts", "scenes.ts", "presets.ts"];

if (!existsSync(join(lib, "lorem"))) {
  console.error(`Website lib not found: ${lib}`);
  process.exit(1);
}

const engine = readdirSync(join(lib, "lorem")).filter((f) => f.endsWith(".ts"));
for (const f of engine) cpSync(join(lib, "lorem", f), join(to, "lorem", f));
for (const f of FILES) cpSync(join(lib, f), join(to, f));
console.log(`Synced ${engine.length + FILES.length} files from ${lib}`);
