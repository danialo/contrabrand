// §2.4 — the segment_fit chain. One interpretable factor per question; never let
// one formula answer two. Saturation/trend is deliberately fake-simple (§7).

import { SEGMENTS } from "./segments";
import type { Product } from "./process";

export const BASE_VALUE = 26; // street base price anchor

export interface Market {
  preferred: Record<string, number[]>;
  saturation: Record<string, number>;
}

export interface SegmentEval {
  effectFit: number;
  qualityFit: number;
  riskFit: number;
  novelty: number;
  purityOk: boolean;
  price: number;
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
  const saturation: Record<string, number> = {};
  for (const s in SEGMENTS) {
    preferred[s] = [...SEGMENTS[s].preferred];
    saturation[s] = 1.0;
  }
  return { preferred, saturation };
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

  // "does this feel like what they want?"
  const effectFit = Math.max(0, cosine(product.effects, pref));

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

  // "is this profile fresh or flooded?"
  const novelty = market.saturation[segName];
  if (novelty < 0.7) warnings.push("market flooded with this profile");

  const core = purityOk ? effectFit * qualityFit * riskFit * novelty : 0;

  // "can/will they pay?" — elasticity as a price multiplier. Saturation sags the
  // CLEARING PRICE too (§2.4), not just unit demand: a flooded profile pays less,
  // and it bites — down to ~a 45% discount at full flood.
  const priceMult = 1.6 - seg.elasticity;
  const price = purityOk
    ? BASE_VALUE * priceMult * (0.55 + 0.9 * effectFit * qualityFit * riskFit)
      * (0.6 + q.pot / 125) * (0.4 + 0.6 * novelty) * brandFit
    : 0;
  const estUnits = Math.round(seg.appetite * core * brandPull);
  const margin = price > 0 ? (price - product.unitCost) / price : 0;

  return {
    effectFit, qualityFit, riskFit, novelty, purityOk,
    price: Math.round(price * 100) / 100,
    estUnits,
    marginPct: Math.round(margin * 100),
    revenue: Math.round(price * estUnits),
    warnings,
  };
}

/**
 * Selling floods the segment IN PROPORTION TO VOLUME vs its appetite — dumping a
 * full batch in one bulk deal craters the market; a small handoff barely ticks it.
 * Selling one appetite's worth halves novelty. Other segments slowly recover.
 */
export function recordSale(market: Market, segName: string, units = 15): void {
  if (units <= 0) return; // a failed deal moved nothing — nothing floods
  const seg = SEGMENTS[segName];
  const factor = Math.min(0.95, Math.pow(0.5, units / seg.appetite));
  market.saturation[segName] = Math.max(0.3, market.saturation[segName] * factor);
  for (const s in market.saturation) {
    if (s !== segName) market.saturation[s] = Math.min(1, market.saturation[s] + 0.04);
  }
}

/** The cook clock (§4.7.4): flooded markets digest supply and recover each tick. */
export function tickMarket(market: Market): void {
  for (const s in market.saturation) {
    market.saturation[s] = Math.min(1, market.saturation[s] + 0.15);
  }
}

/** The street's tastes shift; saturation resets. */
export function shiftTrend(market: Market): void {
  for (const s in market.preferred) {
    market.preferred[s] = market.preferred[s].map(v =>
      clamp(v + (Math.random() * 30 - 15), -100, 100));
  }
  for (const s in market.saturation) market.saturation[s] = 1.0;
}
