// Runs against the built package (npm run build first). Uses only node:test.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { test } from "node:test";
import lorem, {
  generateLorem,
  loremApiUrl,
  loremDetailed,
  paragraphs,
  shareUrl,
  words,
  DEFAULT_OPTIONS,
  TEXT_PRESETS,
} from "../dist/index.js";

const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));

test("default export returns 4 paragraphs starting with Lorem ipsum", () => {
  const out = lorem();
  assert.match(out, /^Lorem ipsum dolor sit amet/);
  assert.equal(out.split(/\n\s*\n/).length, 4);
});

test("same seed gives the same text, no seed gives different text", () => {
  assert.equal(lorem({ seed: "abc" }), lorem({ seed: "abc" }));
  assert.notEqual(lorem({ startWith: false }), lorem({ startWith: false }));
});

test("matches the website engine for the same options", () => {
  const options = { ...DEFAULT_OPTIONS, seed: "site" };
  assert.deepEqual(loremDetailed({ seed: "site" }).result, generateLorem(options));
});

test("words(n) returns exactly n words", () => {
  for (const n of [1, 7, 50, 333]) {
    assert.equal(words(n, { seed: "w" }).trim().split(/\s+/).length, n);
  }
});

test("counts are clamped to the limits", () => {
  assert.equal(paragraphs(10_000, { seed: "x" }).split(/\n\s*\n/).length, 100);
});

test("html, markdown and json formats", () => {
  assert.match(paragraphs(2, { format: "html" }), /^<p>/);
  assert.match(lorem({ format: "markdown", elements: ["headings"], seed: "m" }), /^## /m);
  assert.equal(JSON.parse(paragraphs(3, { format: "json" })).length, 3);
});

test("custom words accept a string or an array", () => {
  const out = words(20, { flavor: "custom", customWords: ["apple", "pear"], startWith: false });
  for (const w of out.toLowerCase().match(/[a-z]+/g)) assert.ok(["apple", "pear"].includes(w));
});

test("CommonJS build works", () => {
  const require = createRequire(import.meta.url);
  const cjs = require("../dist/index.cjs");
  assert.equal(cjs.lorem({ seed: "c" }), lorem({ seed: "c" }));
  assert.equal(typeof cjs.default, "function");
});

test("presets from the website", () => {
  assert.ok(TEXT_PRESETS.length >= 20);
  const blog = lorem({ preset: "blog", seed: "p" });
  assert.match(blog, /^<h2>/);
  assert.match(lorem({ preset: "html-lorem-ipsum", seed: "p" }), /<table>/);
  assert.equal(lorem({ preset: "meta", seed: "p" }).length, 155);
  assert.equal(lorem({ preset: "headline", seed: "p", count: 3 }).trim().split(/\s+/).length, 3); // your options win
  assert.throws(() => lorem({ preset: "nope" }), /Unknown preset/);
});

test("share link and API URL reproduce the text", () => {
  assert.equal(shareUrl({ seed: "abc" }), "https://www.loremly.com/?seed=abc");
  assert.equal(
    loremApiUrl({ unit: "words", count: 5, flavor: "tech", seed: "abc" }, "https://example.com/"),
    "https://example.com/api/v1/lorem?unit=words&count=5&flavor=tech&seed=abc",
  );
  // The API's default is 3 paragraphs, so count is always sent.
  assert.match(loremApiUrl({ seed: "abc" }), /unit=paragraphs&count=4/);
  assert.match(shareUrl(), /seed=[a-z0-9]{6}/);
});

test("CLI", () => {
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", stdio: "pipe" });
  assert.equal(run("12", "words", "-s", "t").trim().split(/\s+/).length, 12);
  assert.equal(run("text", "12", "word", "-s", "t"), run("12", "words", "-s", "t"));
  assert.match(run("2", "-F", "html"), /^<p>/);
  assert.match(run("-p", "markdown-lorem-ipsum", "-s", "m"), /^## /m);
  assert.match(run("--help"), /Usage/);
  assert.match(run("--help"), /illustration/);
  const json = JSON.parse(run("3", "sentences", "--json", "-s", "j"));
  assert.equal(json.seed, "j");
  assert.equal(json.stats.sentences, 3);
  assert.equal(json.options.customWords, undefined);
  assert.equal(run("2", "sentences", "-s", "d", "--link").trim(), "https://www.loremly.com/?unit=sentences&count=2&seed=d");
  assert.match(run("list", "presets"), /blog[\s\S]*tech-ipsum/);
  assert.throws(() => run("--flavor", "nope"), /unknown flavor/);
  assert.throws(() => run("3", "bananas"), /unknown unit/);
});
