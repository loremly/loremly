import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import {
  DEFAULT_BASE_URL,
  ELEMENTS,
  FLAVOR_LIST,
  FORMATS,
  LENGTHS,
  PHOTO_CATEGORIES,
  SCENE_STYLES,
  SIZE_PRESETS,
  TEXT_PRESETS,
  UNITS,
  defaultAlt,
  fetchPhoto,
  illustrationUrl,
  imgTag,
  loremApiUrl,
  loremDetailed,
  markdownImage,
  parseSize,
  photoUrl,
  placeholderUrl,
  renderIllustration,
  renderPlaceholder,
  resolveIllustration,
  resolvePlaceholder,
  shareUrl,
  type ImageFile,
  type LoremInput,
  type SizeInput,
} from "./node";

// sharp loads a JSON file, which makes some Node 20 releases print an "ExperimentalWarning" on every run.
const emitWarning = process.emitWarning.bind(process);
process.emitWarning = ((warning: string | Error, ...rest: unknown[]) => {
  if (String(warning).includes("Importing JSON modules")) return;
  (emitWarning as (...a: unknown[]) => void)(warning, ...rest);
}) as typeof process.emitWarning;

/* ---------------------------------- help ---------------------------------- */

const ids = (list: readonly { id: string }[]) => list.map((x) => x.id).join(", ");
const sizeNames = SIZE_PRESETS.map((p) => p.label.split(" ")[0].toLowerCase()).join(", ");

const HELP_MAIN = `Loremly: placeholder text and images (same engine as loremly.com)

Usage
  loremly [count] [unit] [options]       Placeholder text (default command)
  loremly image [size] [options]         Solid-colour placeholder (SVG, PNG)
  loremly illustration [size] [options]  Generated artwork (SVG, PNG, JPG, WebP)
  loremly photo [size] [options]         Real CC0 photo from loremly.com (JPG, WebP, PNG)
  loremly list [what]                    Show presets, flavors, styles, categories, sizes…

  loremly <command> --help               Options for one command
  loremly --version

Examples
  npx loremly 3 -f tech -F html
  npx loremly -p blog -o post.html
  npx loremly 155 characters --copy
  npx loremly image 1200x630 --text "OG image" -F png -o og.png
  npx loremly illustration banner --style waves -s hero -F webp -o hero.webp
  npx loremly photo 800x600 --category food -s menu -o dish.jpg
  npx loremly photo 400 --category city --as html
`;

const COMMON = `Output
  -o, --out <file>        Write to a file instead of stdout
  -c, --copy              Copy to the clipboard
  -h, --help              Show this help`;

const IMAGE_COMMON = `  size                    WIDTHxHEIGHT, a single number (square) or: ${sizeNames}

Share
      --url               Print the loremly.com API URL instead of the image
      --as <kind>         Print a snippet: url, html (<img>) or markdown
      --base-url <url>    Site for URLs and downloads (default ${DEFAULT_BASE_URL})`;

const HELP: Record<string, string> = {
  text: `Usage: loremly [count] [unit] [options]

  count                   How many units (default depends on unit)
  unit                    ${ids(UNITS)}   (default: paragraphs)

Options
  -p, --preset <id>       Start from a preset (see "loremly list presets")
  -f, --flavor <id>       ${ids(FLAVOR_LIST)}
  -F, --format <id>       ${ids(FORMATS)}
  -l, --length <id>       ${ids(LENGTHS)}
  -e, --elements <list>   Comma list: ${ELEMENTS.map((e) => e.id).join(",")}
  -s, --seed <text>       Same seed → same text every time
  -w, --words <text>      Your own words (implies --flavor custom)
      --no-start          Don't open with "Lorem ipsum dolor sit amet…"
      --stats             Print word/character stats to stderr
      --json              Output JSON with seed, options, stats and output (like the API's envelope=1)
      --link              Print a loremly.com share link that opens this exact text
      --api               Print the REST API URL that returns this exact text
      --base-url <url>    Site for --link and --api (default ${DEFAULT_BASE_URL})

${COMMON}`,
  image: `Usage: loremly image [size] [options]

Solid-colour placeholder with a centred label (the size by default).

${IMAGE_COMMON}

Options
      --bg <hex>          Background colour (default e5e7eb)
      --fg <hex>          Text colour (default 6b7280)
  -t, --text <label>      Label (default: the size, e.g. "600 × 400")
  -F, --format <id>       svg (default), png   (PNG needs: npm install sharp)

${COMMON}`,
  illustration: `Usage: loremly illustration [size] [options]

Artwork drawn by Loremly from a seed: no stock photos.

${IMAGE_COMMON}

Options
      --style <id>        ${ids(SCENE_STYLES)}, any   (default: any)
  -s, --seed <text>       Same seed → same picture
  -g, --grayscale         Black and white
  -b, --blur <0-10>       Blur amount
  -F, --format <id>       svg (default), png, jpg, webp   (png/jpg/webp need: npm install sharp)

${COMMON}`,
  photo: `Usage: loremly photo [size] [options]

Real CC0 / public-domain photo from Loremly's library, cropped to size.
Downloaded from the loremly.com API (needs internet).

${IMAGE_COMMON}

Options
      --category <id>     ${ids(PHOTO_CATEGORIES)}, any
  -s, --seed <text>       Same seed → same photo
  -g, --grayscale         Black and white
  -b, --blur <0-10>       Blur amount
  -F, --format <id>       jpg (default), webp, png

${COMMON}`,
  list: `Usage: loremly list [what]

  what    presets, flavors, units, formats, lengths, elements, styles, categories, sizes
          (default: everything)`,
};

/* --------------------------------- helpers --------------------------------- */

class UsageError extends Error {}

function fail(message: string): never {
  throw new UsageError(message);
}

function oneOf<T extends string>(name: string, value: string | undefined, allowed: readonly string[]): T | undefined {
  if (value === undefined) return undefined;
  if (!allowed.includes(value)) fail(`unknown ${name} "${value}". Use one of: ${allowed.join(", ")}`);
  return value as T;
}

const idList = (list: readonly { id: string }[]) => list.map((x) => x.id);

function toNumber(name: string, v: string | undefined): number | undefined {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isFinite(n)) fail(`${name} must be a number, got "${v}"`);
  return n;
}

function sizeArg(positionals: string[]): SizeInput {
  if (positionals.length > 1) fail(`expected one size, got "${positionals.join(" ")}"`);
  if (!positionals[0]) return {};
  if (!parseSize(positionals[0])) fail(`unknown size "${positionals[0]}". Use WIDTHxHEIGHT or one of: ${sizeNames}`);
  return { size: positionals[0] };
}

function copyToClipboard(text: string): void {
  const candidates: string[][] =
    process.platform === "darwin"
      ? [["pbcopy"]]
      : process.platform === "win32"
        ? [["clip"]]
        : [["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "--clipboard", "--input"]];
  for (const [cmd, ...args] of candidates) {
    const r = spawnSync(cmd, args, { input: text, stdio: ["pipe", "ignore", "ignore"] });
    if (!r.error && r.status === 0) {
      process.stderr.write("Copied to clipboard\n");
      return;
    }
  }
  throw new Error(
    process.platform === "linux"
      ? "no clipboard tool found. Install wl-clipboard, xclip or xsel"
      : "could not access the clipboard",
  );
}

const kb = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

/** Send text output to a file, the clipboard or stdout. */
function emitText(text: string, v: { out?: string; copy?: boolean }): void {
  if (v.copy) copyToClipboard(text);
  if (v.out) {
    writeFileSync(v.out, text.endsWith("\n") ? text : `${text}\n`);
    process.stderr.write(`Saved ${v.out}\n`);
  }
  if (!v.copy && !v.out) process.stdout.write(text.endsWith("\n") ? text : `${text}\n`);
}

/** Send an image to a file, the clipboard (SVG only) or stdout. */
function emitImage(file: ImageFile & { seed?: string }, v: { out?: string; copy?: boolean }, random: boolean): void {
  const note = random && file.seed ? `, seed ${file.seed}` : "";
  if (v.copy) {
    if (file.ext !== "svg") fail(`--copy works for SVG only. Use --out to save the ${file.ext.toUpperCase()}, or --url`);
    copyToClipboard(file.data.toString("utf8"));
  }
  let out = v.out;
  // Never dump binary data on a terminal: save it with the site's default file name instead.
  if (!out && !v.copy && file.ext !== "svg" && process.stdout.isTTY) out = `loremly-${file.width}x${file.height}.${file.ext}`;
  if (out) {
    writeFileSync(out, file.data);
    process.stderr.write(`Saved ${out} (${file.width}×${file.height} ${file.ext.toUpperCase()}, ${kb(file.data.length)}${note})\n`);
  } else if (!v.copy) {
    process.stdout.write(file.data);
    if (note && process.stderr.isTTY) process.stderr.write(`\n${note.slice(2)}\n`);
  }
}

/** --url / --as: print a link or snippet instead of rendering. */
function shareSnippet(
  v: { url?: boolean; as?: string },
  url: string,
  size: { width: number; height: number },
  alt: string,
): string | undefined {
  const as = oneOf<"url" | "html" | "markdown">("--as", v.as, ["url", "html", "markdown"]) ?? (v.url ? "url" : undefined);
  if (!as) return undefined;
  if (as === "html") return imgTag(url, { ...size, alt });
  if (as === "markdown") return markdownImage(url, alt);
  return url;
}

/* --------------------------------- commands -------------------------------- */

const COMMON_OPTS = {
  out: { type: "string", short: "o" },
  copy: { type: "boolean", short: "c" },
  help: { type: "boolean", short: "h" },
} as const;

const SHARE_OPTS = {
  url: { type: "boolean" },
  as: { type: "string" },
  "base-url": { type: "string" },
} as const;

const EFFECT_OPTS = {
  seed: { type: "string", short: "s" },
  grayscale: { type: "boolean", short: "g" },
  blur: { type: "string", short: "b" },
  format: { type: "string", short: "F" },
} as const;

function textCommand(args: string[]): void {
  const { values: v, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      ...COMMON_OPTS,
      preset: { type: "string", short: "p" },
      flavor: { type: "string", short: "f" },
      format: { type: "string", short: "F" },
      length: { type: "string", short: "l" },
      seed: { type: "string", short: "s" },
      elements: { type: "string", short: "e" },
      words: { type: "string", short: "w" },
      "no-start": { type: "boolean" },
      stats: { type: "boolean" },
      json: { type: "boolean" },
      link: { type: "boolean" },
      api: { type: "boolean" },
      "base-url": { type: "string" },
    },
  });
  if (v.help) return void process.stdout.write(`${HELP.text}\n`);

  const input: LoremInput = {};
  for (const p of positionals) {
    if (/^\d+$/.test(p)) {
      if (input.count !== undefined) fail(`two counts given: ${input.count} and ${p}`);
      input.count = Number(p);
    } else {
      // Accept singular forms too: "word", "sentence", "list", …
      const unit = UNITS.find((u) => u.id === p || u.singular === p || u.id === `${p}s`);
      if (!unit) fail(`unknown unit or command "${p}". Run "loremly --help"`);
      input.unit = unit.id;
    }
  }
  input.preset = oneOf("preset", v.preset, idList(TEXT_PRESETS));
  input.flavor = oneOf("flavor", v.flavor, idList(FLAVOR_LIST));
  input.format = oneOf("format", v.format, idList(FORMATS));
  input.length = oneOf("length", v.length, idList(LENGTHS));
  if (v.seed) input.seed = v.seed;
  if (v["no-start"]) input.startWith = false;
  if (v.words) {
    input.customWords = v.words;
    input.flavor ??= "custom";
  }
  if (v.elements !== undefined) {
    input.elements = v.elements
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean)
      .map((e) => oneOf("element", e, idList(ELEMENTS))!);
  }

  const { output, stats, options } = loremDetailed(input);
  const fixed = { ...input, seed: options.seed }; // links reproduce exactly this text
  const base = v["base-url"] ?? DEFAULT_BASE_URL;

  if (v.link || v.api) {
    const lines = [];
    if (v.link) lines.push(shareUrl(fixed, base));
    if (v.api) lines.push(loremApiUrl(fixed, base));
    return emitText(lines.join("\n"), v);
  }

  if (v.json) {
    const { customWords: _omit, ...opts } = options;
    return emitText(JSON.stringify({ seed: options.seed, options: opts, stats, output }, null, 2), v);
  }

  emitText(output, v);
  if (v.stats) {
    process.stderr.write(
      `\n${stats.words} words · ${stats.characters} characters · ${stats.sentences} sentences · ${stats.paragraphs} paragraphs · ~${stats.readingSeconds}s read · seed ${options.seed}\n`,
    );
  }
}

async function imageCommand(args: string[]): Promise<void> {
  const { values: v, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      ...COMMON_OPTS,
      ...SHARE_OPTS,
      bg: { type: "string" },
      fg: { type: "string" },
      text: { type: "string", short: "t" },
      format: { type: "string", short: "F" },
    },
  });
  if (v.help) return void process.stdout.write(`${HELP.image}\n`);

  const input = {
    ...sizeArg(positionals),
    bg: v.bg,
    fg: v.fg,
    text: v.text,
    format: oneOf<"svg" | "png">("format", v.format, ["svg", "png"]),
  };
  const o = resolvePlaceholder(input);
  const snippet = shareSnippet(v, placeholderUrl(input, v["base-url"]), o, defaultAlt("placeholder", o));
  if (snippet) return emitText(snippet, v);
  emitImage(await renderPlaceholder(input), v, false);
}

async function illustrationCommand(args: string[]): Promise<void> {
  const { values: v, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { ...COMMON_OPTS, ...SHARE_OPTS, ...EFFECT_OPTS, style: { type: "string" } },
  });
  if (v.help) return void process.stdout.write(`${HELP.illustration}\n`);

  const input = {
    ...sizeArg(positionals),
    style: oneOf<(typeof SCENE_STYLES)[number]["id"] | "any">("style", v.style, [...idList(SCENE_STYLES), "any"]),
    seed: v.seed,
    grayscale: v.grayscale,
    blur: toNumber("--blur", v.blur),
    format: oneOf<"svg" | "png" | "jpg" | "webp">("format", v.format, ["svg", "png", "jpg", "webp"]),
  };
  const snippet = shareSnippet(v, illustrationUrl(input, v["base-url"]), resolveIllustration(input), defaultAlt("illustration"));
  if (snippet) return emitText(snippet, v);
  emitImage(await renderIllustration(input), v, !v.seed);
}

async function photoCommand(args: string[]): Promise<void> {
  const { values: v, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { ...COMMON_OPTS, ...SHARE_OPTS, ...EFFECT_OPTS, category: { type: "string" } },
  });
  if (v.help) return void process.stdout.write(`${HELP.photo}\n`);

  const input = {
    ...sizeArg(positionals),
    category: oneOf<(typeof PHOTO_CATEGORIES)[number]["id"] | "any">("category", v.category, [
      ...idList(PHOTO_CATEGORIES),
      "any",
    ]),
    seed: v.seed,
    grayscale: v.grayscale,
    blur: toNumber("--blur", v.blur),
    format: oneOf<"jpg" | "webp" | "png">("format", v.format, ["jpg", "webp", "png"]),
  };
  const url = photoUrl(input, v["base-url"]);
  const p = new URL(url).searchParams;
  const snippet = shareSnippet(v, url, { width: Number(p.get("w")), height: Number(p.get("h")) }, defaultAlt("photo"));
  if (snippet) return emitText(snippet, v);
  emitImage(await fetchPhoto(input, { baseUrl: v["base-url"] }), v, !v.seed);
}

function listCommand(args: string[]): void {
  const { values: v, positionals } = parseArgs({ args, allowPositionals: true, options: { help: COMMON_OPTS.help } });
  if (v.help) return void process.stdout.write(`${HELP.list}\n`);

  const pad = (s: string, n: number) => s.padEnd(n);
  const rows = (list: { id: string; text: string }[]) => {
    const w = Math.max(...list.map((x) => x.id.length)) + 2;
    return list.map((x) => `  ${pad(x.id, w)}${x.text}`).join("\n");
  };
  const sections: Record<string, () => string> = {
    presets: () => rows(TEXT_PRESETS.map((p) => ({ id: p.id, text: p.label === p.description ? p.label : `${p.label}: ${p.description}` }))),
    flavors: () => rows(FLAVOR_LIST.map((f) => ({ id: f.id, text: f.description }))),
    units: () => rows(UNITS.map((u) => ({ id: u.id, text: u.label }))),
    formats: () => rows(FORMATS.map((f) => ({ id: f.id, text: f.label }))),
    lengths: () => rows(LENGTHS.map((l) => ({ id: l.id, text: l.label }))),
    elements: () => rows(ELEMENTS.map((e) => ({ id: e.id, text: `${e.label}: ${e.hint}` }))),
    styles: () => rows(SCENE_STYLES.map((s) => ({ id: s.id, text: `${s.label} illustration` }))),
    categories: () => rows(PHOTO_CATEGORIES.map((c) => ({ id: c.id, text: `${c.label} photos` }))),
    sizes: () => rows(SIZE_PRESETS.map((s) => ({ id: s.label.split(" ")[0].toLowerCase(), text: `${s.w}×${s.h}`.padEnd(11) + s.label }))),
  };
  const what = positionals[0];
  if (what !== undefined && !sections[what]) fail(`unknown list "${what}". Use one of: ${Object.keys(sections).join(", ")}`);
  const names = what ? [what] : Object.keys(sections);
  process.stdout.write(names.map((n) => (what ? sections[n]() : `${n[0].toUpperCase()}${n.slice(1)}\n${sections[n]()}`)).join("\n\n") + "\n");
}

/* ----------------------------------- main ----------------------------------- */

// `loremly … | head` closes the pipe early: that's normal, so exit quietly instead of crashing.
process.stdout.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EPIPE") process.exit(0);
  throw err;
});

async function main(argv: string[]): Promise<void> {
  const [first, ...rest] = argv;
  if (first === "-h" || first === "--help" || first === "help") return void process.stdout.write(HELP_MAIN);
  if (first === "-v" || first === "--version") return void process.stdout.write(`${__VERSION__}\n`);

  switch (first) {
    case "text":
      return textCommand(rest);
    case "image":
    case "placeholder":
      return imageCommand(rest);
    case "illustration":
      return illustrationCommand(rest);
    case "photo":
      return photoCommand(rest);
    case "list":
      return listCommand(rest);
    default:
      return textCommand(argv);
  }
}

main(process.argv.slice(2)).catch((err: Error & { code?: string }) => {
  const usage = err instanceof UsageError || err.code?.startsWith("ERR_PARSE_ARGS");
  process.stderr.write(`loremly: ${err.message}\n${usage ? 'Run "loremly --help" for usage.\n' : ""}`);
  process.exit(1);
});
