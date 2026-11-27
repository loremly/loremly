/** The public Loremly site. Pass your own base URL to the URL helpers if you self-host. */
export const DEFAULT_BASE_URL = "https://www.loremly.com";

export const trimBase = (base: string) => base.replace(/\/+$/, "");

export function stripUndefined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** Build URLSearchParams, skipping undefined/null/false values. */
export function toParams(entries: Record<string, string | number | boolean | undefined | null>): URLSearchParams {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(entries)) {
    if (v === undefined || v === null || v === false) continue;
    p.set(k, v === true ? "1" : String(v));
  }
  return p;
}
