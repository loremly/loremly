import { englishPhrase, englishSentence, englishWords } from "./english";
import { FLAVORS, parseCustomWords } from "./flavors";
import { clampCount, type Length, type LoremOptions } from "./options";
import { createRng, type Rng } from "./rng";

/* ------------------------------------------------------------------ */
/* Document model                                                      */
/* ------------------------------------------------------------------ */

export type Inline =
  | { t: "text"; v: string }
  | { t: "strong"; v: string }
  | { t: "em"; v: string }
  | { t: "link"; v: string; href: string };

export type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; inlines: Inline[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string; cite: string }
  | { type: "code"; lang: string; code: string }
  | { type: "table"; head: string[]; rows: string[][] };

export interface LoremResult {
  blocks: Block[];
  /** Flat list of the generated units (paragraph strings, sentences, words…). Used by JSON. */
  items: string[];
  /** True when rich elements were requested and applied. */
  rich: boolean;
}

/* ------------------------------------------------------------------ */
/* Word sources                                                        */
/* ------------------------------------------------------------------ */

interface Source {
  opener: string;
  sentence(r: Rng, len: Length): string;
  words(r: Rng, n: number): string[];
  phrase(r: Rng): string;
}

const SENTENCE_WORDS: Record<Length, [number, number]> = {
  short: [5, 9],
  medium: [7, 14],
  long: [10, 20],
  mixed: [4, 20],
};
const PARAGRAPH_SENTENCES: Record<Length, [number, number]> = {
  short: [2, 3],
  medium: [4, 6],
  long: [7, 10],
  mixed: [2, 9],
};

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

function bankSource(bank: readonly string[], opener: string): Source {
  const words = (r: Rng, n: number) => {
    const out: string[] = [];
    let prev = "";
    for (let i = 0; i < n; i++) {
      let w = r.pick(bank);
      // avoid immediate repeats when the bank allows it
      if (w === prev && bank.length > 1) w = r.pick(bank);
      out.push(w);
      prev = w;
    }
    return out;
  };
  return {
    opener,
    words,
    sentence(r, len) {
      const [min, max] = SENTENCE_WORDS[len];
      const w = words(r, r.int(min, max));
      if (w.length > 7 && r.chance(0.55)) {
        const at = r.int(2, w.length - 3);
        w[at] = w[at] + ",";
      }
      return cap(w.join(" ")) + ".";
    },
    phrase: (r) => cap(words(r, r.int(2, 5)).join(" ")),
  };
}

const englishSource: Source = {
  opener: FLAVORS.english.opener,
  sentence: (r) => englishSentence(r),
  words: (r, n) => englishWords(r, n),
  phrase: (r) => cap(englishPhrase(r)),
};

function getSource(o: LoremOptions): Source {
  if (o.flavor === "english") return englishSource;
  if (o.flavor === "custom") {
    const custom = parseCustomWords(o.customWords);
    if (custom.length > 0) return bankSource(custom, "");
    return bankSource(FLAVORS.latin.words, FLAVORS.latin.opener);
  }
  const f = FLAVORS[o.flavor];
  return bankSource(f.words, f.opener);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function paragraphText(src: Source, r: Rng, len: Length): string {
  const [min, max] = PARAGRAPH_SENTENCES[len];
  const n = r.int(min, max);
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(src.sentence(r, len));
  return out.join(" ");
}

const stripPunct = (s: string) => s.replace(/[.,!?;:]/g, "");
const slug = (s: string) =>
  stripPunct(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page";

/** Wrap a few random word ranges in strong/em/link marks. */
function decorate(text: string, r: Rng, kinds: ("strong" | "em" | "link")[]): Inline[] {
  const words = text.split(" ");
  const marks: { start: number; end: number; kind: "strong" | "em" | "link" }[] = [];
  for (const kind of kinds) {
    if (!r.chance(kind === "link" ? 0.6 : 0.75) || words.length < 6) continue;
    for (let attempt = 0; attempt < 6; attempt++) {
      const span = r.int(1, 3);
      const start = r.int(1, Math.max(1, words.length - span - 1));
      const end = Math.min(words.length - 1, start + span - 1);
      if (marks.some((m) => start <= m.end + 1 && end >= m.start - 1)) continue;
      // never span across a sentence boundary or a comma, and never start right after one
      if (words.slice(start - 1, end).some((w) => /[.,!?;:]$/.test(w))) continue;
      marks.push({ start, end, kind });
      break;
    }
  }
  marks.sort((a, b) => a.start - b.start);

  const inlines: Inline[] = [];
  let cursor = 0;
  const pushText = (s: string) => {
    if (!s) return;
    const last = inlines[inlines.length - 1];
    if (last && last.t === "text") last.v += s;
    else inlines.push({ t: "text", v: s });
  };
  for (const m of marks) {
    pushText(words.slice(cursor, m.start).join(" ") + " ");
    const raw = words.slice(m.start, m.end + 1).join(" ");
    const trail = raw.match(/[.,!?;:]+$/)?.[0] ?? "";
    const core = trail ? raw.slice(0, -trail.length) : raw;
    if (m.kind === "link") inlines.push({ t: "link", v: core, href: `https://example.com/${slug(core)}` });
    else inlines.push({ t: m.kind, v: core });
    pushText(trail + (m.end + 1 < words.length ? " " : ""));
    cursor = m.end + 1;
  }
  pushText(words.slice(cursor).join(" "));
  return inlines;
}

function codeSnippet(r: Rng): string {
  const w = () => r.pick(FLAVORS.latin.words).replace(/[^a-z]/g, "") || "lorem";
  const camel = () => w() + cap(w());
  const a = camel(), b = w(), c = w(), d = camel();
  const templates = [
    `function ${a}(${b}) {\n  const ${c} = ${b}.filter(Boolean);\n  return ${c}.map((item) => item.${d});\n}`,
    `const ${a} = async (${b}) => {\n  const res = await fetch("/api/${c}");\n  return res.json();\n};`,
    `export const ${a} = {\n  ${b}: true,\n  ${c}: ${r.int(2, 99)},\n  ${d}: "${w()} ${w()}",\n};`,
  ];
  return r.pick(templates);
}

function tableBlock(src: Source, r: Rng): Block {
  const head = [cap(src.words(r, 1)[0]), cap(src.words(r, 1)[0]), cap(src.words(r, 1)[0])];
  const rows: string[][] = [];
  const n = r.int(3, 4);
  for (let i = 0; i < n; i++) {
    rows.push([cap(src.words(r, r.int(1, 2)).join(" ")), String(r.int(10, 999)), `${r.int(1, 99)}%`]);
  }
  return { type: "table", head, rows };
}

const listItems = (src: Source, r: Rng, n: number) =>
  Array.from({ length: n }, () => src.phrase(r));

/** Indices (after which paragraph) to insert an extra element. Spread evenly-ish. */
function slots(r: Rng, paragraphs: number, every: number): number[] {
  const count = Math.max(1, Math.floor(paragraphs / every));
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const lo = Math.floor((i * paragraphs) / count);
    const hi = Math.max(lo, Math.floor(((i + 1) * paragraphs) / count) - 1);
    out.push(r.int(lo, hi));
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Main entry                                                          */
/* ------------------------------------------------------------------ */

export function generateLorem(input: LoremOptions): LoremResult {
  const o = { ...input, count: clampCount(input.unit, input.count) };
  const r = createRng(`${o.seed}|${o.flavor}|${o.unit}|${o.length}`);
  const src = getSource(o);
  const opener = o.startWith ? src.opener : "";

  switch (o.unit) {
    case "words": {
      // Build whole sentences, then cut the last one so the total is exact.
      const sentences: string[][] = [];
      let total = 0;
      if (opener) {
        const w = opener.split(" ");
        sentences.push(w);
        total += w.length;
      }
      while (total < o.count) {
        const w = src.sentence(r, o.length).split(" ");
        sentences.push(w);
        total += w.length;
      }
      let excess = total - o.count;
      while (excess > 0) {
        const last = sentences[sentences.length - 1];
        if (last.length <= excess) {
          excess -= last.length;
          sentences.pop();
        } else {
          last.splice(last.length - excess, excess);
          last[last.length - 1] = last[last.length - 1].replace(/[.,!?;:]+$/, "") + ".";
          excess = 0;
        }
      }
      const text = sentences.map((s) => s.join(" ")).join(" ");
      const items = sentences.flat().map(stripPunct);
      return { blocks: [{ type: "paragraph", inlines: [{ t: "text", v: text }] }], items, rich: false };
    }

    case "characters": {
      let text = opener;
      while (text.length < o.count) text += (text ? " " : "") + src.sentence(r, o.length);
      text = text.slice(0, o.count);
      // avoid ending on a space; finish with a period when we have room
      text = text.replace(/\s+$/, "");
      if (o.count > 3 && !/[.!?]$/.test(text)) text = text.slice(0, o.count - 1).replace(/[\s,]+$/, "") + ".";
      return { blocks: [{ type: "paragraph", inlines: [{ t: "text", v: text }] }], items: [text], rich: false };
    }

    case "sentences": {
      const sentences = Array.from({ length: o.count }, () => src.sentence(r, o.length));
      if (opener) sentences[0] = opener;
      // group into readable paragraphs of ~5 sentences
      const blocks: Block[] = [];
      for (let i = 0; i < sentences.length; i += 5) {
        blocks.push({ type: "paragraph", inlines: [{ t: "text", v: sentences.slice(i, i + 5).join(" ") }] });
      }
      return { blocks, items: sentences, rich: false };
    }

    case "lists": {
      const items = listItems(src, r, o.count);
      if (opener) items[0] = opener.replace(/[.!?]$/, "");
      const ordered = o.elements.includes("ol") && !o.elements.includes("ul");
      return { blocks: [{ type: "list", ordered, items }], items, rich: false };
    }

    case "paragraphs":
    default: {
      const paragraphs = Array.from({ length: o.count }, () => paragraphText(src, r, o.length));
      if (opener) paragraphs[0] = `${opener} ${paragraphs[0]}`;

      const els = new Set(o.elements);
      const inlineKinds = [
        ...(els.has("emphasis") ? (["strong", "em"] as const) : []),
        ...(els.has("links") ? (["link"] as const) : []),
      ];

      const extras = new Map<number, Block[]>();
      const add = (after: number, b: Block) => extras.set(after, [...(extras.get(after) ?? []), b]);
      if (els.has("ul")) for (const s of slots(r, o.count, 4)) add(s, { type: "list", ordered: false, items: listItems(src, r, r.int(3, 5)) });
      if (els.has("ol")) for (const s of slots(r, o.count, 5)) add(s, { type: "list", ordered: true, items: listItems(src, r, r.int(3, 5)) });
      if (els.has("blockquote")) for (const s of slots(r, o.count, 5)) add(s, { type: "quote", text: src.sentence(r, "medium"), cite: src.phrase(r).split(" ").slice(0, 2).map(cap).join(" ") });
      if (els.has("code")) for (const s of slots(r, o.count, 6)) add(s, { type: "code", lang: "js", code: codeSnippet(r) });
      if (els.has("table")) for (const s of slots(r, o.count, 8)) add(s, tableBlock(src, r));

      const blocks: Block[] = [];
      paragraphs.forEach((p, i) => {
        if (els.has("headings")) {
          if (i === 0) blocks.push({ type: "heading", level: 2, text: src.phrase(r) });
          else if (i % 3 === 0 || (i > 0 && r.chance(0.2))) blocks.push({ type: "heading", level: 3, text: src.phrase(r) });
        }
        blocks.push({
          type: "paragraph",
          inlines: inlineKinds.length ? decorate(p, r, [...inlineKinds]) : [{ t: "text", v: p }],
        });
        for (const b of extras.get(i) ?? []) blocks.push(b);
      });

      return { blocks, items: paragraphs, rich: els.size > 0 };
    }
  }
}
