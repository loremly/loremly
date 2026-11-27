import type { Block, Inline, LoremResult } from "./generate";
import type { Format } from "./options";

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const inlineText = (inlines: Inline[]) => inlines.map((i) => i.v).join("");

/* ---------------------------- plain text ---------------------------- */

function toText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading": return b.text;
        case "paragraph": return inlineText(b.inlines);
        case "list": return b.items.map((it, i) => (b.ordered ? `${i + 1}. ${it}` : `• ${it}`)).join("\n");
        case "quote": return `“${b.text}”\n— ${b.cite}`;
        case "code": return b.code;
        case "table": return [b.head, ...b.rows].map((row) => row.join("\t")).join("\n");
      }
    })
    .join("\n\n");
}

/* ------------------------------- HTML ------------------------------- */

function inlineHtml(inlines: Inline[]): string {
  return inlines
    .map((i) => {
      const v = escapeHtml(i.v);
      switch (i.t) {
        case "strong": return `<strong>${v}</strong>`;
        case "em": return `<em>${v}</em>`;
        case "link": return `<a href="${escapeHtml(i.href)}">${v}</a>`;
        default: return v;
      }
    })
    .join("");
}

function toHtml(blocks: Block[], jsx = false): string {
  const codeBody = (code: string) =>
    jsx ? `{\`${code.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")}\`}` : escapeHtml(code);
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading": return `<h${b.level}>${escapeHtml(b.text)}</h${b.level}>`;
        case "paragraph": return `<p>${inlineHtml(b.inlines)}</p>`;
        case "list": {
          const tag = b.ordered ? "ol" : "ul";
          return `<${tag}>\n${b.items.map((it) => `  <li>${escapeHtml(it)}</li>`).join("\n")}\n</${tag}>`;
        }
        case "quote":
          return `<blockquote>\n  <p>${escapeHtml(b.text)}</p>\n  <cite>${escapeHtml(b.cite)}</cite>\n</blockquote>`;
        case "code":
          return `<pre><code${jsx ? ` className="language-${b.lang}"` : ` class="language-${b.lang}"`}>${codeBody(b.code)}</code></pre>`;
        case "table":
          return [
            "<table>",
            `  <thead><tr>${b.head.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>`,
            "  <tbody>",
            ...b.rows.map((row) => `    <tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`),
            "  </tbody>",
            "</table>",
          ].join("\n");
      }
    })
    .join("\n\n");
}

/* ----------------------------- Markdown ----------------------------- */

const mdEscape = (s: string) => s.replace(/([*_`[\]\\#|])/g, "\\$1");

function inlineMd(inlines: Inline[]): string {
  return inlines
    .map((i) => {
      const v = mdEscape(i.v);
      switch (i.t) {
        case "strong": return `**${v}**`;
        case "em": return `*${v}*`;
        case "link": return `[${v}](${i.href})`;
        default: return v;
      }
    })
    .join("");
}

function toMarkdown(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading": return `${"#".repeat(b.level)} ${mdEscape(b.text)}`;
        case "paragraph": return inlineMd(b.inlines);
        case "list": return b.items.map((it, i) => `${b.ordered ? `${i + 1}.` : "-"} ${mdEscape(it)}`).join("\n");
        case "quote": return `> ${mdEscape(b.text)}\n>\n> — ${mdEscape(b.cite)}`;
        case "code": return "```" + b.lang + "\n" + b.code + "\n```";
        case "table":
          return [
            `| ${b.head.map(mdEscape).join(" | ")} |`,
            `| ${b.head.map(() => "---").join(" | ")} |`,
            ...b.rows.map((row) => `| ${row.map(mdEscape).join(" | ")} |`),
          ].join("\n");
      }
    })
    .join("\n\n");
}

/* ------------------------------ public ------------------------------ */

export function render(result: LoremResult, format: Format): string {
  switch (format) {
    case "html": return toHtml(result.blocks);
    case "jsx": return `<>\n${toHtml(result.blocks, true)}\n</>`;
    case "markdown": return toMarkdown(result.blocks);
    case "json":
      return JSON.stringify(result.rich ? result.blocks : result.items, null, 2);
    case "text":
    default:
      return toText(result.blocks);
  }
}

/** HTML used for the visual preview pane (always escaped, never user HTML). */
export const renderPreviewHtml = (result: LoremResult) => toHtml(result.blocks);

export interface Stats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingSeconds: number;
}

export function stats(result: LoremResult): Stats {
  const text = toText(result.blocks);
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return {
    words,
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, "").length,
    sentences: (text.match(/[.!?](\s|$)/g) ?? []).length,
    paragraphs: result.blocks.filter((b) => b.type === "paragraph").length,
    readingSeconds: Math.max(1, Math.round((words / 238) * 60)),
  };
}
