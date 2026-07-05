// M3-SPEC.md success criteria as executable invariants — pinned BEFORE tuning.
// The slice thesis: capability creates value; capability creates footprint. A better
// lab must be a heat decision, not a power-up — and it must never change the primary
// verb from formulate to upgrade.

import { describe, expect, it } from "vitest";
import {
  EQUIPMENT, GEAR_SLOTS, SEGMENTS, SITES, applyDeal, applyPaperTrail, caseStrength,
  caseTier, computeProduct, cookTick, dayTick, dealTick, evalSegment, gearValue,
  newClock, newFreeLoadout, newHeat, newMarket, overCapacity, raidLosses, recordSale,
  resolveDeal, siteDailyCost, STARTING_CASH, type Recipe,
} from "../src/sim";

const ALL_INGREDIENTS = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];

function recipe(
  amounts: Record<string, number>,
  mode: Recipe["mode"] = "Standard",
  intensity = 50, cleanliness = 50, cutRatio = 0,
): Recipe {
  const full: Record<string, number> = {};
  for (const i of ALL_INGREDIENTS) full[i] = amounts[i] ?? 0;
  return { amounts: full, mode, intensity, cleanliness, cutRatio };
}

const HALO = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85, 0);
const SCRAPPY = recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30);
const PURE_CHALK = recipe({ "Chalk Dust": 100 });

const SQUAT = SITES["Mom's Basement"];
const WORKSHOP = SITES["Rented Workshop"];
const SUITE = SITES["Clean Suite"];
const FULL_RIG = { heat: 2, glass: 2 };
const MID_RIG = { heat: 1, glass: 1 };

describe("M3 #1: the upgrade decision is a heat decision", () => {
  it("total raid downside strictly increases with lab quality", () => {
    // Same product, same cash, stock at 80% of each site's cap — the loss is
    // player-authored: it equals what you chose to concentrate in one place.
    const unitCost = 5, cash = 1000;
    const squat = raidLosses(newFreeLoadout(), SQUAT.stockCap * 0.8, unitCost, cash);
    const workshop = raidLosses(MID_RIG, WORKSHOP.stockCap * 0.8, unitCost, cash);
    const suite = raidLosses(FULL_RIG, SUITE.stockCap * 0.8, unitCost, cash);
    expect(squat.total).toBeLessThan(workshop.total);
    expect(workshop.total).toBeLessThan(suite.total);
  });

  it("gear consistency is forensic resemblance: product trace strictly rises with tier", () => {
    const traces = [0, 1, 2].map(t =>
      computeProduct(HALO, false, { gear: { heat: t, glass: t } })!.trace);
    expect(traces[0]).toBeLessThan(traces[1]);
    expect(traces[1]).toBeLessThan(traces[2]);
  });

  it("what trace buys: the batch band strictly tightens with the heat-source tier", () => {
    const bands = [0, 1, 2].map(t =>
      computeProduct(HALO, false, { gear: { heat: t, glass: 0 } })!.band);
    expect(bands[0]).toBeGreaterThan(bands[1]);
    expect(bands[1]).toBeGreaterThan(bands[2]);
  });

  it("glassware yield stretches the batch AND dilutes unit cost", () => {
    const bare = computeProduct(HALO, false, { gear: newFreeLoadout() })!;
    const glassed = computeProduct(HALO, false, { gear: { heat: 0, glass: 2 } })!;
    expect(glassed.batchUnits).toBeGreaterThan(bare.batchUnits);
    expect(glassed.unitCost).toBeLessThan(bare.unitCost);
  });
});

describe("M3 #2: rent makes time real", () => {
  it("an idle week at the Clean Suite bleeds $770; Mom's Basement bleeds nothing", () => {
    expect(7 * siteDailyCost(SUITE)).toBe(770);
    expect(7 * siteDailyCost(SQUAT)).toBe(0);
  });
});

describe("M3 #3: the moderate-play contract holds at the Workshop", () => {
  it("modest gear + modest site + clean deals never leave tier ≤ 1 in 40 weeks", () => {
    const h = newHeat();
    for (let week = 0; week < 40; week++) {
      for (let d = 0; d < 3; d++) {
        applyDeal(h, "Grinders", { street: 0, evidence: 0, identity: 0 },
          { completed: true, signature: "v1", fame: 4 });
      }
      applyPaperTrail(h, WORKSHOP.paperTrail); // one cook a week at the Workshop
      cookTick(h);
    }
    expect(caseTier(h)).toBeLessThanOrEqual(1);
  });

  it("paper trail alone NEVER creates a case — attribution needs evidence to attach to", () => {
    const h = newHeat();
    for (let i = 0; i < 200; i++) applyPaperTrail(h, SUITE.paperTrail); // 200 Suite cooks
    expect(h.identity).toBeGreaterThan(0);
    expect(h.evidence).toBe(0);
    expect(caseStrength(h)).toBe(0); // √(0 × identity) — suspicion of WHOM about WHAT?
    expect(caseTier(h)).toBe(0);
  });

  it("paper trail is earned on the cook, never ambient — idle days add no identity", () => {
    const h = newHeat();
    const clock = newClock(), market = newMarket();
    for (let i = 0; i < 30; i++) dayTick(clock, h, market); // a month of laying low
    expect(h.identity).toBe(0);
  });
});

describe("Starting stakes (playtest: '$1,500 has nothing at stake up front')", () => {
  it("the opening is a decision: starting cash cannot cover a full premium cook at the Basement", () => {
    const halo = computeProduct(HALO, false, { site: SQUAT })!;
    expect(STARTING_CASH).toBeLessThan(Math.round(halo.unitCost * halo.batchUnits));
  });

  it("but stays at or above the pinned post-raid recovery floor", () => {
    expect(STARTING_CASH).toBeGreaterThanOrEqual(250); // the floor proven viable below
  });

  it("anti-death is a MINIMAL batch, not a full one (design-lead: no cheap-full-cook rule)", () => {
    // Sliders scale the batch, so production access degrades gracefully instead of
    // cliffing: even near-broke, a small dirty cook is possible. Full batches enjoy
    // no protection — being unable to afford one IS the intended pressure.
    const minimal = recipe({ "Spark Base": 20 }, "Rushed", 50, 20, 0);
    const p = computeProduct(minimal, false, { site: SQUAT })!;
    expect(Math.round(p.unitCost * p.batchUnits)).toBeLessThanOrEqual(40);
    expect(p.batchUnits).toBeGreaterThan(0);
  });
});

describe("M3 #4: the scrappy squat career is viable end-to-end", () => {
  it("tier-0 gear is free in both slots — a raid can never strand the player gearless", () => {
    expect(gearValue(newFreeLoadout())).toBe(0);
    for (const slot of GEAR_SLOTS) expect(EQUIPMENT[slot][0].cost).toBe(0);
  });

  it("from $250 (post-raid floor), 10 days of squat play ends cash-positive", () => {
    const market = newMarket(), heat = newHeat(), clock = newClock();
    const gear = newFreeLoadout();
    let cash = 250, stock = 0;
    const rng = () => 0.99; // clean-outcome path: viability, not luck, is under test
    let product = computeProduct(SCRAPPY, false, { site: SQUAT, gear })!;

    const cook = () => {
      expect(overCapacity(SQUAT, stock, product.batchUnits)).toBe(0);
      const cost = Math.round(product.unitCost * product.batchUnits);
      expect(cost).toBeLessThan(100); // the recovery cook is always affordable
      dayTick(clock, heat, market);
      cash -= cost + siteDailyCost(SQUAT);
      stock += product.batchUnits;
      applyPaperTrail(heat, SQUAT.paperTrail);
    };

    cook();
    for (let day = 0; day < 10; day++) {
      for (let d = 0; d < 3 && stock >= 15; d++) {
        const ev = evalSegment(product, "Grinders", market, 0);
        if (!ev.purityOk || ev.estUnits <= 0) break;
        const res = resolveDeal(product, { price: ev.price, estUnits: ev.estUnits, stock },
          { location: "Street Corner", buyer: "Regular", size: "Normal" }, { rng });
        stock -= res.moved + res.unitsLost;
        cash += res.revenue;
        if (res.moved > 0) recordSale(market, "Grinders", res.moved, product.effects);
        dealTick(clock, heat, market);
      }
      if (stock < 15) cook();
    }
    expect(cash).toBeGreaterThan(250);
    expect(caseTier(heat)).toBe(0); // and quietly: the squat leaves no paper
  });
});

describe("M3 #5: physical constraints actually constrain", () => {
  it("the site clamps cleanliness: dialing 100 at Mom's Basement IS dialing 55", () => {
    const dialed = computeProduct(recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 100), false, { site: SQUAT })!;
    const honest = computeProduct(recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 55), false)!;
    expect(dialed.quality).toEqual(honest.quality);
    expect(dialed.unitCost).toBe(honest.unitCost); // you don't pay for cleanliness you can't run
  });

  it("the site caps the batch", () => {
    const p = computeProduct(HALO, false, { site: SQUAT })!;
    expect(p.batchUnits).toBe(SQUAT.batchCap);
  });

  it("overCapacity blocks planning, arithmetic exact", () => {
    expect(overCapacity(SQUAT, 30, 45)).toBe(15);
    expect(overCapacity(SQUAT, 10, 45)).toBe(0);
  });
});

describe("M3 #6: the negative criterion — upgrade never replaces formulate (S6 guard)", () => {
  it("the full rig at the Clean Suite cannot make pure chalk a business", () => {
    for (let i = 0; i < 20; i++) {
      const p = computeProduct(PURE_CHALK, true, { site: SUITE, gear: FULL_RIG })!;
      expect(p.effectMag).toBe(0); // gear touches yield/variance/trace/quality — never identity
      for (const seg in SEGMENTS) {
        expect(evalSegment(p, seg, newMarket()).estUnits).toBe(0);
      }
    }
  });

  it("gear improves the economics of a sensible product without touching its market fit", () => {
    const bare = computeProduct(HALO, false)!;
    const rigged = computeProduct(HALO, false, { gear: FULL_RIG })!;
    const fitBare = evalSegment(bare, "Connoisseurs", newMarket());
    const fitRigged = evalSegment(rigged, "Connoisseurs", newMarket());
    expect(fitRigged.effectFit).toBeCloseTo(fitBare.effectFit, 6); // same recipe, same fit
    expect(rigged.unitCost).toBeLessThan(bare.unitCost);           // better margins…
    expect(rigged.trace).toBeGreaterThan(bare.trace);              // …bigger footprint
  });
});
