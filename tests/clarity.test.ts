// M2.5b Clarity Pass — the sim must EXPLAIN itself (playtest findings L1/L4/L5, S5).
// These pin the breakdown contracts: the parts shown in the UI must actually
// recompose into the numbers the game runs on, or the panels are decoration.

import { describe, expect, it } from "vitest";
import {
  applyDeal, caseTier, computeProduct, cookTick, dealRisks, evalSegment,
  newHeat, newMarket, type HeatDelta, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
function recipe(amounts: Record<string, number>): Recipe {
  const full: Record<string, number> = {};
  for (const i of ALL) full[i] = amounts[i] ?? 0;
  return { amounts: full, mode: "Standard", intensity: 50, cleanliness: 50, cutRatio: 0 };
}
const HALO = computeProduct(recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }), false)!;

describe("L4: the price is exactly its printed parts", () => {
  it("priceParts multiply to the price in every segment that buys", () => {
    const m = newMarket();
    for (const seg of ["Connoisseurs", "Grinders", "Wellness Crowd", "The Desperate", "The Numb"]) {
      const r = evalSegment(HALO, seg, m, 40);
      if (!r.purityOk) { expect(r.priceParts).toBeNull(); continue; }
      const p = r.priceParts!;
      const product = p.base * p.elasticity * p.fit * p.potency * p.novelty * p.brand;
      expect(product).toBeCloseTo(r.price, 1);
    }
  });

  it("a rejected product has no price to explain", () => {
    const dirty = computeProduct(
      { ...recipe({ "Spark Base": 60, "Chalk Dust": 40 }), cleanliness: 0, cutRatio: 60 }, false)!;
    const r = evalSegment(dirty, "Connoisseurs", newMarket(), 0);
    expect(r.purityOk).toBe(false);
    expect(r.priceParts).toBeNull();
  });
});

describe("L5: exposure is exactly its printed parts", () => {
  it("parts recompose the headline score across choices", () => {
    for (const location of ["Street Corner", "Club Bathroom", "Private Loft"]) {
      for (const buyer of ["Regular", "New Face", "Desperate Stranger"]) {
        for (const size of ["Small", "Normal", "Bulk"]) {
          const r = dealRisks(HALO, { location, buyer, size }, 10, 12, 6);
          const p = r.parts;
          const sum = (p.venue + p.buyer + p.product + p.fame + p.heat - p.skill - p.trust) * p.sizeMult;
          expect(Math.min(100, Math.max(0, sum))).toBeCloseTo(r.exposure, 6);
        }
      }
    }
  });

  it("fame is its own visible line, not buried in the product term (L3)", () => {
    const anon = dealRisks(HALO, { location: "Club Bathroom", buyer: "New Face", size: "Normal" }, 0);
    const famous = dealRisks(HALO, { location: "Club Bathroom", buyer: "New Face", size: "Normal" }, 15);
    expect(anon.parts.fame).toBe(0);
    expect(famous.parts.fame).toBe(15);
    expect(famous.parts.product).toBeCloseTo(anon.parts.product, 6); // fame didn't leak
  });
});

describe("L1: every identity point is attributed", () => {
  const CLEAN: HeatDelta = { street: 0, evidence: 0, identity: 0 };
  const IDENTIFIED: HeatDelta = { street: 0, evidence: 0, identity: 2 };
  const SEIZED: HeatDelta = { street: 1, evidence: 2, identity: 0 };

  it("the fame pattern tax is reported, not silent", () => {
    const h = newHeat();
    const rep = applyDeal(h, "Grinders", CLEAN, { completed: true, signature: "s", fame: 12 });
    expect(rep.identityFromFame).toBeCloseTo(1 / 3, 6);
    expect(rep.identityFromEvent).toBe(0);
    expect(h.identity).toBeCloseTo(1 / 3, 6);
  });

  it("event identity and fame tax are reported separately and sum to the pool change", () => {
    const h = newHeat();
    const rep = applyDeal(h, "Grinders", IDENTIFIED, { completed: true, signature: "s", fame: 12 });
    expect(rep.identityFromEvent).toBeCloseTo(10, 6);
    expect(rep.identityFromFame).toBeCloseTo(1 / 3, 6);
    expect(h.identity).toBeCloseTo(rep.identityFromEvent + rep.identityFromFame, 6);
  });

  it("evidence report matches the pool and counts the file it joined", () => {
    const h = newHeat();
    const first = applyDeal(h, "Grinders", SEIZED, { completed: false, signature: "sig", trace: 50 });
    expect(first.linkedPrior).toBe(0);
    expect(first.evidence).toBeCloseTo(8, 6); // 2·4·(1+0)
    const second = applyDeal(h, "Grinders", SEIZED, { completed: false, signature: "sig", trace: 50 });
    expect(second.linkedPrior).toBe(1);
    expect(second.evidence).toBeGreaterThan(first.evidence); // the file compounds
    expect(h.evidence).toBeCloseTo(first.evidence + second.evidence, 6);
  });
});

describe("S5: the hammer is findable (tier-4 threshold 70)", () => {
  const deal = (h: ReturnType<typeof newHeat>, delta: HeatDelta, completed: boolean) =>
    applyDeal(h, "Grinders", delta, { completed, signature: "the-blue", fame: 12 });

  it("a determined overreach reaches the warrant within a session", () => {
    const h = newHeat();
    for (let week = 0; week < 12 && caseTier(h) < 4; week++) {
      deal(h, { street: 0, evidence: 0, identity: 0 }, true);
      deal(h, { street: 1, evidence: 2, identity: 0 }, false); // seizure, linked file
      deal(h, { street: 0, evidence: 0, identity: 2 }, true);  // identified
      cookTick(h);
    }
    expect(caseTier(h)).toBe(4);
  });

  it("moderate play still never sees it — earned, not ambient", () => {
    const h = newHeat();
    for (let week = 0; week < 40; week++) {
      for (let d = 0; d < 3; d++) applyDeal(h, "Grinders", { street: 0, evidence: 0, identity: 0 },
        { completed: true, signature: "v1", fame: 4 });
      cookTick(h);
    }
    expect(caseTier(h)).toBeLessThanOrEqual(1);
  });
});
