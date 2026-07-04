// §4.6 Deal-Level Exposure — Milestone 1 behavioral invariants.
// These pin the RISK MODEL (deterministic), not the dice. Every location upside
// must keep its shadow; if a tuning pass breaks one of these, the tradeoff died.

import { describe, expect, it } from "vitest";
import {
  computeProduct, dealRisks, previewDeal, resolveDeal,
  type DealChoice, type Product, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
function recipe(amounts: Record<string, number>, mode: Recipe["mode"] = "Standard",
  intensity = 50, cleanliness = 50, cutRatio = 0): Recipe {
  const full: Record<string, number> = {};
  for (const i of ALL) full[i] = amounts[i] ?? 0;
  return { amounts: full, mode, intensity, cleanliness, cutRatio };
}

const PLAIN = computeProduct(recipe({ "Spark Base": 60, "Velvet Binder": 40 }), false)!;
const BRANDED = computeProduct(recipe({ "Glass Bloom": 60, "Velvet Binder": 40 }, "Attended", 50, 80, 0), false)!; // high trace

const choice = (location: string, buyer: string, size: string): DealChoice => ({ location, buyer, size });
const OFFER = { price: 20, estUnits: 30 };

describe("location tradeoffs (every upside has a shadow)", () => {
  it("Street Corner has higher interruption risk than Private Loft", () => {
    const street = dealRisks(PLAIN, choice("Street Corner", "New Face", "Normal"));
    const loft = dealRisks(PLAIN, choice("Private Loft", "New Face", "Normal"));
    expect(street.pInterrupt).toBeGreaterThan(loft.pInterrupt);
  });

  it("Private Loft has higher identification risk than Street Corner when buyer trust is low", () => {
    const street = dealRisks(PLAIN, choice("Street Corner", "Desperate Stranger", "Normal"));
    const loft = dealRisks(PLAIN, choice("Private Loft", "Desperate Stranger", "Normal"));
    expect(loft.pIdentify).toBeGreaterThan(street.pIdentify);
  });

  it("the safer venue pays better per unit (upside intact)", () => {
    // Loft price premium exists precisely because its shadow is identity risk.
    const loftClean = resolveDeal(PLAIN, OFFER, choice("Private Loft", "Regular", "Small"), { rng: () => 0.99 });
    const streetClean = resolveDeal(PLAIN, OFFER, choice("Street Corner", "Regular", "Small"), { rng: () => 0.99 });
    expect(loftClean.revenue / loftClean.moved).toBeGreaterThan(streetClean.revenue / streetClean.moved);
    // ...while the street moves more volume (its upside).
    expect(streetClean.moved).toBeGreaterThan(loftClean.moved);
  });
});

describe("deal size", () => {
  it("Bulk deals create more evidence risk than Small handoffs", () => {
    const bulk = dealRisks(PLAIN, choice("Street Corner", "New Face", "Bulk"));
    const small = dealRisks(PLAIN, choice("Street Corner", "New Face", "Small"));
    expect(bulk.pEvidence).toBeGreaterThan(small.pEvidence);
    expect(bulk.exposure).toBeGreaterThan(small.exposure);
  });
});

describe("buyer reads", () => {
  it("Regular buyers reduce exposure compared to New Face", () => {
    const reg = dealRisks(PLAIN, choice("Club Bathroom", "Regular", "Normal"));
    const newFace = dealRisks(PLAIN, choice("Club Bathroom", "New Face", "Normal"));
    expect(reg.exposure).toBeLessThan(newFace.exposure);
  });

  it("Desperate Stranger increases interruption and volatility", () => {
    const desp = dealRisks(PLAIN, choice("Club Bathroom", "Desperate Stranger", "Normal"));
    const newFace = dealRisks(PLAIN, choice("Club Bathroom", "New Face", "Normal"));
    expect(desp.pInterrupt).toBeGreaterThan(newFace.pInterrupt);
  });
});

describe("conspicuousness — brand equity IS transaction exposure (§2.1 made physical)", () => {
  it("branded/high-trace products carry higher identification and evidence risk", () => {
    const c = choice("Club Bathroom", "New Face", "Normal");
    const plain = dealRisks(PLAIN, c, 0);
    const branded = dealRisks(BRANDED, c, 10); // famous, distinctive product
    expect(branded.pIdentify).toBeGreaterThan(plain.pIdentify);
    expect(branded.pEvidence).toBeGreaterThan(plain.pEvidence);
  });

  it("fame alone raises exposure (people asking for it by name is a risk)", () => {
    const c = choice("Street Corner", "New Face", "Normal");
    expect(dealRisks(PLAIN, c, 12).exposure).toBeGreaterThan(dealRisks(PLAIN, c, 0).exposure);
  });
});

describe("exposure feeds heat without becoming heat (heat DELTAS, not a meter)", () => {
  // rng sequences steer resolveDeal down specific branches:
  // rolls are [sting, interrupt, spooked-vs-interrupted, seized] then [identify].
  const HOT = choice("Street Corner", "Desperate Stranger", "Bulk");

  it("clean sale produces no heat delta", () => {
    const r = resolveDeal(PLAIN, OFFER, choice("Private Loft", "Regular", "Small"), { rng: () => 0.99 });
    expect(["Clean Sale", "Clean but Tense"]).toContain(r.outcome);
    expect(r.heatDelta).toEqual({ street: 0, evidence: 0, identity: 0 });
  });

  it("product seized creates an evidence delta", () => {
    const rolls = [0.99, 0.0, 0.99, 0.0]; // no sting → interrupted → not spooked → seized
    let i = 0;
    const r = resolveDeal(BRANDED, OFFER, HOT, { fame: 10, rng: () => rolls[i++] ?? 0.99 });
    expect(r.outcome).toBe("Product Seized");
    expect(r.heatDelta.evidence).toBeGreaterThan(0);
    expect(r.revenue).toBe(0);
  });

  it("dealer identified creates an identity delta — and the money still comes through", () => {
    const rolls = [0.99, 0.99, 0.0]; // no sting → no interrupt → identified
    let i = 0;
    const r = resolveDeal(BRANDED, OFFER, choice("Private Loft", "Desperate Stranger", "Normal"),
      { fame: 10, rng: () => rolls[i++] ?? 0.99 });
    expect(r.outcome).toBe("Dealer Identified");
    expect(r.heatDelta.identity).toBeGreaterThan(0);
    expect(r.revenue).toBeGreaterThan(0); // the tempting part: the sale WORKED
  });

  it("buyer spooked = suspicion without evidence", () => {
    const rolls = [0.99, 0.0, 0.0]; // no sting → interrupted → spooked branch
    let i = 0;
    const r = resolveDeal(PLAIN, OFFER, HOT, { rng: () => rolls[i++] ?? 0.99 });
    expect(r.outcome).toBe("Buyer Spooked");
    expect(r.heatDelta.evidence).toBe(0);
    expect(r.heatDelta.street).toBeGreaterThan(0);
  });
});

describe("wholesale bulk (dump now, give up price control)", () => {
  const CLEAN = () => 0.99; // steer every roll to the clean branch

  it("Bulk moves more units than Normal, but earns less per unit", () => {
    const deal = (size: string) => resolveDeal(PLAIN, OFFER, choice("Club Bathroom", "Regular", size), { rng: CLEAN });
    const bulk = deal("Bulk"), normal = deal("Normal");
    expect(bulk.moved).toBeGreaterThan(normal.moved);
    expect(bulk.revenue / bulk.moved).toBeLessThan(normal.revenue / normal.moved);
  });

  it("Small earns a retail premium per unit over Normal", () => {
    const deal = (size: string) => resolveDeal(PLAIN, OFFER, choice("Club Bathroom", "Regular", size), { rng: CLEAN });
    const small = deal("Small"), normal = deal("Normal");
    expect(small.revenue / small.moved).toBeGreaterThan(normal.revenue / normal.moved);
    expect(small.risks.exposure).toBeLessThan(normal.risks.exposure);
  });

  it("premium-segment Bulk: beats Normal on total revenue, loses on margin, raises identity risk", () => {
    // loyalty ≥ 0.7 marks a premium/loyal segment (Connoisseurs) → connected buyer
    const opts = { rng: CLEAN, loyalty: 0.9 };
    const bulk = resolveDeal(PLAIN, OFFER, choice("Private Loft", "Regular", "Bulk"), opts);
    const normal = resolveDeal(PLAIN, OFFER, choice("Private Loft", "Regular", "Normal"), opts);
    expect(bulk.revenue).toBeGreaterThan(normal.revenue);        // the temptation
    expect(bulk.marginPct).toBeLessThan(normal.marginPct);       // the discount
    expect(bulk.risks.pIdentify).toBeGreaterThan(normal.risks.pIdentify); // the shadow
  });
});

describe("batch inventory: deals consume finite stock (playtest finding: seized ≠ gone)", () => {
  const CLEAN = () => 0.99;
  const HOT = choice("Street Corner", "Desperate Stranger", "Bulk");

  it("a batch has finite units, and cutting stretches it", () => {
    const straight = computeProduct(recipe({ "Spark Base": 100 }), false)!;
    const cut = computeProduct(recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30), false)!;
    expect(straight.batchUnits).toBeGreaterThan(0);
    expect(cut.batchUnits).toBeGreaterThan(straight.batchUnits);
  });

  it("bigger input totals cook bigger batches at the same quality and unit cost", () => {
    const small = computeProduct(recipe({ "Spark Base": 30, "Velvet Binder": 20 }), false)!;
    const big = computeProduct(recipe({ "Spark Base": 60, "Velvet Binder": 40 }), false)!;
    expect(big.batchUnits).toBe(small.batchUnits * 2);   // quantity control = slider totals
    expect(big.quality.pot).toBeCloseTo(small.quality.pot, 5); // same ratios → same drug
    expect(big.unitCost).toBeCloseTo(small.unitCost, 5);
  });

  it("moved units are capped by remaining stock", () => {
    const r = resolveDeal(PLAIN, { ...OFFER, stock: 5 }, choice("Club Bathroom", "Regular", "Bulk"), { rng: CLEAN });
    expect(r.moved).toBe(5);
  });

  it("seizure destroys the units brought to the deal", () => {
    const rolls = [0.99, 0.0, 0.99, 0.0]; // no sting → interrupted → not spooked → seized
    let i = 0;
    const r = resolveDeal(BRANDED, { ...OFFER, stock: 40 }, HOT, { fame: 10, rng: () => rolls[i++] ?? 0.99 });
    expect(r.outcome).toBe("Product Seized");
    expect(r.moved).toBe(0);
    expect(r.unitsLost).toBeGreaterThan(0);
    expect(r.unitsLost).toBeLessThanOrEqual(40);
  });

  it("a spooked buyer moves partial units; the rest returns to stock (nothing destroyed)", () => {
    const rolls = [0.99, 0.0, 0.0]; // no sting → interrupted → spooked
    let i = 0;
    const r = resolveDeal(PLAIN, { ...OFFER, stock: 40 }, HOT, { rng: () => rolls[i++] ?? 0.99 });
    expect(r.outcome).toBe("Buyer Spooked");
    expect(r.moved).toBeGreaterThan(0);
    expect(r.moved).toBeLessThan(40);
    expect(r.unitsLost).toBe(0);
  });

  it("previewDeal matches what a clean sale actually moves (UI shows the truth)", () => {
    const offer = { ...OFFER, stock: 10 };
    const c = choice("Club Bathroom", "Regular", "Normal");
    const pv = previewDeal(PLAIN, offer, c);
    const r = resolveDeal(PLAIN, offer, c, { rng: CLEAN });
    expect(pv.stockLimited).toBe(true); // demand ~30u vs stock 10
    expect(r.moved).toBe(pv.brought);
    expect(r.revenue).toBe(Math.round(pv.brought * pv.unitPrice));
  });

  it("an interrupted deal loses nothing — you walked with the product", () => {
    const rolls = [0.99, 0.0, 0.99, 0.99]; // interrupted, not spooked, not seized
    let i = 0;
    const r = resolveDeal(PLAIN, { ...OFFER, stock: 40 }, HOT, { rng: () => rolls[i++] ?? 0.99 });
    expect(r.outcome).toBe("Deal Interrupted");
    expect(r.moved).toBe(0);
    expect(r.unitsLost).toBe(0);
  });
});

describe("selling must stay tempting (anti-punitive check)", () => {
  it("a sane deal (Regular buyer, Normal size) resolves clean most of the time", () => {
    const risks = dealRisks(PLAIN, choice("Club Bathroom", "Regular", "Normal"));
    const pAnythingBad = risks.pSting + risks.pInterrupt + risks.pIdentify;
    expect(pAnythingBad).toBeLessThan(0.4);
  });

  it("even the recklessness ceiling is not certain doom", () => {
    const risks = dealRisks(BRANDED, choice("Street Corner", "Desperate Stranger", "Bulk"), 12);
    expect(risks.pInterrupt).toBeLessThanOrEqual(0.75);
    expect(risks.exposure).toBeLessThanOrEqual(100);
  });
});
