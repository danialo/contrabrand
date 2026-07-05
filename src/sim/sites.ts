// M3 — physical space (M3-SPEC.md). A site is never a power-up: it trades caps and
// carrying cost for footprint. Capability creates value; capability creates footprint.
// All tuning happens in this file, never in logic (§2.3's rule, same as ingredients).

import { gearValue, type GearLoadout } from "./equipment";

export interface Site {
  buyIn: number;
  /** burns on EVERY rolled day — cook days, deal days, lay-low days. Idle time bleeds. */
  rent: number;
  /** max units a single cook can produce here */
  batchCap: number;
  /** max units storable on site — a raid takes what's here */
  stockCap: number;
  /** clamps the cleanliness knob: you can't run clean in filth */
  cleanCap: number;
  /**
   * Identity added per COOK — the attribution surface, not suspicion by itself.
   * Paper (a lease, power bills, deliveries) doesn't prove product exists; it helps
   * attach known product evidence to a person once evidence exists (§4.7: it enters
   * √(evidence × identity), so it feels slow until paired with evidence, then
   * suddenly relevant). Earned on the cook action only — an idle site adds nothing.
   */
  paperTrail: number;
  blurb: string;
}

export const SITES: Record<string, Site> = {
  "Mom's Basement": {
    buyIn: 0, rent: 0, batchCap: 45, stockCap: 60, cleanCap: 55, paperTrail: 0,
    blurb: "rent-free and invisible — everything's in Mom's name, and she doesn't ask about the smell",
  },
  "Rented Workshop": {
    buyIn: 250, rent: 35, batchCap: 90, stockCap: 150, cleanCap: 85, paperTrail: 0.05,
    blurb: "a landlord, a schedule, a neighbor who notices vans",
  },
  "Clean Suite": {
    buyIn: 1800, rent: 110, batchCap: 160, stockCap: 300, cleanCap: 100, paperTrail: 0.15,
    blurb: "deliveries, power bills, a lease — a fat, seizable fact with your name near it",
  },
};

export const DEFAULT_SITE = "Mom's Basement";

/**
 * Starting bankroll (playtest, 2026-07-05: "$1,500 has nothing at stake up front";
 * second pass: $500 still covered a full mid-tier cook, ~$331). At $300 a decent
 * full cook eats half the roll and mid recipes are gated outright — the opening is
 * a real decision — while staying above the pinned $250 post-raid recovery floor.
 * Anti-death guarantees a MINIMAL cook (sliders scale the batch down), never a full
 * one: being unable to afford a full batch is the intended pressure.
 */
export const STARTING_CASH = 300;

export const siteDailyCost = (site: Site): number => site.rent;

/**
 * Units that would NOT fit if this cook ran now. > 0 means the cook is BLOCKED
 * (M3 redline: the cap pressures production planning, never silent post-cook
 * discard) — the UI shows "projected stock X / cap, over by N" before any time
 * or money is spent.
 */
export function overCapacity(site: Site, stock: number, batchUnits: number): number {
  return Math.max(0, stock + batchUnits - site.stockCap);
}

/**
 * What a raid takes: everything on site. No per-site percentages — Mom's Basement loses
 * little because the basement HOLDS little, not because the raid is gentler there. The
 * loss is player-authored: it equals what you chose to concentrate in one place.
 */
export interface RaidLosses {
  stockLost: number;  // units seized
  stockValue: number; // what those units cost to make
  gearValue: number;  // replacement cost of everything above the free tier
  fine: number;
  total: number;      // the number invariant #1 pins: strictly rises with lab quality
}

export function raidLosses(gear: GearLoadout, stock: number, unitCost: number, cash: number): RaidLosses {
  const stockValue = Math.round(stock * unitCost);
  const gv = gearValue(gear);
  const fine = Math.max(200, Math.round(cash * 0.25));
  return { stockLost: stock, stockValue, gearValue: gv, fine, total: stockValue + gv + fine };
}
