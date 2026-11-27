/**
 * Placeholder images, same as loremly.com/placeholder-images and the /api/v1/photo + /api/v1/image endpoints.
 * Solid placeholders and illustrations are drawn locally as SVG (works everywhere).
 * Real photos live on loremly.com, so for photos this module builds API URLs
 * (use `fetchPhoto` from "loremly/node" to download one).
 */
import {
  SIZE_PRESETS,
  loremlyImageUrl,
  loremlyPhotoUrl,
  parsePhotoParams,
  parsePlaceholderParams,
  placeholderSvg,
  type PhotoCategory,
  type PhotoOptions,
  type PlaceholderOptions,
} from "./site/images";
import { randomSeed } from "./site/lorem/rng";
import { resolveStyle, sceneSvg, type SceneStyle } from "./site/scenes";
import { DEFAULT_BASE_URL, toParams, trimBase } from "./util";

/* ---------------------------------- sizes ---------------------------------- */

export interface SizeInput {
  width?: number;
  height?: number;
  /** "600x400", "600" (square), or a preset name: square, landscape, portrait, banner, social, thumbnail, avatar. */
  size?: string;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Parse "600x400", "600×400", "600" or a size preset name. Returns undefined if it can't be read. */
export function parseSize(size: string): { width: number; height: number } | undefined {
  const m = /^\s*(\d+)\s*(?:[x×*,]\s*(\d+))?\s*$/i.exec(size);
  if (m) {
    const width = Number(m[1]);
    return { width, height: m[2] ? Number(m[2]) : width };
  }
  const key = norm(size);
  const preset = SIZE_PRESETS.find((p) => norm(p.label) === key || norm(p.label.split(" ")[0]) === key);
  return preset ? { width: preset.w, height: preset.h } : undefined;
}

function sizeOf(input: SizeInput): { width?: number; height?: number } {
  if (input.size === undefined) return { width: input.width, height: input.height };
  const s = parseSize(input.size);
  if (!s) {
    throw new Error(
      `Unknown size "${input.size}". Use WIDTHxHEIGHT or one of: ${SIZE_PRESETS.map((p) => norm(p.label.split(" ")[0])).join(", ")}`,
    );
  }
  return { width: input.width ?? s.width, height: input.height ?? s.height };
}

/* --------------------------- solid placeholders --------------------------- */

export interface PlaceholderInput extends SizeInput {
  /** Background colour, hex: "e5e7eb", "#e5e7eb" or "eee". */
  bg?: string;
  /** Text colour, hex. */
  fg?: string;
  /** Label. Empty shows the size, e.g. "600 × 400". */
  text?: string;
  /** Only used by URLs and the Node renderer. SVG is drawn locally; PNG needs "loremly/node". */
  format?: "svg" | "png";
}

/** Same defaults, limits and colour parsing as the API. Default size is 600×600. */
export function resolvePlaceholder(input: PlaceholderInput = {}): PlaceholderOptions {
  const { width, height } = sizeOf(input);
  return parsePlaceholderParams(
    toParams({ w: width, h: height, bg: input.bg, fg: input.fg, text: input.text, format: input.format }),
  );
}

/** Solid-colour placeholder as an SVG string, e.g. a grey box saying "600 × 400". */
export function placeholder(input: PlaceholderInput = {}): string {
  return placeholderSvg(resolvePlaceholder(input));
}

/** `/api/v1/image` URL for this placeholder. */
export function placeholderUrl(input: PlaceholderInput = {}, baseUrl: string = DEFAULT_BASE_URL): string {
  return loremlyImageUrl(trimBase(baseUrl), resolvePlaceholder(input));
}

/* ------------------------------ illustrations ------------------------------ */

export type IllustrationStyle = SceneStyle;

export interface PictureEffects {
  /** Same seed → same picture. Without it you get a new one each time. */
  seed?: string;
  grayscale?: boolean;
  /** 0 = off, 1–10. */
  blur?: number;
}

export interface IllustrationInput extends SizeInput, PictureEffects {
  /** landscape, gradient, soft, waves, shapes, or "any" (picked from the seed). Default "any". */
  style?: SceneStyle | "any";
  /**
   * Used by URLs and the Node renderer; png/jpg/webp files need "loremly/node".
   * When omitted: URLs get the API default (jpg), `renderIllustration` makes an SVG.
   */
  format?: "svg" | "png" | "jpg" | "webp";
}

export interface ResolvedIllustration extends PhotoOptions {
  type: "illustration";
  /** The concrete style drawn (resolves "any"). */
  resolvedStyle: SceneStyle;
}

/** Same defaults and limits as the API (default 600×600, max 3000). A random seed is filled in when missing. */
export function resolveIllustration(input: IllustrationInput = {}): ResolvedIllustration {
  const { width, height } = sizeOf(input);
  const o = parsePhotoParams(
    toParams({
      w: width,
      h: height,
      type: "illustration",
      style: input.style,
      seed: input.seed,
      grayscale: input.grayscale,
      blur: input.blur,
      format: input.format,
    }),
  );
  const seed = o.mode === "seed" ? o.seed : randomSeed(8);
  return { ...o, type: "illustration", seed, resolvedStyle: resolveStyle({ ...o, seed }) };
}

/** Generated artwork (landscape, gradient, soft, waves or shapes) as an SVG string. */
export function illustration(input: IllustrationInput = {}): string {
  return sceneSvg(resolveIllustration(input));
}

/** `/api/v1/photo?type=illustration` URL. Without a seed the API returns a new picture on every load. */
export function illustrationUrl(input: IllustrationInput = {}, baseUrl: string = DEFAULT_BASE_URL): string {
  const o = resolveIllustration(input);
  return loremlyPhotoUrl(trimBase(baseUrl), { ...o, mode: input.seed ? "seed" : "random" });
}

/* --------------------------------- photos --------------------------------- */

export interface PhotoInput extends SizeInput, PictureEffects {
  /** nature, ocean, city, architecture, food, animals, flowers, forest, or "any". */
  category?: PhotoCategory | "any";
  format?: "jpg" | "webp" | "png";
}

/** Same defaults and limits as the API (default 600×600, max 3000). */
export function resolvePhoto(input: PhotoInput = {}): PhotoOptions {
  const { width, height } = sizeOf(input);
  return parsePhotoParams(
    toParams({
      w: width,
      h: height,
      type: "photo",
      category: input.category,
      seed: input.seed,
      grayscale: input.grayscale,
      blur: input.blur,
      format: input.format,
    }),
  );
}

/**
 * URL of a real CC0 photo from Loremly's library, cropped to size by the API.
 * With a `seed` it is always the same photo; without one, a new photo on every load.
 */
export function photoUrl(input: PhotoInput = {}, baseUrl: string = DEFAULT_BASE_URL): string {
  return loremlyPhotoUrl(trimBase(baseUrl), resolvePhoto(input));
}

/* -------------------------------- snippets -------------------------------- */

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** `<img>` tag, like the site's "Copy as HTML". */
export function imgTag(src: string, opts: { width?: number; height?: number; alt?: string } = {}): string {
  const size = opts.width && opts.height ? ` width="${opts.width}" height="${opts.height}"` : "";
  return `<img src="${attr(src)}"${size} alt="${attr(opts.alt ?? "Placeholder image")}">`;
}

/** Markdown image, like the site's "Copy as Markdown". */
export function markdownImage(src: string, alt = "Placeholder image"): string {
  const url = src.replace(/[()\s]/g, (c) => (c === "(" ? "%28" : c === ")" ? "%29" : "%20"));
  return `![${alt.replace(/[[\]]/g, "")}](${url})`;
}

/** Turn an SVG string into a data: URI you can use as an <img> src or CSS background. */
export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Default alt text the site uses for each kind of image. */
export function defaultAlt(kind: "photo" | "illustration" | "placeholder", o?: PlaceholderOptions): string {
  if (kind === "photo") return "Placeholder photo";
  if (kind === "illustration") return "Placeholder illustration";
  return o ? o.text.trim() || `${o.width} × ${o.height} placeholder` : "Placeholder image";
}
