import type { Rng } from "./rng";

/**
 * A tiny phrase grammar that yields readable (if whimsical) English sentences.
 * Better than random word salad when stakeholders review copy layouts.
 */

const ADJ = [
  "quiet", "bright", "curious", "modern", "simple", "bold", "gentle", "clever", "warm",
  "fresh", "honest", "careful", "patient", "vivid", "small", "early", "steady", "friendly",
  "golden", "open", "thoughtful", "busy", "calm", "playful", "useful",
];
const NOUN = [
  "team", "garden", "river", "city", "idea", "story", "window", "library", "journey",
  "product", "morning", "letter", "studio", "market", "bridge", "kitchen", "project",
  "neighbor", "design", "harbor", "meeting", "notebook", "village", "season", "plan",
];
const NOUN_PL = [
  "people", "visitors", "details", "colors", "pages", "friends", "streets", "ideas",
  "teams", "stories", "readers", "builders", "moments", "plans", "voices",
];
const VERB = [
  "shapes", "follows", "brings", "builds", "finds", "welcomes", "changes", "explores",
  "supports", "connects", "reveals", "carries", "invites", "guides", "improves",
];
const VERB_PL = [
  "gather", "wander", "listen", "create", "share", "return", "notice", "grow", "move",
  "work", "learn", "wait", "laugh", "travel", "begin",
];
const ADV = [
  "slowly", "quietly", "together", "every day", "with care", "at dawn", "once again",
  "without hurry", "by design", "for a while", "as planned", "in silence",
];
const PREP = ["across", "beside", "through", "near", "under", "around", "beyond", "toward", "inside"];
const CONJ = ["and", "but", "while", "so", "because", "although"];

const det = (r: Rng) => r.pick(["the", "a", "every", "one", "this", "our"]);

function clauseSingular(r: Rng): string {
  const parts = [det(r)];
  if (r.chance(0.6)) parts.push(r.pick(ADJ));
  parts.push(r.pick(NOUN), r.pick(VERB), det(r));
  if (r.chance(0.4)) parts.push(r.pick(ADJ));
  parts.push(r.pick(NOUN));
  if (r.chance(0.45)) parts.push(r.pick(PREP), "the", r.pick(NOUN));
  return parts.join(" ");
}

function clausePlural(r: Rng): string {
  const parts: string[] = [];
  if (r.chance(0.5)) parts.push(r.pick(ADJ));
  parts.push(r.pick(NOUN_PL), r.pick(VERB_PL));
  if (r.chance(0.6)) parts.push(r.pick(ADV));
  if (r.chance(0.5)) parts.push(r.pick(PREP), "the", r.pick(NOUN));
  return parts.join(" ");
}

const clause = (r: Rng) => (r.chance(0.55) ? clauseSingular(r) : clausePlural(r));

export function englishSentence(r: Rng): string {
  let s = clause(r);
  if (r.chance(0.4)) s += `, ${r.pick(CONJ)} ${clause(r)}`;
  const end = r.chance(0.08) ? "?" : r.chance(0.05) ? "!" : ".";
  return s.charAt(0).toUpperCase() + s.slice(1) + end;
}

/** Flat word stream for "words"/"characters" units. */
export function englishWords(r: Rng, count: number): string[] {
  const out: string[] = [];
  while (out.length < count) {
    out.push(...englishSentence(r).replace(/[.?!,]/g, "").toLowerCase().split(" "));
  }
  return out.slice(0, count);
}

/** Short title-ish phrase for headings and list items. */
export function englishPhrase(r: Rng): string {
  const p = r.chance(0.5)
    ? `${r.pick(ADJ)} ${r.pick(NOUN_PL)} ${r.pick(VERB_PL)} ${r.pick(ADV)}`
    : `the ${r.pick(ADJ)} ${r.pick(NOUN)} ${r.pick(PREP)} the ${r.pick(NOUN)}`;
  return p;
}
