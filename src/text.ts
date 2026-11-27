import { PRESETS, QUICK_PRESETS } from "./site/presets";
import { render, stats, type Stats } from "./site/lorem/format";
import { generateLorem, type LoremResult } from "./site/lorem/generate";
import { DEFAULT_OPTIONS, LIMITS, clampCount, serializeOptions, type LoremOptions } from "./site/lorem/options";
import { randomSeed } from "./site/lorem/rng";
import { DEFAULT_BASE_URL, stripUndefined, trimBase } from "./util";

/* --------------------------------- presets --------------------------------- */

export interface TextPreset {
  id: string;
  label: string;
  description: string;
  options: Partial<LoremOptions>;
}

/**
 * Every preset on loremly.com: the quick presets above the generator
 * (blog, meta, headline, bullets) and the generator pages (html-lorem-ipsum, tech-ipsum…).
 */
export const TEXT_PRESETS: TextPreset[] = [
  ...QUICK_PRESETS.map(({ id, label, options }) => ({ id, label, description: label, options })),
  ...PRESETS.map(({ slug, shortTitle, tagline, options }) => ({ id: slug, label: shortTitle, description: tagline, options })),
];

export function getTextPreset(id: string): TextPreset | undefined {
  return TEXT_PRESETS.find((p) => p.id === id);
}

/* ---------------------------------- text ---------------------------------- */

/** Options for `lorem()`. Every field is optional. */
export interface LoremInput extends Partial<Omit<LoremOptions, "customWords">> {
  /** Start from a preset, e.g. "blog", "meta", "html-lorem-ipsum", "tech-ipsum". Your other options override it. */
  preset?: string;
  /** Your own vocabulary when `flavor: "custom"`. A string (split on spaces/commas) or an array. */
  customWords?: string | string[];
}

/**
 * Fill in defaults. Without a `seed` the output is random on every call;
 * pass a `seed` to get the same text every time (same as loremly.com and the API).
 */
export function resolveOptions(input: LoremInput = {}): LoremOptions {
  const { preset: presetId, ...rest } = input;
  const preset = presetId === undefined ? undefined : getTextPreset(presetId);
  if (presetId !== undefined && !preset) {
    throw new Error(`Unknown preset "${presetId}". Use one of: ${TEXT_PRESETS.map((p) => p.id).join(", ")}`);
  }
  const merged = { ...preset?.options, ...stripUndefined(rest) } as LoremInput;
  const unit = merged.unit ?? DEFAULT_OPTIONS.unit;
  const count = merged.count ?? (merged.unit ? LIMITS[unit].default : DEFAULT_OPTIONS.count);
  const words = merged.customWords;
  return {
    ...DEFAULT_OPTIONS,
    ...merged,
    unit,
    count: clampCount(unit, count),
    seed: merged.seed ?? randomSeed(),
    elements: [...(merged.elements ?? DEFAULT_OPTIONS.elements)],
    customWords: Array.isArray(words) ? words.join(" ") : (words ?? ""),
  };
}

/** Generate placeholder text and return it as a string in the requested `format`. */
export function lorem(input: LoremInput = {}): string {
  const options = resolveOptions(input);
  return render(generateLorem(options), options.format);
}

export interface LoremDetailed {
  output: string;
  result: LoremResult;
  stats: Stats;
  /** Final options, including the `seed` used (pass it back to get the same text). */
  options: LoremOptions;
}

/** Like `lorem()`, but also returns the block tree, word/character stats and the seed used. */
export function loremDetailed(input: LoremInput = {}): LoremDetailed {
  const options = resolveOptions(input);
  const result = generateLorem(options);
  return { output: render(result, options.format), result, stats: stats(result), options };
}

type Shortcut = Omit<LoremInput, "unit" | "count">;

/** `paragraphs(3)` → three paragraphs of plain text. */
export const paragraphs = (count?: number, opts: Shortcut = {}) => lorem({ ...opts, unit: "paragraphs", count });

/** `sentences(5)` → five sentences. */
export const sentences = (count?: number, opts: Shortcut = {}) => lorem({ ...opts, unit: "sentences", count });

/** `words(50)` → exactly fifty words. */
export const words = (count?: number, opts: Shortcut = {}) => lorem({ ...opts, unit: "words", count });

/** `listItems(6)` → six list items (use `format: "html"` or `"markdown"` for list markup). */
export const listItems = (count?: number, opts: Shortcut = {}) => lorem({ ...opts, unit: "lists", count });

/** `characters(160)` → text with exactly 160 characters. */
export const characters = (count?: number, opts: Shortcut = {}) => lorem({ ...opts, unit: "characters", count });

/* ------------------------------ links and API ------------------------------ */

/**
 * A loremly.com link that opens this exact text in the generator (like the site's "Copy share link").
 * A seed is always included so the link is reproducible.
 */
export function shareUrl(input: LoremInput = {}, baseUrl: string = DEFAULT_BASE_URL): string {
  return `${trimBase(baseUrl)}/?${serializeOptions(resolveOptions(input)).toString()}`;
}

/** URL of the public REST API (`GET /api/v1/lorem`) that returns this exact text. */
export function loremApiUrl(input: LoremInput = {}, baseUrl: string = DEFAULT_BASE_URL): string {
  const o = resolveOptions(input);
  const p = serializeOptions(o);
  // The API's own defaults differ from the generator's (3 paragraphs), so always send unit and count.
  p.set("unit", o.unit);
  p.set("count", String(o.count));
  return `${trimBase(baseUrl)}/api/v1/lorem?${p.toString()}`;
}
