// §4.7 Heat & Investigation — M1.5 behavioral invariants.
// The system's contract: pressure is EARNED, never ambient. Moderate play is
// sustainable forever; reckless play escalates; recovery is always possible.

import { describe, expect, it } from "vitest";
import {
  applyDeal, applyRaid, caseStrength, caseTier, cookTick, heatExposure,
  layLow, newHeat, raidCheck, signatureKey,
  type HeatDelta, type HeatState, type Recipe,
} from "../src/sim";

const CLEAN: HeatDelta = { street: 0, evidence: 0, identity: 0 };
const SPOOKED: HeatDelta = { street: 1, evidence: 0, identity: 0 };
const SEIZED: HeatDelta = { street: 1, evidence: 2, identity: 0 };
const IDENTIFIED: HeatDelta = { street: 0, evidence: 0, identity: 2 };

const deal = (h: HeatState, delta: HeatDelta, sig = "sigA", fame = 0, seg = "Grinders") =>
  applyDeal(h, seg, delta, { completed: delta !== SEIZED, signature: sig, fame });

describe("street heat — the small-drip tax", () => {
  it("clean small sales still raise street heat over time", () => {
    const h = newHeat();
    for (let i = 0; i < 10; i++) deal(h, CLEAN);
    expect(h.street["Grinders"]).toBeGreaterThan(3); // 10 sightings, zero bad outcomes
  });

  it("street heat decays on the cook tick", () => {
    const h = newHeat();
    for (let i = 0; i < 10; i++) deal(h, SPOOKED);
    const before = h.street["Grinders"];
    cookTick(h);
    expect(h.street["Grinders"]).toBeLessThan(before);
  });

  it("lay low decays street heat but never evidence", () => {
    const h = newHeat();
    for (let i = 0; i < 5; i++) deal(h, SPOOKED);
    deal(h, SEIZED);
    const evBefore = h.evidence, stBefore = h.street["Grinders"];
    layLow(h);
    expect(h.street["Grinders"]).toBeLessThan(stBefore);
    expect(h.evidence).toBe(evBefore);
  });

  it("street heat raises deal exposure in that market", () => {
    const h = newHeat();
    for (let i = 0; i < 12; i++) deal(h, SPOOKED);
    expect(heatExposure(h, "Grinders")).toBeGreaterThan(5);
    expect(heatExposure(h, "Wellness Crowd")).toBe(0); // local, not global
  });
});

describe("case = √(evidence · identity) — both pools required", () => {
  it("high evidence + low identity does not reach warrant tier", () => {
    const h = newHeat();
    h.evidence = 100; h.identity = 5;
    expect(caseTier(h)).toBeLessThan(4);
    expect(raidCheck(h, () => 0)).toBe(false);
  });

  it("high identity + low evidence does not reach warrant tier", () => {
    const h = newHeat();
    h.identity = 100; h.evidence = 5;
    expect(caseTier(h)).toBeLessThan(4);
    expect(raidCheck(h, () => 0)).toBe(false);
  });

  it("both pools high → warrant tier and raid fires", () => {
    const h = newHeat();
    h.evidence = 95; h.identity = 75;
    expect(caseTier(h)).toBe(4);
    expect(raidCheck(h, () => 0.3)).toBe(true);
  });
});

describe("signature linking (§4.7.2)", () => {
  it("consistent-signature seizures compound evidence faster than mixed", () => {
    const same = newHeat();
    for (let i = 0; i < 4; i++) deal(same, SEIZED, "one-recipe");
    const mixed = newHeat();
    for (let i = 0; i < 4; i++) deal(mixed, SEIZED, `recipe-${i}`);
    expect(same.evidence).toBeGreaterThan(mixed.evidence);
  });

  it("breaking the chain stops compounding but never reduces the pool", () => {
    const h = newHeat();
    for (let i = 0; i < 3; i++) deal(h, SEIZED, "old-recipe");
    const evBefore = h.evidence;
    deal(h, SEIZED, "new-recipe"); // chain broken: back to base seizure value
    const firstNewGain = h.evidence - evBefore;
    expect(firstNewGain).toBe(8); // 2·4·(1+0) — no linkage bonus
    expect(h.evidence).toBeGreaterThan(evBefore); // nothing erased
  });

  it("high-trace products link harder: same seizures, thicker file", () => {
    const distinctive = newHeat();
    const generic = newHeat();
    for (let i = 0; i < 4; i++) {
      applyDeal(distinctive, "Grinders", SEIZED, { completed: false, signature: "sig", trace: 80 });
      applyDeal(generic, "Grinders", SEIZED, { completed: false, signature: "sig", trace: 15 });
    }
    expect(distinctive.evidence).toBeGreaterThan(generic.evidence);
  });

  it("materially different recipes produce different signatures", () => {
    const base: Recipe = {
      amounts: { "Spark Base": 60, "Velvet Binder": 40, "Glass Bloom": 0, "Grave Salt": 0, "Neon Spores": 0, "Chalk Dust": 0 },
      mode: "Standard", intensity: 50, cleanliness: 50, cutRatio: 0,
    };
    const changed = { ...base, amounts: { ...base.amounts, "Spark Base": 20, "Glass Bloom": 60 } };
    const modeSwap = { ...base, mode: "Attended" as const };
    expect(signatureKey(base)).not.toBe(signatureKey(changed));
    expect(signatureKey(base)).not.toBe(signatureKey(modeSwap));
    expect(signatureKey(base)).toBe(signatureKey({ ...base })); // stable
  });
});

describe("the raid is a setback, not a fail state (§4.7.5)", () => {
  it("a bust drops the case tier by at least two", () => {
    const h = newHeat();
    h.evidence = 95; h.identity = 80; h.street["Grinders"] = 60;
    const tierBefore = caseTier(h);
    applyRaid(h);
    expect(tierBefore - caseTier(h)).toBeGreaterThanOrEqual(2);
    expect(h.identity).toBeGreaterThan(50); // they still know your face
  });
});

describe("career simulations — the system's contract", () => {
  it("moderate play with occasional lay-low stays at tier ≤ 1 indefinitely", () => {
    const h = newHeat();
    for (let week = 0; week < 40; week++) {
      // a sane career: 3 clean-ish deals per batch, one goes slightly wrong sometimes
      for (let d = 0; d < 3; d++) deal(h, CLEAN, "recipe-v1", 4);
      if (week % 5 === 0) deal(h, SPOOKED, "recipe-v1", 4);
      cookTick(h);
      if (week % 4 === 0) layLow(h);
    }
    expect(caseTier(h)).toBeLessThanOrEqual(1);
    expect(h.street["Grinders"]).toBeLessThan(40); // pressure bounded, not runaway
  });

  it("reckless play escalates to warrant territory within a session", () => {
    const h = newHeat();
    for (let week = 0; week < 10; week++) {
      // famous branded product, same recipe forever, hot deals: seizures + identified
      for (let d = 0; d < 2; d++) deal(h, CLEAN, "the-blue", 12);
      deal(h, SEIZED, "the-blue", 12);
      deal(h, IDENTIFIED, "the-blue", 12);
      cookTick(h);
    }
    expect(caseTier(h)).toBeGreaterThanOrEqual(3);
    expect(caseStrength(h)).toBeGreaterThan(50);
  });

  it("evidence survives everything except a bust", () => {
    const h = newHeat();
    deal(h, SEIZED);
    const ev = h.evidence;
    for (let i = 0; i < 50; i++) { cookTick(h); layLow(h); }
    expect(h.evidence).toBe(ev);
  });
});
