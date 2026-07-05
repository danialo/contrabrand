// M3 — equipment (M3-SPEC.md). Two slots, three named tiers each, every tier a
// tradeoff with a shadow (§2.3's ingredient rule, applied to gear). The trace adds
// are a causal chain, not a fee: precision gear produces more CONSISTENT product →
// consistent product shares a stronger forensic signature → matching seizures link
// faster (§4.7.2). Never "nice equipment is illegal evidence by itself."
// All tuning happens in this file, never in logic.

import type { QualityKey } from "./ingredients";

export interface GearTier {
  name: string;
  cost: number;
  /** multiplies the process mode's sigma — precision buys back process risk */
  sigmaMult: number;
  /** multiplies yield — more units from the same input */
  yieldMult: number;
  /** consistency = forensic family resemblance; adds to product trace */
  traceAdd: number;
  quality?: Partial<Record<QualityKey, number>>;
  blurb: string;
}

export const GEAR_SLOTS = ["heat", "glass"] as const;
export type GearSlot = (typeof GEAR_SLOTS)[number];

export const SLOT_LABELS: Record<GearSlot, string> = { heat: "Heat Source", glass: "Glassware" };

export const EQUIPMENT: Record<GearSlot, GearTier[]> = {
  heat: [
    { name: "Scavenged Hotplate", cost: 0, sigmaMult: 1.0, yieldMult: 1, traceAdd: 0,
      blurb: "wobbly, anonymous — every batch its own animal" },
    { name: "Lab Burner", cost: 220, sigmaMult: 0.7, yieldMult: 1, traceAdd: 6,
      blurb: "a steady flame — batches start resembling each other" },
    { name: "Precision Thermal Rig", cost: 850, sigmaMult: 0.45, yieldMult: 1, traceAdd: 14,
      blurb: "every batch a twin of the last — a forensic family portrait" },
  ],
  glass: [
    { name: "Scrounged Jars", cost: 0, sigmaMult: 1, yieldMult: 1.0, traceAdd: 0,
      blurb: "you can always scrounge jars" },
    { name: "Standard Glass", cost: 140, sigmaMult: 1, yieldMult: 1.1, traceAdd: 4,
      blurb: "less lost to the walls of bad containers" },
    { name: "Signature Column Set", cost: 600, sigmaMult: 1, yieldMult: 1.22, traceAdd: 10,
      quality: { pur: 4 },
      blurb: "clean separations, distinctive residue profile" },
  ],
};

/** Which tier is installed per slot. Tier 0 is free in every slot — the anti-death
 *  baseline a raid resets you to. */
export interface GearLoadout { heat: number; glass: number }

export const newFreeLoadout = (): GearLoadout => ({ heat: 0, glass: 0 });

export interface GearMods {
  sigmaMult: number;
  yieldMult: number;
  traceAdd: number;
  quality: Partial<Record<QualityKey, number>>;
}

export function gearMods(loadout: GearLoadout): GearMods {
  const mods: GearMods = { sigmaMult: 1, yieldMult: 1, traceAdd: 0, quality: {} };
  for (const slot of GEAR_SLOTS) {
    const tier = EQUIPMENT[slot][loadout[slot]];
    mods.sigmaMult *= tier.sigmaMult;
    mods.yieldMult *= tier.yieldMult;
    mods.traceAdd += tier.traceAdd;
    for (const k in tier.quality ?? {}) {
      const key = k as QualityKey;
      mods.quality[key] = (mods.quality[key] ?? 0) + (tier.quality![key] ?? 0);
    }
  }
  return mods;
}

/** Replacement cost of everything above the free tier — what a raid actually takes. */
export function gearValue(loadout: GearLoadout): number {
  return GEAR_SLOTS.reduce((sum, slot) => sum + EQUIPMENT[slot][loadout[slot]].cost, 0);
}
