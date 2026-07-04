// §2.3 — a recipe is ingredients + ratios + process. This module does the BLEND:
// ingredient vectors → raw effect/quality center of gravity, cost, traceability.
// Process knobs and variance are applied afterwards (process.ts).

import { INGREDIENTS, QKEYS, type QualityKey } from "./ingredients";

export type ProcessMode = "Rushed" | "Standard" | "Attended";

export interface Recipe {
  amounts: Record<string, number>; // slider values 0..100, normalized internally
  mode: ProcessMode;
  intensity: number;   // 0..100
  cleanliness: number; // 0..100
  cutRatio: number;    // 0..60 (%)
}

/** Baselines a neutral mixture lands on; ingredient contributions apply on top. */
export const BASE: Record<QualityKey, number> = { pot: 40, pur: 55, smooth: 50, stab: 50, addict: 25, tox: 15 };
/** Per-stat contribution scaling (toxicity and addictiveness cut deeper than they read). */
export const SCALE: Record<QualityKey, number> = { pot: 1.0, pur: 1.0, smooth: 1.0, stab: 1.0, addict: 1.5, tox: 2.5 };

export function ratios(amounts: Record<string, number>): Record<string, number> | null {
  const total = Object.values(amounts).reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  const r: Record<string, number> = {};
  for (const k in amounts) r[k] = amounts[k] / total;
  return r;
}

export interface Blend {
  effects: number[];
  quality: Record<QualityKey, number>;
  ingCost: number;
  trace: number;
}

export function blend(amounts: Record<string, number>): Blend | null {
  const r = ratios(amounts);
  if (!r) return null;
  const effects = [0, 0, 0, 0];
  const quality = {} as Record<QualityKey, number>;
  QKEYS.forEach(k => (quality[k] = BASE[k]));
  let ingCost = 0, trace = 0;
  for (const name in r) {
    const ing = INGREDIENTS[name];
    const w = r[name];
    if (!ing || w === 0) continue;
    ing.effects.forEach((e, i) => (effects[i] += e * w));
    QKEYS.forEach(k => (quality[k] += ing.quality[k] * SCALE[k] * w));
    ingCost += ing.cost * w;
    trace += ing.trace * w * 10; // display scale 0..90
  }
  return { effects, quality, ingCost, trace };
}
