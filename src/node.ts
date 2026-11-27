/**
 * Node-only helpers: image files (PNG/JPG/WebP) and photo downloads.
 * PNG/JPG/WebP need the optional "sharp" package (`npm install sharp`); SVG never does.
 * Everything from "loremly" is re-exported here too.
 */
import type { Sharp } from "sharp";
import {
  photoUrl,
  resolveIllustration,
  resolvePlaceholder,
  type IllustrationInput,
  type PhotoInput,
  type PlaceholderInput,
} from "./images";
import { placeholderSvg } from "./site/images";
import { blurRadius, sceneSvg, type SceneStyle } from "./site/scenes";
import { DEFAULT_BASE_URL } from "./util";

export * from "./index";
export { default } from "./index";

export interface ImageFile {
  data: Buffer;
  /** MIME type, e.g. "image/png". */
  type: string;
  /** File extension without the dot, e.g. "png". */
  ext: string;
  width: number;
  height: number;
}

const MIME: Record<string, string> = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

type SharpFactory = (input?: Buffer) => Sharp;
let sharpPromise: Promise<SharpFactory> | undefined;

async function loadSharp(): Promise<SharpFactory> {
  sharpPromise ??= import("sharp")
    .then((m) => (m.default ?? m) as unknown as SharpFactory)
    .catch(() => {
      sharpPromise = undefined;
      throw new Error('PNG, JPG and WebP output needs the "sharp" package. Install it with: npm install sharp');
    });
  return sharpPromise;
}

/** Same encoder settings as the API. */
async function encode(img: Sharp, format: "png" | "jpg" | "webp"): Promise<Buffer> {
  if (format === "webp") return img.webp({ quality: 82 }).toBuffer();
  if (format === "png") return img.png({ compressionLevel: 8 }).toBuffer();
  return img.jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

/** Solid-colour placeholder as an SVG or PNG file (PNG max 2000×2000, like the API). */
export async function renderPlaceholder(input: PlaceholderInput = {}): Promise<ImageFile> {
  const o = resolvePlaceholder(input);
  const svg = placeholderSvg(o);
  const base = { width: o.width, height: o.height, ext: o.format, type: MIME[o.format] };
  if (o.format === "svg") return { ...base, data: Buffer.from(svg) };
  const sharp = await loadSharp();
  return { ...base, data: await sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer() };
}

/**
 * Generated illustration as an SVG, PNG, JPG or WebP file. Rendered exactly like the API.
 * Defaults to SVG (no extra packages); png/jpg/webp need "sharp".
 */
export async function renderIllustration(
  input: IllustrationInput = {},
): Promise<ImageFile & { seed: string; style: SceneStyle }> {
  const o = resolveIllustration({ ...input, format: input.format ?? "svg" });
  const meta = { width: o.width, height: o.height, ext: o.format, type: MIME[o.format], seed: o.seed, style: o.resolvedStyle };
  if (o.format === "svg") return { ...meta, data: Buffer.from(sceneSvg(o)) };

  // Raster: draw without SVG filters, then apply effects with sharp (clean edges), as the API does.
  const sharp = await loadSharp();
  let img = sharp(Buffer.from(sceneSvg({ ...o, grayscale: false, blur: 0 }))).flatten({ background: "#ffffff" });
  if (o.grayscale) img = img.grayscale();
  const sigma = blurRadius(o);
  if (sigma > 0) img = img.blur(Math.max(0.3, sigma));
  return { ...meta, data: await encode(img, o.format as "png" | "jpg" | "webp") };
}

export interface FetchPhotoOptions {
  /** Loremly site to download from. Default https://www.loremly.com */
  baseUrl?: string;
  /** Custom fetch (for proxies or tests). Default: global fetch. */
  fetch?: typeof fetch;
  signal?: AbortSignal;
  /** Give up after this many milliseconds (ignored when `signal` is passed). Default 30000. */
  timeoutMs?: number;
}

/**
 * Download a real CC0 photo from Loremly's library, cropped to size.
 * The photo library is too large to ship in the package, so this calls the public API.
 */
export async function fetchPhoto(input: PhotoInput = {}, opts: FetchPhotoOptions = {}): Promise<ImageFile & { seed: string; url: string }> {
  const url = photoUrl(input, opts.baseUrl ?? DEFAULT_BASE_URL);
  const doFetch = opts.fetch ?? globalThis.fetch;
  if (!doFetch) throw new Error("fetch is not available. Use Node 20+ or pass opts.fetch.");
  const res = await doFetch(url, { signal: opts.signal ?? AbortSignal.timeout(opts.timeoutMs ?? 30_000) }).catch((err: Error) => {
    throw new Error(
      err.name === "TimeoutError" ? `Timed out downloading photo from ${url}` : `Could not reach ${url}: ${err.message}`,
    );
  });
  const type = res.headers.get("content-type")?.split(";")[0].trim() ?? "";
  if (!res.ok || !type.startsWith("image/")) {
    throw new Error(`Could not download photo (${res.status} ${res.statusText || type}) from ${url}`);
  }
  const ext = Object.keys(MIME).find((k) => MIME[k] === type) ?? "jpg";
  const { searchParams } = new URL(url);
  return {
    data: Buffer.from(await res.arrayBuffer()),
    type,
    ext,
    width: Number(searchParams.get("w")),
    height: Number(searchParams.get("h")),
    seed: res.headers.get("x-image-seed") ?? searchParams.get("seed") ?? "",
    url,
  };
}
