/**
 * Original, procedurally generated placeholder pictures ("Lorem Ipsum for photos").
 * Every picture is drawn by Loremly from a seed: no stock photos, no third-party images.
 * The same seed + options always produce the same picture.
 */
import { createRng, type Rng } from "./lorem/rng";

export type SceneStyle = "landscape" | "gradient" | "soft" | "waves" | "shapes";

export const SCENE_STYLES: { id: SceneStyle; label: string }[] = [
  { id: "landscape", label: "Landscape" },
  { id: "gradient", label: "Gradient" },
  { id: "soft", label: "Soft" },
  { id: "waves", label: "Waves" },
  { id: "shapes", label: "Shapes" },
];

export interface SceneOptions {
  width: number;
  height: number;
  seed: string;
  style: SceneStyle | "any";
  grayscale: boolean;
  /** 0 = off, 1–10 */
  blur: number;
}

/* ------------------------------ colour utils ------------------------------ */

function hsl(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
}

function mix(a: string, b: string, t: number): string {
  const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  const ch = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, "0");
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const between = (r: Rng, min: number, max: number) => min + r.next() * (max - min);

/* --------------------------------- styles --------------------------------- */

const SKIES = [
  { name: "dawn", top: "#7f9cd6", bottom: "#ffcfa6", sun: "#fff3d6", land: hsl(250, 25, 22), night: false },
  { name: "day", top: "#3d8fd9", bottom: "#bfe3f5", sun: "#fffbe8", land: hsl(150, 30, 18), night: false },
  { name: "sunset", top: "#3b2e6e", bottom: "#ff9a5a", sun: "#ffd27a", land: hsl(280, 30, 14), night: false },
  { name: "dusk", top: "#1f2550", bottom: "#c27aa8", sun: "#ffe3b0", land: hsl(260, 35, 12), night: false },
  { name: "night", top: "#070b1f", bottom: "#2b3a6b", sun: "#f4f1de", land: hsl(230, 35, 8), night: true },
];

function ridge(r: Rng, w: number, base: number, amp: number): [number, number][] {
  // Midpoint displacement for a natural-looking mountain line.
  let pts: [number, number][] = [
    [0, base - r.next() * amp],
    [w, base - r.next() * amp],
  ];
  let disp = amp;
  for (let it = 0; it < 7; it++) {
    const next: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      next.push(pts[i], [(x1 + x2) / 2, (y1 + y2) / 2 + (r.next() - 0.5) * disp]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    disp *= 0.55;
  }
  return pts;
}

function landscape(r: Rng, w: number, h: number): string {
  const sky = r.pick(SKIES);
  const m = Math.min(w, h);
  let out = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.top}"/><stop offset="1" stop-color="${sky.bottom}"/></linearGradient>`;
  out += `<radialGradient id="glow"><stop offset="0" stop-color="${sky.sun}" stop-opacity="0.65"/><stop offset="1" stop-color="${sky.sun}" stop-opacity="0"/></radialGradient></defs>`;
  out += `<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
  if (sky.night) {
    for (let i = 0; i < Math.round((w * h) / 9000) + 40; i++) {
      out += `<circle cx="${r1(r.next() * w)}" cy="${r1(r.next() * h * 0.6)}" r="${r1(between(r, 0.4, 1.4) * Math.max(1, m / 600))}" fill="#fff" opacity="${r1(between(r, 0.3, 0.9))}"/>`;
    }
  }
  const sx = r1(w * between(r, 0.2, 0.8));
  const sy = r1(h * between(r, 0.18, 0.42));
  const sr = r1(m * between(r, 0.05, 0.08));
  out += `<circle cx="${sx}" cy="${sy}" r="${r1(sr * 3.2)}" fill="url(#glow)"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${sky.sun}"/>`;
  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const t = (i + 1) / layers;
    const pts = ridge(r, w, h * (0.5 + i * 0.12), h * (0.22 - i * 0.03));
    const d = `M0,${h} ` + pts.map(([x, y]) => `L${r1(x)},${r1(y)}`).join(" ") + ` L${w},${h} Z`;
    out += `<path d="${d}" fill="${mix(sky.bottom, sky.land, 0.25 + t * 0.75)}"/>`;
  }
  return out;
}

function gradient(r: Rng, w: number, h: number): string {
  const hue = r.int(0, 359);
  const dark = r.chance(0.3);
  const base = dark ? hsl(hue, 45, 12) : hsl(hue, 60, 94);
  const big = Math.max(w, h);
  let out = `<defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r1(big * 0.12)}"/></filter></defs>`;
  out += `<rect width="${w}" height="${h}" fill="${base}"/><g filter="url(#soft)">`;
  const n = r.int(4, 6);
  for (let i = 0; i < n; i++) {
    const c = hsl(hue + r.int(-50, 80), r.int(65, 90), dark ? r.int(40, 60) : r.int(58, 75));
    out += `<circle cx="${r1(r.next() * w)}" cy="${r1(r.next() * h)}" r="${r1(big * between(r, 0.22, 0.45))}" fill="${c}" opacity="${r1(between(r, 0.7, 1))}"/>`;
  }
  return out + "</g>";
}

/** Light pastel gradient on a near-white background (used for blog covers). */
function soft(r: Rng, w: number, h: number): string {
  const hue = r.int(0, 359);
  const big = Math.max(w, h);
  let out = `<defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r1(big * 0.14)}"/></filter></defs>`;
  out += `<rect width="${w}" height="${h}" fill="${hsl(hue, 40, 98)}"/><g filter="url(#soft)">`;
  const n = r.int(3, 5);
  for (let i = 0; i < n; i++) {
    const c = hsl(hue + r.int(-40, 70), r.int(70, 90), r.int(84, 90));
    out += `<circle cx="${r1(r.next() * w)}" cy="${r1(r.next() * h)}" r="${r1(big * between(r, 0.2, 0.4))}" fill="${c}" opacity="${r1(between(r, 0.75, 1))}"/>`;
  }
  return out + "</g>";
}

function waves(r: Rng, w: number, h: number): string {
  const hue = r.chance(0.6) ? r.int(185, 235) : r.int(0, 359);
  let out = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hsl(hue + 20, 55, 82)}"/><stop offset="1" stop-color="${hsl(hue - 10, 70, 93)}"/></linearGradient></defs>`;
  out += `<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
  const bands = 5;
  for (let i = 0; i < bands; i++) {
    const y0 = h * (0.38 + i * 0.13);
    const amp = h * between(r, 0.025, 0.06);
    const len = w * between(r, 0.35, 0.9);
    const phase = r.next() * Math.PI * 2;
    const steps = 48;
    let d = `M0,${h} L0,${r1(y0 + Math.sin(phase) * amp)}`;
    for (let s = 1; s <= steps; s++) {
      const x = (w * s) / steps;
      d += ` L${r1(x)},${r1(y0 + Math.sin(phase + (x / len) * Math.PI * 2) * amp)}`;
    }
    d += ` L${w},${h} Z`;
    out += `<path d="${d}" fill="${hsl(hue + i * 4, 60, 68 - i * 10)}"/>`;
  }
  return out;
}

function shapes(r: Rng, w: number, h: number): string {
  const hue = r.int(0, 359);
  const palette = [hsl(hue, 70, 55), hsl(hue + 150, 60, 45), hsl(hue + 40, 85, 62), hsl(hue + 210, 35, 22), hsl(hue + 20, 30, 92)];
  const cols = Math.max(3, Math.round(w / (Math.min(w, h) / 3.5)));
  const cell = w / cols;
  const rows = Math.ceil(h / cell);
  let out = "";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = r1(x * cell);
      const py = r1(y * cell);
      const c = r1(cell);
      const bg = r.pick(palette);
      let fg = r.pick(palette);
      if (fg === bg) fg = palette[(palette.indexOf(bg) + 2) % palette.length];
      out += `<rect x="${px}" y="${py}" width="${c + 0.5}" height="${c + 0.5}" fill="${bg}"/>`;
      const kind = r.int(0, 5);
      const cx = r1(px + c / 2);
      const cy = r1(py + c / 2);
      if (kind === 0) out += `<circle cx="${cx}" cy="${cy}" r="${r1(c * 0.38)}" fill="${fg}"/>`;
      else if (kind === 1) {
        const corner = r.int(0, 3);
        const ox = corner % 2 ? px + c : px;
        const oy = corner > 1 ? py + c : py;
        out += `<path d="M${r1(ox)},${r1(oy)} m0,0 ${circleQuarter(ox, oy, c, corner)}" fill="${fg}"/>`;
      } else if (kind === 2) out += `<path d="M${px},${r1(py + c)} L${cx},${py} L${r1(px + c)},${r1(py + c)} Z" fill="${fg}"/>`;
      else if (kind === 3) out += `<path d="M${px},${cy} A${r1(c / 2)},${r1(c / 2)} 0 0 1 ${r1(px + c)},${cy} Z" fill="${fg}"/>`;
      else if (kind === 4) out += `<rect x="${r1(px + c * 0.25)}" y="${r1(py + c * 0.25)}" width="${r1(c * 0.5)}" height="${r1(c * 0.5)}" fill="${fg}"/>`;
    }
  }
  return out;
}

/** Quarter circle anchored at a cell corner (relative path after the initial M). */
function circleQuarter(ox: number, oy: number, c: number, corner: number): string {
  const sx = corner % 2 ? -1 : 1;
  const sy = corner > 1 ? -1 : 1;
  return `l${r1(sx * c)},0 a${r1(c)},${r1(c)} 0 0 ${sx * sy > 0 ? 1 : 0} ${r1(-sx * c)},${r1(sy * c)} Z`;
}

const DRAW: Record<SceneStyle, (r: Rng, w: number, h: number) => string> = { landscape, gradient, soft, waves, shapes };

/** Blur radius in pixels for a blur level of 1–10 (scales with image size). */
export const blurRadius = (o: Pick<SceneOptions, "blur" | "width" | "height">) =>
  o.blur > 0 ? r1((o.blur * Math.min(o.width, o.height)) / 160) : 0;

/** Resolve "any" to a concrete style for this seed. */
export function resolveStyle(o: SceneOptions): SceneStyle {
  if (o.style !== "any") return o.style;
  return createRng(`style|${o.seed}`).pick(SCENE_STYLES).id;
}

export function sceneSvg(o: SceneOptions): string {
  const { width: w, height: h } = o;
  const style = resolveStyle(o);
  const r = createRng(`${style}|${o.seed}`);
  let body = DRAW[style](r, w, h);

  const blurPx = blurRadius(o);
  if (o.grayscale || blurPx) {
    const prims =
      (o.grayscale ? `<feColorMatrix type="saturate" values="0"/>` : "") + (blurPx ? `<feGaussianBlur stdDeviation="${blurPx}"/>` : "");
    // Scale up slightly when blurring so the edges don't fade to transparent.
    const scale = r1((1 + (7 * blurPx) / Math.min(w, h)) * 100) / 100;
    const grow = blurPx ? `transform="translate(${w / 2} ${h / 2}) scale(${scale}) translate(${-w / 2} ${-h / 2})"` : "";
    body = `<defs><filter id="fx" x="-20%" y="-20%" width="140%" height="140%">${prims}</filter></defs><g filter="url(#fx)"><g ${grow}>${body}</g></g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}
