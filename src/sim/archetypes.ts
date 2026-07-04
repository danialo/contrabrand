// DESIGN.md Appendix A4 — archetype recognition anchors. NOT recipes, never goals (§4.5).
// The anchor is only how the world classifies a batch that already exists.

import type { EffectVector } from "./ingredients";
import type { Product } from "./process";

export interface Archetype {
  effect: EffectVector;
  /** [pot, pur, smooth, stab, addict, tox] target read */
  quality: [number, number, number, number, number, number];
  label: string;
}

export const ARCHETYPES: Record<string, Archetype> = {
  "Chromite":   { effect: [70, 60, 5, -10],  quality: [75, 55, 45, 45, 60, 35], label: "strong euphoric upper" },
  "Lull":       { effect: [-20, 25, 5, 75],  quality: [45, 65, 80, 70, 35, 25], label: "smooth wellness sedative" },
  "Verve":      { effect: [80, 25, 0, -20],  quality: [65, 80, 55, 75, 45, 15], label: "clean productivity stimulant" },
  "Fizzlewhip": { effect: [20, 65, 75, 0],   quality: [60, 50, 70, 35, 30, 30], label: "volatile psychedelic party drug" },
  "Gravemilk":  { effect: [-30, 20, 0, 80],  quality: [70, 20, 25, 35, 65, 80], label: "dirty cheap downer" },
  "Silkline":   { effect: [5, 35, 15, 35],   quality: [35, 90, 90, 85, 10, 5],  label: "boutique clean crossover" },
};

/** Normalize BEFORE distance — effects span 200, quality spans 100 (§4.5). */
function normEuclid(a: readonly number[], b: readonly number[], range: number): number {
  let s = 0;
  a.forEach((x, i) => { const d = (x - b[i]) / range; s += d * d; });
  return Math.sqrt(s / a.length);
}

export interface ArchetypeRead {
  nearest: string;
  dist: number;
  read: string;
}

export function archetypeRead(product: Product): ArchetypeRead {
  const q = product.quality;
  const qVec = [q.pot, q.pur, q.smooth, q.stab, q.addict, q.tox];
  let best = "", bestD = Infinity;
  for (const name in ARCHETYPES) {
    const a = ARCHETYPES[name];
    const d = 0.7 * normEuclid(product.effects, a.effect, 200) +
              0.3 * normEuclid(qVec, a.quality, 100);
    if (d < bestD) { bestD = d; best = name; }
  }
  // Recognition layers (§4.5): vague first, precise with proximity.
  let read: string;
  if (bestD < 0.10)      read = `clearly in the ${best} family`;
  else if (bestD < 0.16) read = `${best}-ish`;
  else if (bestD < 0.22) read = `near the ${best} family`;
  else                   read = "unfamiliar profile";
  return { nearest: best, dist: Math.round(bestD * 100) / 100, read };
}
