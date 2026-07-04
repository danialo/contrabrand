// §2.6 — the world names the drug for what it IS, not what the lab calls it.
// Weighted grammar over ingredient/quality/danger token pools; style follows quality.

import type { Product } from "./process";

const TOKENS: Record<string, string[]> = {
  "Spark Base":    ["spark", "zip", "volt", "bright", "rush"],
  "Velvet Binder": ["velvet", "silk", "hush", "soft", "glide"],
  "Glass Bloom":   ["glass", "bloom", "prism", "shine", "halo"],
  "Grave Salt":    ["grave", "bone", "ash", "dusk", "sink"],
  "Neon Spores":   ["neon", "spore", "fuzz", "dream", "color"],
  "Chalk Dust":    ["chalk", "dust", "pale", "cut", "powder"],
};
const PREMIUM = ["line", "silver", "prime", "crown", "velvet"];
const DIRTY   = ["static", "gutter", "cracked", "pale", "bad"];
const DANGER  = ["bite", "burn", "shatter", "viper"];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Same ingredients name differently by quality (§2.6): style follows the product. */
export function generateName(amounts: Record<string, number>, product: Product): string {
  const sorted = Object.entries(amounts)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
  if (sorted.length === 0) return "Nothing";

  const t1 = pick(TOKENS[sorted[0]]);
  const t2 = sorted[1] ? pick(TOKENS[sorted[1]]) : pick(TOKENS[sorted[0]]);
  const q = product.quality;
  const premium = q.pur >= 65 && q.tox < 30;
  const dirty = q.pur < 40 || q.tox >= 50;

  const roll = Math.random();
  if (premium) {
    if (roll < 0.35) return cap(t1) + t2;             // "Glassrush"
    if (roll < 0.65) return `${cap(t1)} ${cap(t2)}`;  // "Prism Velvet"
    return cap(t1) + pick(PREMIUM);                    // "Brightline"
  }
  if (dirty) {
    if (roll < 0.4) return `${cap(pick(DIRTY))} ${cap(t1)}`; // "Static Bloom"
    if (roll < 0.7) return cap(t1) + pick(DANGER);           // "Glassbite"
    return cap(pick(DIRTY)) + t2;                            // "Gutterzip"
  }
  if (roll < 0.5) return cap(t1) + t2;
  return `${cap(t1)} ${cap(t2)}`;
}

/** District slang mutation stub (§2.6): repeated sales shorten/corrupt the name. */
export function slangLine(brand: string, segName: string, saleCount: number): string | null {
  if (saleCount === 3) {
    const short = brand.split(/\s+/).pop()!.replace(/^[a-z]/, ch => ch.toUpperCase());
    return `${segName} buyers shortened "${brand}" to "${short}." Two dealers now ask for it by name.`;
  }
  if (saleCount === 6) {
    return `Police reports are tracking a new "${brand.toLowerCase()}-type" compound.`;
  }
  return null;
}

/** Layer-1 street read (§4.5): what the corner calls the vibe. */
export function streetRead(product: Product): string {
  const [stim, eup, psy, sed] = product.effects;
  const q = product.quality;
  const adj: string[] = [];
  if (q.pur >= 70) adj.push("clean"); else if (q.pur < 35) adj.push("dirty");
  if (q.smooth >= 70) adj.push("smooth");
  if (q.tox >= 50) adj.push("dangerous");
  let noun = "compound";
  if (psy >= 40) noun = eup >= 40 ? "euphoric psychedelic" : "psychedelic";
  else if (stim >= 40) noun = eup >= 40 ? "euphoric upper" : "upper";
  else if (sed >= 40) noun = eup >= 30 ? "dreamy downer" : "downer";
  else if (eup >= 40) noun = "euphoriant";
  return `${adj.join(" ")} ${noun}`.trim();
}
