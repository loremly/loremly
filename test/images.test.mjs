// Runs against the built package (npm run build first). Uses only node:test.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import {
  illustration,
  illustrationUrl,
  imgTag,
  markdownImage,
  parseSize,
  photoUrl,
  placeholder,
  placeholderUrl,
  resolveIllustration,
  svgDataUri,
} from "../dist/index.js";
import { fetchPhoto, renderIllustration, renderPlaceholder } from "../dist/node.js";

const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "loremly-test-"));
after(() => rmSync(tmp, { recursive: true, force: true }));

const online = await fetch("https://www.loremly.com/api/v1/lorem?count=1", { signal: AbortSignal.timeout(5000) })
  .then((r) => r.ok)
  .catch(() => false);

test("parseSize", () => {
  assert.deepEqual(parseSize("600x400"), { width: 600, height: 400 });
  assert.deepEqual(parseSize("300"), { width: 300, height: 300 });
  assert.deepEqual(parseSize("social"), { width: 1200, height: 630 });
  assert.deepEqual(parseSize("Social share"), { width: 1200, height: 630 });
  assert.equal(parseSize("huge"), undefined);
});

test("solid placeholder SVG: size label, colours, escaping, limits", () => {
  const svg = placeholder({ size: "600x400", bg: "#000", fg: "fff" });
  assert.match(svg, /width="600" height="400"/);
  assert.match(svg, /fill="#000000"/);
  assert.match(svg, /600 × 400/);
  assert.match(placeholder({ text: "<b>&" }), /&lt;b&gt;&amp;/);
  assert.match(placeholder({ width: 99999 }), /width="4000"/);
  assert.match(placeholder(), /width="600" height="600"/); // API default
});

test("illustration: seeded output is stable, every style draws", () => {
  assert.equal(illustration({ seed: "a", style: "waves" }), illustration({ seed: "a", style: "waves" }));
  assert.notEqual(illustration({ style: "shapes" }), illustration({ style: "shapes" }));
  for (const style of ["landscape", "gradient", "soft", "waves", "shapes"]) {
    assert.match(illustration({ size: "300x200", seed: "s", style }), /^<svg[^>]+width="300" height="200"/);
  }
  assert.equal(resolveIllustration({ seed: "x", style: "any" }).resolvedStyle, resolveIllustration({ seed: "x" }).resolvedStyle);
  assert.match(illustration({ seed: "a", grayscale: true, blur: 3 }), /feColorMatrix[\s\S]*feGaussianBlur/);
});

test("API URLs match the website's", () => {
  assert.equal(placeholderUrl({ size: "600x400", text: "Hi" }), "https://www.loremly.com/api/v1/image?w=600&h=400&text=Hi");
  assert.equal(
    photoUrl({ size: "1200x800", seed: "beach", category: "nature", blur: 2, format: "webp" }),
    "https://www.loremly.com/api/v1/photo?w=1200&h=800&seed=beach&category=nature&blur=2&format=webp",
  );
  assert.equal(
    illustrationUrl({ width: 800, height: 600, seed: "x", style: "waves" }, "https://example.com/"),
    "https://example.com/api/v1/photo?w=800&h=600&seed=x&type=illustration&style=waves",
  );
  assert.doesNotMatch(photoUrl({ category: "city" }), /seed=/); // random photo on every load
});

test("snippets", () => {
  assert.equal(imgTag("https://x.test/a?b=1&c=2", { width: 10, height: 20, alt: 'say "hi"' }),
    '<img src="https://x.test/a?b=1&amp;c=2" width="10" height="20" alt="say &quot;hi&quot;">');
  assert.equal(markdownImage("https://x.test/a (1).png", "Pic"), "![Pic](https://x.test/a%20%281%29.png)");
  assert.match(svgDataUri(placeholder()), /^data:image\/svg\+xml;charset=utf-8,%3Csvg/);
});

test("Node renderer: PNG, JPG, WebP", async () => {
  const png = await renderPlaceholder({ size: "120x80", format: "png" });
  assert.equal(png.type, "image/png");
  assert.equal(png.data.subarray(1, 4).toString(), "PNG");
  const jpg = await renderIllustration({ size: "64", seed: "j", format: "jpg", grayscale: true, blur: 2 });
  assert.deepEqual([jpg.data[0], jpg.data[1]], [0xff, 0xd8]);
  assert.equal(jpg.seed, "j");
  const webp = await renderIllustration({ size: "64", format: "webp" });
  assert.equal(webp.data.subarray(8, 12).toString(), "WEBP");
  assert.ok(webp.seed.length > 0);
});

test("CLI images", () => {
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", cwd: tmp, stdio: "pipe" });
  assert.match(run("image", "300x200"), /^<svg[^>]+width="300"/);
  assert.match(run("illustration", "120", "-s", "x"), /^<svg[^>]+width="120"/); // SVG by default, no sharp needed
  run("illustration", "banner", "--style", "waves", "-s", "h", "-F", "png", "-o", "h.png");
  assert.equal(readFileSync(join(tmp, "h.png")).subarray(1, 4).toString(), "PNG");
  assert.equal(run("photo", "400", "--category", "city", "-s", "a", "--url").trim(),
    "https://www.loremly.com/api/v1/photo?w=400&h=400&seed=a&category=city");
  assert.match(run("image", "social", "--as", "html"), /^<img src="[^"]+\/api\/v1\/image\?w=1200&amp;h=630" width="1200"/);
  assert.match(run("list", "styles"), /landscape[\s\S]*shapes/);
  assert.throws(() => run("image", "huge"), /unknown size/);
  assert.throws(() => run("illustration", "--style", "nope"), /unknown style/);
});

test("matches the live API byte-for-byte", { skip: !online && "offline" }, async () => {
  const o = { size: "320x200", seed: "parity", style: "landscape" };
  const api = await (await fetch(`${illustrationUrl(o)}&format=svg`)).text();
  assert.equal(illustration(o), api);
  const solid = await (await fetch(placeholderUrl({ size: "300x100", text: "Hi" }))).text();
  assert.equal(placeholder({ size: "300x100", text: "Hi" }), solid);
});

test("fetchPhoto downloads a cropped photo", { skip: !online && "offline" }, async () => {
  const photo = await fetchPhoto({ size: "160x90", seed: "t", category: "ocean", format: "webp" });
  assert.equal(photo.type, "image/webp");
  assert.equal(photo.seed, "t");
  assert.equal(photo.data.subarray(8, 12).toString(), "WEBP");
});
