// §2.4 — the segment_fit chain. One interpretable factor per question; never let
// one formula answer two. Saturation/trend is deliberately fake-simple (§7).

import { SEGMENTS } from "./segments";
import type { Product } from "./process";

export const BASE_VALUE = 26; // street base price anchor

/**
 * Effect-magnitude reference for the fit gate (playtest S6, the pure-chalk career):
 * direction without magnitude is pretending noise is demand. Below this blend
 * magnitude, effect_fit scales down linearly — a product must meaningfully CONTAIN
 * the thing a segment likes before pointing at it counts. Conservative on purpose:
 * honest recipes sit ~24–40, so they gate at 1; weak-but-real blends are reduced,
 * not killed; true filler (magnitude 0) can never fit anyone, however lucky the roll.
 */
export const EFFECT_REF = 20;

/** What a segment has recently been flooded WITH — profiles, not a single number. */
export interface FloodEntry { effects: number[]; weight: number }

export interface Market {
  preferred: Record<string, number[]>;
  /** per-segment memory of recent supply; novelty is computed against it per-product */
  flooded: Record<string, FloodEntry[]>;
  /** days since the street's tastes last moved — feeds the trend hazard ramp */
  daysSinceShift: number;
}

/** Multiplicative factors whose product IS the price (playtest L4: "why $24?"). */
export interface PriceParts {
  base: number;      // BASE_VALUE
  elasticity: number; // what this segment's wallet does to any price
  fit: number;       // how much wanting it lets you charge
  potency: number;   // strength premium
  novelty: number;   // freshness vs the current glut
  brand: number;     // the name on the bag
}

export interface SegmentEval {
  effectFit: number;
  /** the S6 magnitude gate inside effectFit: |recipe effects| / EFFECT_REF, capped at 1 */
  effectStrength: number;
  qualityFit: number;
  riskFit: number;
  novelty: number;
  purityOk: boolean;
  price: number;
  /** null when they refuse outright (purity floor) — there is no price to explain */
  priceParts: PriceParts | null;
  estUnits: number;
  marginPct: number;
  revenue: number;
  warnings: string[];
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function cosine(a: readonly number[], b: readonly number[]): number {
  let dot = 0, ma = 0, mb = 0;
  a.forEach((x, i) => { dot += x * b[i]; ma += x * x; mb += b[i] * b[i]; });
  if (ma === 0 || mb === 0) return 0;
  return dot / Math.sqrt(ma * mb);
}

export function newMarket(): Market {
  const preferred: Record<string, number[]> = {};
  const flooded: Record<string, FloodEntry[]> = {};
  for (const s in SEGMENTS) {
    preferred[s] = [...SEGMENTS[s].preferred];
    flooded[s] = [];
  }
  return { preferred, flooded, daysSinceShift: 0 };
}

/**
 * Per-profile novelty (§2.4, playtest-driven): how fresh does THIS product feel to this
 * segment, given what's recently flooded in? Similar profiles share saturation;
 * an unrelated product is untouched by someone else's glut.
 */
export function noveltyFor(market: Market, segName: string, effects: readonly number[]): number {
  let pressure = 0;
  for (const e of market.flooded[segName]) {
    const sim = Math.max(0, cosine(effects, e.effects));
    pressure += sim * sim * e.weight; // sim² : only genuinely similar supply competes
  }
  return clamp(1 - 0.55 * pressure, 0.3, 1);
}

/** Total recent supply pressure in a segment (any profile) — for UI/reporting. */
export function floodPressure(market: Market, segName: string): number {
  return market.flooded[segName].reduce((a, e) => a + e.weight, 0);
}

export function evalSegment(product: Product, segName: string, market: Market, brandRep = 0): SegmentEval {
  const seg = SEGMENTS[segName];
  const pref = market.preferred[segName];
  const q = product.quality;
  const warnings: string[] = [];

  // "do they trust/recognize it?" — brand_fit (§2.4), the last stub factor made real.
  // Loyalty-scaled: rep is worth a fortune to Connoisseurs, pocket change to Grinders.
  const brandFit = 1 + seg.loyalty * (brandRep / 100) * 0.5;      // price premium ≤ +50%
  const brandPull = 1 + seg.loyalty * (brandRep / 100) * 0.3;     // repeat-buyer demand ≤ +30%

  // "does this feel like what they want?" — in two parts (S6): direction alone is not
  // fit. Cosine asks "does it point the right way?"; the magnitude gate asks "does it
  // meaningfully contain the thing they like?". Gate keys on the recipe's deterministic
  // magnitude so process noise can't manufacture demand out of filler.
  const effectStrength = clamp(product.effectMag / EFFECT_REF, 0, 1);
  const effectFit = Math.max(0, cosine(product.effects, pref)) * effectStrength;
  if (effectStrength < 0.35) warnings.push("practically inert — there's nothing in this to want");

  // "does it meet their standards?"
  let qualityFit = 0;
  for (const k in seg.weights) {
    qualityFit += (seg.weights[k as keyof typeof seg.weights] ?? 0) * (q[k as keyof typeof q] / 100);
  }
  qualityFit = clamp(qualityFit, 0, 1);

  // "do they tolerate the danger?" — soft cliff, not linear penalty
  const riskFit = 1 - 1 / (1 + Math.exp(-(q.tox - seg.toxThreshold) / seg.toxSoftness));

  const purityOk = q.pur >= seg.purityFloor;
  if (!purityOk) warnings.push(`REJECTED — purity ${q.pur.toFixed(0)} below floor ${seg.purityFloor}`);
  if (riskFit < 0.25) warnings.push(`won't touch this toxicity (${q.tox.toFixed(0)})`);

  // "is this profile fresh or flooded?" — computed against what ACTUALLY flooded in.
  // Playtest finding S3: flooding must eventually mean NO SALE, not a smaller premium
  // sale forever. Below the glut threshold the segment stops buying until it digests.
  const novelty = noveltyFor(market, segName, product.effects);
  const glutted = novelty < 0.35;
  if (glutted) warnings.push("GLUTTED — they've stopped buying this profile until the market digests");
  else if (novelty < 0.7) warnings.push("market flooded with this profile");

  const core = purityOk && !glutted ? effectFit * qualityFit * riskFit * novelty : 0;

  // "can/will they pay?" — elasticity as a price multiplier. Saturation sags the
  // CLEARING PRICE too (§2.4), not just unit demand: a flooded profile pays less,
  // and it bites — down to ~a 45% discount at full flood.
  const priceMult = 1.6 - seg.elasticity;
  // Kept as named factors so the UI can show the composition — the product of
  // priceParts must equal the price (invariant-pinned).
  const priceParts: PriceParts | null = purityOk ? {
    base: BASE_VALUE,
    elasticity: priceMult,
    fit: 0.55 + 0.9 * effectFit * qualityFit * riskFit,
    potency: 0.6 + q.pot / 125,
    novelty: 0.4 + 0.6 * novelty,
    brand: brandFit,
  } : null;
  const price = priceParts
    ? priceParts.base * priceParts.elasticity * priceParts.fit
      * priceParts.potency * priceParts.novelty * priceParts.brand
    : 0;
  const estUnits = Math.round(seg.appetite * core * brandPull);
  const margin = price > 0 ? (price - product.unitCost) / price : 0;

  return {
    effectFit, effectStrength, qualityFit, riskFit, novelty, purityOk, priceParts,
    price: Math.round(price * 100) / 100,
    estUnits,
    marginPct: Math.round(margin * 100),
    revenue: Math.round(price * estUnits),
    warnings,
  };
}

/**
 * Selling floods the segment with THIS PROFILE, in proportion to volume vs appetite —
 * dumping a full batch craters the market for products like it; an unrelated product
 * in the same segment is untouched.
 */
export function recordSale(market: Market, segName: string, units: number, effects: readonly number[]): void {
  if (units <= 0) return; // a failed deal moved nothing — nothing floods
  const w = units / SEGMENTS[segName].appetite;
  const list = market.flooded[segName];
  const match = list.find(e => cosine(effects, e.effects) > 0.95);
  if (match) match.weight += w;
  else list.push({ effects: [...effects], weight: w });
  if (list.length > 8) {
    market.flooded[segName] = list.sort((a, b) => b.weight - a.weight).slice(0, 8);
  }
}

/** The cook clock (§4.7.4): flooded markets digest supply and recover each tick. */
export function tickMarket(market: Market): void {
  for (const s in market.flooded) {
    market.flooded[s] = market.flooded[s]
      .map(e => ({ effects: e.effects, weight: e.weight * 0.6 }))
      .filter(e => e.weight > 0.04);
  }
}

/** The street's tastes shift; the glut clears with them. rng injectable for tests. */
export function shiftTrend(market: Market, rng: () => number = Math.random): void {
  for (const s in market.preferred) {
    market.preferred[s] = market.preferred[s].map(v =>
      clamp(v + (rng() * 30 - 15), -100, 100));
  }
  for (const s in market.flooded) market.flooded[s] = [];
  market.daysSinceShift = 0;
}

// Trend hazard (design-lead call, 2026-07-05): tastes drift on the WORLD's schedule,
// not a free button. A ratcheting hazard — quiet grace, then the odds climb daily
// until it fires, then reset. Predictable like seasons, unschedulable like weather.
// Punishes over-specialization the same way everything else in the game does.
export const TREND_GRACE = 8;    // quiet days after a shift
export const TREND_RAMP = 0.03;  // +3% fire chance per day past the grace
export const TREND_CAP = 0.4;    // never a coin flip you can't reason about

/**
 * One rolled day of trend pressure. Career layer calls this on every day tick
 * (harnesses that don't call it keep their deterministic legacy behavior).
 * Returns true when the street's tastes actually moved.
 */
export function trendTick(market: Market, rng: () => number = Math.random): boolean {
  market.daysSinceShift++;
  const p = clamp((market.daysSinceShift - TREND_GRACE) * TREND_RAMP, 0, TREND_CAP);
  if (p > 0 && rng() < p) {
    shiftTrend(market, rng);
    return true;
  }
  return false;
}
