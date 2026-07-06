// M2 Market Memory — brand + drift & lineage (§2.5).
// A brand is a NAME anchored to a RECIPE. A recipe is a reproducible process with
// tolerances: stay inside and the batch IS the brand; drift and it becomes a named
// VARIANT ("Gutter Halo") with partial equity; go too far and selling under the name
// is self-counterfeiting. The same consistency that builds the brand builds the case.

import { ratios, type Recipe } from "./recipe";

export interface Brand {
  /** the recipe this name was built on — drift is measured against it */
  anchor: Recipe;
  totalSales: number;
  rep: Record<string, number>;        // 0..100 per segment
  perSegSales: Record<string, number>;
  streetNames: Record<string, string>; // slang mutation once a market knows you
  variants: Record<string, true>;      // lineage names already coined
  retired: boolean;
}

export type BrandBook = Record<string, Brand>;

/** Drift tolerance bands (§2.5): same product / family variant / different product. */
export const DRIFT_SAME = 0.10;
export const DRIFT_FAMILY = 0.30;

export function newBrandBook(): BrandBook {
  return {};
}

/** Recipe distance 0..1: ingredient-ratio L1 + process-mode and cut shifts. */
export function driftDistance(a: Recipe, b: Recipe): number {
  const ra = ratios(a.amounts), rb = ratios(b.amounts);
  if (!ra || !rb) return 1;
  const keys = new Set([...Object.keys(ra), ...Object.keys(rb)]);
  let l1 = 0;
  for (const k of keys) l1 += Math.abs((ra[k] ?? 0) - (rb[k] ?? 0));
  let d = l1 / 2;
  if (a.mode !== b.mode) d += 0.15;
  d += (Math.abs(a.cutRatio - b.cutRatio) / 100) * 0.5;
  return Math.min(1, d);
}

/** How much of the brand's equity a batch at this drift can claim. */
export function repMultiplier(drift: number): number {
  return drift < DRIFT_SAME ? 1 : drift < DRIFT_FAMILY ? 0.6 : 0;
}

/** The street names the variant by HOW it drifted (§2.5 lineage). */
export function lineageName(parent: string, current: Recipe, anchor: Recipe): string {
  const rc = ratios(current.amounts) ?? {};
  const rap = ratios(anchor.amounts) ?? {};
  const diff = (k: string) => (rc[k] ?? 0) - (rap[k] ?? 0);
  if (current.mode === "Rushed" && anchor.mode !== "Rushed") return `Cracked ${parent}`;
  if (diff("Chalk Dust") > 0.05 || current.cutRatio - anchor.cutRatio > 10) return `Gutter ${parent}`;
  if (diff("Velvet Binder") > 0.05) return `Soft ${parent}`;
  const potency = ["Spark Base", "Glass Bloom", "Grave Salt", "Neon Spores"]
    .reduce((a, k) => a + diff(k), 0);
  if (potency > 0.05) return `${parent} Rush`;
  return `Pale ${parent}`;
}

export function brandAnchor(book: BrandBook, name: string): Recipe | null {
  const b = book[name];
  return b && !b.retired ? b.anchor : null;
}

export function brandRep(book: BrandBook, name: string, seg: string): number {
  const b = book[name];
  return b && !b.retired ? (b.rep[seg] ?? 0) : 0;
}

/** Fame feeds conspicuousness (§4.6): a product asked for by name is a product noticed. */
export function brandFame(book: BrandBook, name: string): number {
  const b = book[name];
  return b && !b.retired ? Math.min(15, Math.floor(b.totalSales * 1.5)) : 0;
}

/** The market's own nickname for your product, once it knows you (§2.6 slang mutation). */
export function streetName(book: BrandBook, name: string, seg: string): string | null {
  const b = book[name];
  return b && !b.retired ? (b.streetNames[seg] ?? null) : null;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function shortBase(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) return words[words.length - 1];
  const w = words[0];
  return w.length > 6 ? cap(w.slice(-4)) : w;
}

const SLANG: Record<string, (base: string) => string> = {
  "Connoisseurs": b => `The ${b}`,
  "Grinders": b => b.endsWith("s") ? b : `${b}ies`,
  "Wellness Crowd": b => `Soft ${b}`,
  "The Desperate": b => `Street ${b}`,
  "The Numb": b => `${b} Sleep`,
  "Psychonauts": b => `Cosmic ${b}`,
};

const copyRecipe = (r: Recipe): Recipe => ({
  amounts: { ...r.amounts }, mode: r.mode,
  intensity: r.intensity, cleanliness: r.cleanliness, cutRatio: r.cutRatio,
});

/**
 * Record one completed sale under a brand name. Returns flavor events for the UI.
 * - on-recipe (drift < 0.10) → full rep growth (Small +4 / Normal +3 / Bulk +1)
 * - family variant (< 0.30)  → half growth, lineage name coined, no damage
 * - different product        → self-counterfeiting: rep damage
 * - Bulk while famous        → dilution ("it's everywhere now")
 */
export function recordBrandSale(
  book: BrandBook,
  name: string,
  seg: string,
  opts: { recipe: Recipe; size: string; moved: number;
    /** F13 progress credit: how much this segment WANTED the product (effect fit,
     *  0..1). On-profile product builds the relationship up to ~1.6× faster;
     *  incidental cross-sales build it slower. Omitted = legacy neutral. */
    fit?: number },
): string[] {
  if (opts.moved <= 0) return [];
  const events: string[] = [];

  let b = book[name];
  if (!b || b.retired) {
    b = book[name] = {
      anchor: copyRecipe(opts.recipe), totalSales: 0,
      rep: {}, perSegSales: {}, streetNames: {}, variants: {}, retired: false,
    };
  }

  const drift = driftDistance(opts.recipe, b.anchor);

  if (drift >= DRIFT_FAMILY) {
    const before = b.rep[seg] ?? 0;
    b.rep[seg] = Math.max(0, before - 8);
    if (before > 10) events.push(`Buyers noticed "${name}" isn't the same stuff. Word spreads — rep took a hit.`);
  } else {
    // Volume-fair rep (playtest finding S2): equity follows UNITS MOVED, not transaction
    // count — splitting a batch into micro-sales earns the same rep as honest sales.
    // Cap at 20u/sale worth; style mirrors deal size (retail builds mystique, bulk doesn't).
    const styleMult = opts.size === "Bulk" ? 1 / 3 : opts.size === "Small" ? 4 / 3 : 1;
    // F13: progress credit — the niche rewards the product made FOR it. A Spark
    // incidental in Psychonaut territory crawls; a dead-on trip builds the name fast.
    const fitMult = opts.fit === undefined ? 1 : 0.4 + 1.2 * Math.min(1, Math.max(0, opts.fit));
    // F14: the prestige floor — an ON-PROFILE sale builds the name even when the
    // segment buys tiny volumes (premium crowds buy 5u, not 50). Prestige is
    // per-impression, not per-kilo; the deal clock (3/day) bounds any farming.
    const prestigeFloor = (opts.fit ?? 0) >= 0.75 ? 2.5 : 0;
    const base = Math.max(Math.min(6, opts.moved * 0.3), prestigeFloor) * styleMult * fitMult;
    const growth = drift >= DRIFT_SAME ? base * 0.5 : base; // variants build equity slower
    b.rep[seg] = Math.min(100, (b.rep[seg] ?? 0) + growth);
    if (drift >= DRIFT_SAME) {
      const lin = lineageName(name, opts.recipe, b.anchor);
      if (!b.variants[lin]) {
        b.variants[lin] = true;
        events.push(`Regulars can tell this isn't quite ${name}. On the street they're calling it "${lin}."`);
      }
    }
    if (opts.size === "Bulk" && b.rep[seg] > 40) {
      b.rep[seg] -= 2;
      events.push(`"${name}" is getting easy to find. Bulk moves dilute the mystique.`);
    }
  }

  b.totalSales++;
  b.perSegSales[seg] = (b.perSegSales[seg] ?? 0) + 1;

  if (b.perSegSales[seg] === 3 && !b.streetNames[seg]) {
    const slang = (SLANG[seg] ?? ((x: string) => x))(shortBase(name));
    b.streetNames[seg] = slang;
    events.push(`${seg} have started calling it "${slang}." They ask for it by name now.`);
  }
  if (b.totalSales === 6) {
    events.push(`Police reports are tracking a new "${name.toLowerCase()}-type" compound.`);
  }
  return events;
}

/**
 * Burn the brand (§4.7.6 valve): fame and rep gone, the name stops feeding your
 * conspicuousness — and stops earning its premium. The file it built stays.
 */
export function burnBrand(book: BrandBook, name: string): boolean {
  const b = book[name];
  if (!b || b.retired) return false;
  b.retired = true;
  return true;
}
