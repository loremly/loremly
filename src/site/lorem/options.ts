import { FLAVOR_LIST, type FlavorId } from "./flavors";

export type Unit = "paragraphs" | "sentences" | "words" | "lists" | "characters";
export type Length = "short" | "medium" | "long" | "mixed";
export type Format = "text" | "html" | "markdown" | "json" | "jsx";
export type ElementKey =
  | "headings"
  | "emphasis"
  | "links"
  | "ul"
  | "ol"
  | "blockquote"
  | "code"
  | "table";

export interface LoremOptions {
  unit: Unit;
  count: number;
  flavor: FlavorId;
  length: Length;
  startWith: boolean;
  format: Format;
  elements: ElementKey[];
  seed: string;
  customWords: string;
}

export const UNITS: { id: Unit; label: string; singular: string }[] = [
  { id: "paragraphs", label: "Paragraphs", singular: "paragraph" },
  { id: "sentences", label: "Sentences", singular: "sentence" },
  { id: "words", label: "Words", singular: "word" },
  { id: "lists", label: "List items", singular: "list item" },
  { id: "characters", label: "Characters", singular: "character" },
];

export const LENGTHS: { id: Length; label: string }[] = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Long" },
  { id: "mixed", label: "Mixed" },
];

export const FORMATS: { id: Format; label: string; ext: string; mime: string }[] = [
  { id: "text", label: "Plain text", ext: "txt", mime: "text/plain" },
  { id: "html", label: "HTML", ext: "html", mime: "text/html" },
  { id: "markdown", label: "Markdown", ext: "md", mime: "text/markdown" },
  { id: "json", label: "JSON", ext: "json", mime: "application/json" },
  { id: "jsx", label: "JSX", ext: "jsx", mime: "text/plain" },
];

export const ELEMENTS: { id: ElementKey; label: string; hint: string }[] = [
  { id: "headings", label: "Headings", hint: "H2 / H3 section titles" },
  { id: "emphasis", label: "Bold & italic", hint: "Inline <strong> and <em>" },
  { id: "links", label: "Links", hint: "Inline anchor links" },
  { id: "ul", label: "Bulleted list", hint: "<ul> between paragraphs" },
  { id: "ol", label: "Numbered list", hint: "<ol> between paragraphs" },
  { id: "blockquote", label: "Blockquote", hint: "Pull quote with citation" },
  { id: "code", label: "Code block", hint: "<pre><code> snippet" },
  { id: "table", label: "Table", hint: "Simple data table" },
];

/** Hard caps keep the UI snappy and the public API cheap. */
export const LIMITS: Record<Unit, { min: number; max: number; default: number }> = {
  paragraphs: { min: 1, max: 100, default: 4 },
  sentences: { min: 1, max: 500, default: 8 },
  words: { min: 1, max: 10000, default: 100 },
  lists: { min: 1, max: 200, default: 6 },
  characters: { min: 1, max: 50000, default: 160 },
};

export const DEFAULT_OPTIONS: LoremOptions = {
  unit: "paragraphs",
  count: LIMITS.paragraphs.default,
  flavor: "latin",
  length: "medium",
  startWith: true,
  format: "text",
  elements: [],
  seed: "loremly",
  customWords: "",
};

export function clampCount(unit: Unit, n: number): number {
  const { min, max, default: d } = LIMITS[unit];
  if (!Number.isFinite(n)) return d;
  return Math.min(max, Math.max(min, Math.round(n)));
}

const isOneOf = <T extends string>(list: { id: T }[], v: unknown): v is T =>
  typeof v === "string" && list.some((x) => x.id === v);

/**
 * Parse options from URL search params. Shared by the shareable-link feature
 * and the public REST API so both accept exactly the same parameters.
 */
export function parseOptions(params: URLSearchParams, base: LoremOptions = DEFAULT_OPTIONS): LoremOptions {
  const o: LoremOptions = { ...base, elements: [...base.elements] };
  const unit = params.get("unit") ?? params.get("type");
  if (isOneOf(UNITS, unit)) o.unit = unit;
  const count = params.get("count") ?? params.get("n");
  o.count = clampCount(o.unit, count === null ? (unit ? LIMITS[o.unit].default : o.count) : Number(count));
  const flavor = params.get("flavor");
  if (isOneOf(FLAVOR_LIST, flavor)) o.flavor = flavor;
  const length = params.get("length");
  if (isOneOf(LENGTHS, length)) o.length = length;
  const format = params.get("format");
  if (isOneOf(FORMATS, format)) o.format = format;
  const start = params.get("start");
  if (start !== null) o.startWith = start !== "0" && start !== "false";
  const els = params.get("elements");
  if (els !== null) {
    o.elements = els
      .split(",")
      .map((e) => e.trim())
      .filter((e): e is ElementKey => isOneOf(ELEMENTS, e));
  }
  const seed = params.get("seed");
  if (seed) o.seed = seed.slice(0, 64);
  const words = params.get("words");
  if (words) o.customWords = words.slice(0, 5000);
  return o;
}

/** Serialize only non-default values to keep share links short. */
export function serializeOptions(o: LoremOptions): URLSearchParams {
  const p = new URLSearchParams();
  const d = DEFAULT_OPTIONS;
  if (o.unit !== d.unit) p.set("unit", o.unit);
  if (o.count !== LIMITS[o.unit].default) p.set("count", String(o.count));
  if (o.flavor !== d.flavor) p.set("flavor", o.flavor);
  if (o.length !== d.length) p.set("length", o.length);
  if (o.startWith !== d.startWith) p.set("start", o.startWith ? "1" : "0");
  if (o.format !== d.format) p.set("format", o.format);
  if (o.elements.length) p.set("elements", o.elements.join(","));
  p.set("seed", o.seed);
  if (o.flavor === "custom" && o.customWords) p.set("words", o.customWords);
  return p;
}
