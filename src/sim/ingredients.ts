// DESIGN.md Appendix A1 — ingredient vectors. Every good ingredient carries a shadow (§2.3).
// All tuning happens in this file, never in logic.

export type QualityKey = "pot" | "pur" | "smooth" | "stab" | "addict" | "tox";
export const QKEYS: QualityKey[] = ["pot", "pur", "smooth", "stab", "addict", "tox"];

/** [stimulant, euphoria, psychedelic, sedative], each −100..100 */
export type EffectVector = [number, number, number, number];
export const EFFECT_AXES = ["stimulant", "euphoria", "psychedelic", "sedative"] as const;

export interface Ingredient {
  role: "base" | "reagent" | "binder" | "cut";
  cost: number;
  avail: number;
  legalHeat: number;
  trace: number;
  effects: EffectVector;
  quality: Record<QualityKey, number>; // contributions (+/-) over the blend baselines
}

export const INGREDIENTS: Record<string, Ingredient> = {
  "Spark Base": {
    // trace 2, not 4: the most common base = the most anonymous. Rarity drives
    // traceability (Glass 9, Neon 6); pure Spark is generic street product.
    role: "base", cost: 3, avail: 85, legalHeat: 3, trace: 2,
    effects: [50, 20, 0, -10],
    quality: { pot: 35, pur: -15, smooth: -10, stab: -5, addict: 20, tox: 8 },
  },
  "Velvet Binder": {
    role: "binder", cost: 6, avail: 60, legalHeat: 1, trace: 2,
    effects: [0, 0, 0, 10],
    quality: { pot: 0, pur: 20, smooth: 25, stab: 20, addict: -5, tox: -6 },
  },
  "Glass Bloom": {
    role: "base", cost: 15, avail: 25, legalHeat: 6, trace: 9,
    effects: [15, 45, 5, 0],
    quality: { pot: 40, pur: 15, smooth: 10, stab: -10, addict: 10, tox: 2 },
  },
  "Grave Salt": {
    role: "base", cost: 2, avail: 70, legalHeat: 4, trace: 3,
    effects: [-20, 10, 0, 50],
    quality: { pot: 25, pur: -5, smooth: -15, stab: 0, addict: 15, tox: 12 },
  },
  "Neon Spores": {
    role: "base", cost: 9, avail: 40, legalHeat: 5, trace: 6,
    effects: [5, 15, 55, 5],
    quality: { pot: 20, pur: 5, smooth: 5, stab: -8, addict: -10, tox: 4 },
  },
  "Chalk Dust": {
    role: "cut", cost: 0.5, avail: 99, legalHeat: 0, trace: 1,
    effects: [0, 0, 0, 0],
    quality: { pot: -25, pur: -30, smooth: -10, stab: 3, addict: 0, tox: 5 },
  },
};
