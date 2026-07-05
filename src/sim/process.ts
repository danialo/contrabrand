// §3 — process turns a theoretical recipe into a variable batch. Knobs are tradeoffs
// (§3.3), modes set variance (§3.4/§3.6): the recipe is the target, the process is
// how tightly you hit it.

import { QKEYS } from "./ingredients";
import type { QualityKey } from "./ingredients";
import { gearMods, type GearLoadout } from "./equipment";
import type { Site } from "./sites";
import { blend, type ProcessMode, type Recipe } from "./recipe";

export interface ModeSpec { sigma: number; costMult: number; bonus: number }

export const MODES: Record<ProcessMode, ModeSpec> = {
  Rushed:   { sigma: 9.0, costMult: 0.85, bonus: 0 },
  Standard: { sigma: 4.5, costMult: 1.0,  bonus: 0 },
  Attended: { sigma: 2.0, costMult: 1.3,  bonus: 4 }, // bonus → pur/stab/smooth
};

export interface Product {
  effects: number[];
  /**
   * Deterministic blend magnitude, BEFORE process noise (playtest S6). This is the
   * product's identity — what the recipe actually puts in the bag. Noise is variance,
   * not identity: a zero-effect filler whose noise points a lucky way must not read
   * as demand, so effect_fit gates on this, never on the rolled vector's size.
   */
  effectMag: number;
  quality: Record<QualityKey, number>;
  trace: number;
  yieldMult: number;
  /** finite batch size — deals consume this; when it's gone, you cook again */
  batchUnits: number;
  unitCost: number;
  /** expected ± band shown in the notebook (sigma · 1.6) */
  band: number;
  cutFlag: boolean;
}

/**
 * Units per 100 points of total ingredient input at ×1.0 yield. Ratios define the
 * recipe; the sliders' TOTAL defines how much you cook (quantity control lives in
 * the same controls as the recipe). Cutting stretches it further.
 */
export const BASE_BATCH_UNITS = 60;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

function gauss(): number { // Box-Muller
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** M3 — where and with what this cook runs. Omitted = legacy bare-handed behavior
 *  (harness and older tests are regression proof that nothing existing moved). */
export interface CookContext {
  site?: Site;
  gear?: GearLoadout;
}

/** noise=false → deterministic expectation; noise=true → an actual rolled batch. */
export function computeProduct(recipe: Recipe, noise: boolean, ctx: CookContext = {}): Product | null {
  const b = blend(recipe.amounts);
  if (!b) return null;
  const mode = MODES[recipe.mode];
  const mods = ctx.gear ? gearMods(ctx.gear) : null;
  // Gear buys back process risk: precision tightens the mode's own variance.
  const sigma = mode.sigma * (mods?.sigmaMult ?? 1);
  const effects = [...b.effects];
  const effectMag = Math.hypot(...b.effects); // pre-noise: the recipe's identity (S6)
  const q = { ...b.quality };

  // Intensity: potency vs stability/toxicity
  const d = (recipe.intensity - 50) / 50;
  q.pot += 18 * d;
  q.stab -= 12 * d;
  q.tox += 9 * Math.max(d, 0) - 3 * Math.max(-d, 0);

  // Cleanliness: purity vs cost — CLAMPED by the site (M3): you can't run clean in
  // filth. The clamp also means you don't pay for cleanliness the site can't deliver.
  const cleanEff = Math.min(recipe.cleanliness, ctx.site?.cleanCap ?? 100);
  const c = (cleanEff - 50) / 50;
  q.pur += 14 * c;
  q.smooth += 4 * c;

  // Cut Ratio: yield vs everything honest. Gear yield folds into the same multiplier:
  // more units from the same input also dilutes ingredient cost per unit.
  const cut = recipe.cutRatio / 100;
  const yieldMult = (1 + cut) * (mods?.yieldMult ?? 1);
  q.pot -= 28 * cut;
  q.pur -= 22 * cut;
  q.smooth -= 8 * cut;

  if (mode.bonus) { q.pur += mode.bonus; q.stab += mode.bonus; q.smooth += mode.bonus; }
  if (mods) for (const k in mods.quality) q[k as QualityKey] += mods.quality[k as QualityKey] ?? 0;

  if (noise) {
    effects.forEach((_, i) => (effects[i] += gauss() * sigma * 0.8));
    QKEYS.forEach(k => (q[k] += gauss() * sigma));
  }
  effects.forEach((_, i) => (effects[i] = clamp(effects[i], -100, 100)));
  QKEYS.forEach(k => (q[k] = clamp(q[k], 0, 100)));

  // Cutting dilutes ingredient cost across more units.
  const unitCost =
    (b.ingCost / yieldMult) * mode.costMult +
    Math.max(c, 0) * 2.2 +
    (recipe.mode === "Attended" ? 1.5 : 0);

  const rawUnits = Math.round(
    (Object.values(recipe.amounts).reduce((a, b) => a + b, 0) / 100) *
    BASE_BATCH_UNITS * yieldMult);

  return {
    effects,
    effectMag,
    quality: q,
    // Consistency IS forensic resemblance: precision gear makes batches link (§4.7.2).
    trace: clamp(b.trace + (mods?.traceAdd ?? 0), 0, 100),
    yieldMult,
    batchUnits: Math.min(rawUnits, ctx.site?.batchCap ?? Infinity),
    unitCost: Math.round(unitCost * 100) / 100,
    band: sigma * 1.6,
    cutFlag: cut > 0.25,
  };
}
