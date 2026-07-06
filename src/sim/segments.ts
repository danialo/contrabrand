// DESIGN.md Appendix A2 — customer segments. "You're not making a good drug,
// you're making a drug for someone" (§2.4). Each field feeds exactly one factor
// of the segment_fit chain.

import type { EffectVector, QualityKey } from "./ingredients";

export interface Segment {
  preferred: EffectVector;
  /** dot with drug quality (0..1 scale) → quality_fit. Negative = they punish it. */
  weights: Partial<Record<QualityKey, number>>;
  appetite: number;
  elasticity: number;
  loyalty: number;
  /** risk_fit soft cliff: 1 − sigmoid((tox − threshold) / softness) */
  toxThreshold: number;
  toxSoftness: number;
  /** hard reject below this purity */
  purityFloor: number;
  scandal: "low" | "med" | "high";
}

export const SEGMENTS: Record<string, Segment> = {
  // Connoisseur RETAIL is deliberately dead (design-lead call, 2026-07-05): appetite
  // 20 clears nobody's batch, and that's the fiction — "retail Connoisseurs do not
  // buy weight from strangers; the Circle is how you reach them." Retail exposure is
  // discovery, not business. Do not bump appetite unless human play says it's broken.
  "Connoisseurs": {
    preferred: [30, 40, 10, 0], appetite: 20, elasticity: 0.2, loyalty: 0.9,
    toxThreshold: 20, toxSoftness: 6, purityFloor: 65, scandal: "high",
    weights: { pot: 0.25, pur: 0.35, smooth: 0.25, stab: 0.15, addict: -0.10, tox: -0.50 },
  },
  "Grinders": {
    preferred: [60, 30, 0, -10], appetite: 100, elasticity: 0.8, loyalty: 0.2,
    toxThreshold: 55, toxSoftness: 15, purityFloor: 15, scandal: "med",
    weights: { pot: 0.40, pur: 0.05, smooth: 0.10, stab: 0.10, addict: 0.20, tox: -0.10 },
  },
  "Wellness Crowd": {
    preferred: [-20, 15, 10, 50], appetite: 45, elasticity: 0.5, loyalty: 0.5,
    toxThreshold: 35, toxSoftness: 10, purityFloor: 40, scandal: "high",
    weights: { pot: 0.05, pur: 0.30, smooth: 0.35, stab: 0.20, addict: -0.15, tox: -0.35 },
  },
  "The Desperate": {
    preferred: [50, 20, 0, 10], appetite: 40, elasticity: 0.9, loyalty: 0.05,
    toxThreshold: 90, toxSoftness: 25, purityFloor: 0, scandal: "low",
    weights: { pot: 0.55, pur: 0.00, smooth: 0.00, stab: 0.05, addict: 0.15, tox: -0.05 },
  },
  // Fifth segment — added when the Milestone-0 sandbox surfaced the "Gravemilk hole":
  // dirty downers had big margins and zero buyers. The Desperate stays potency-at-any-cost;
  // The Numb is the sedation-craving mirror. (Sandbox finding, 2026-07-04.)
  "The Numb": {
    preferred: [-25, 15, 0, 65], appetite: 45, elasticity: 0.85, loyalty: 0.15,
    toxThreshold: 80, toxSoftness: 20, purityFloor: 5, scandal: "low",
    weights: { pot: 0.35, pur: 0.05, smooth: 0.15, stab: 0.05, addict: 0.20, tox: -0.05 },
  },
  // Sixth segment — the "Neon hole" (design-lead playtest, 2026-07-05): psychedelics
  // had an ingredient, an archetype, and a trace bill — and no buyer above preferred
  // psy 10. Same fix as the Gravemilk hole. The consciousness-expansion scene: rich
  // wallet, scene-loyal, terrified of bad trips, and the only crowd that PUNISHES
  // addictiveness — which Neon Spores is the only ingredient to lower. They define
  // each other, like Grave Salt and The Numb.
  // Retuned same day (playtest: "make a batch of 45 and sell 5"): they are the ONLY
  // buyer of the psychedelic axis — monopsony demand must pay premium and absorb a
  // batch, or the segment is a trap. Wallet to Connoisseur tier; tox punished ONCE
  // (the bad-trip cliff), not twice; positive weights raised so an ideal product
  // fits like ideal products fit elsewhere. addict −0.20 stays — that's who they are.
  "Psychonauts": {
    preferred: [5, 25, 65, 10], appetite: 35, elasticity: 0.2, loyalty: 0.7,
    toxThreshold: 30, toxSoftness: 8, purityFloor: 45, scandal: "high",
    weights: { pot: 0.10, pur: 0.30, smooth: 0.30, stab: 0.20, addict: -0.20, tox: -0.15 },
  },
};
