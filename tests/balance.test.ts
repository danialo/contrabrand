// DESIGN.md Appendix A3 — the doc's balance sanity checks as executable invariants.
// These test BEHAVIOR, not exact numbers: tune data.ts freely; if one of these breaks,
// the design claim broke, not just a constant.

import { describe, expect, it } from "vitest";
import {
  SEGMENTS, TREND_GRACE, archetypeRead, computeProduct, evalSegment, newMarket, noveltyFor,
  recordSale, shiftTrend, tickMarket, trendTick, floodPressure, generateName, slangLine,
  type Product, type Recipe,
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

/** Deterministic expectation — tests never roll variance. */
const product = (r: Recipe): Product => computeProduct(r, false)!;

/** A segment "buys" when it doesn't reject and demand is nonzero at a profit. */
function buys(p: Product, seg: string) {
  const r = evalSegment(p, seg, newMarket());
  return r.purityOk && r.estUnits > 0 && r.marginPct > 0;
}

// --- canonical recipes used across tests
const GUTTER = recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30);
const HALO   = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85, 0);
const LULL   = recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Standard", 40, 60, 0);
const GRAVEMILK = recipe({ "Grave Salt": 65, "Chalk Dust": 35 }, "Rushed", 65, 30, 25);

describe("A3: no god recipe", () => {
  // Specialists get hard-rejected somewhere — their strengths cost them a market.
  const specialists: [string, Recipe][] = [
    ["Gutter", GUTTER],
    ["Halo", HALO],
    ["Lull", LULL],
    ["Gravemilk", GRAVEMILK],
    ["Chromite-ish", recipe({ "Spark Base": 50, "Glass Bloom": 50 }, "Standard", 55, 55, 0)],
  ];
  for (const [name, r] of specialists) {
    it(`${name} does not sell to every segment`, () => {
      const p = product(r);
      const losses = Object.keys(SEGMENTS).filter(s => !buys(p, s));
      expect(losses.length).toBeGreaterThan(0);
    });
  }

  // A generalist may legally sell a trickle everywhere — but "no god recipe" means
  // DOMINANCE is impossible: in every segment, some specialist out-earns it.
  it("a balanced generalist is out-earned by a specialist in every segment", () => {
    const generalist = product(recipe(
      { "Spark Base": 20, "Velvet Binder": 20, "Glass Bloom": 20, "Grave Salt": 20, "Neon Spores": 20 },
      "Attended", 50, 70, 0));
    const bestSpecialist: Record<string, Recipe> = {
      "Connoisseurs": HALO,
      "Grinders": GUTTER,
      "Wellness Crowd": LULL,
      "The Desperate": GUTTER,
      "The Numb": GRAVEMILK,
      "Psychonauts": recipe({ "Neon Spores": 55, "Glass Bloom": 45 }, "Standard", 50, 50, 0), // Fizzlewhip
    };
    for (const seg of Object.keys(SEGMENTS)) {
      const m = newMarket();
      const genRev = evalSegment(generalist, seg, m).revenue;
      const specRev = evalSegment(product(bestSpecialist[seg]), seg, m).revenue;
      expect(specRev, `${seg}: specialist should out-earn generalist`).toBeGreaterThan(genRev);
    }
  });
});

describe("A3: cheap-and-dirty vs clean-and-premium both win, for different people", () => {
  it("Gutter is rejected by Connoisseurs (purity floor)", () => {
    const r = evalSegment(product(GUTTER), "Connoisseurs", newMarket());
    expect(r.purityOk).toBe(false);
  });

  it("Gutter prefers Grinders/Desperate over Connoisseurs", () => {
    const p = product(GUTTER);
    expect(buys(p, "Grinders")).toBe(true);
    expect(buys(p, "The Desperate")).toBe(true);
    expect(buys(p, "Connoisseurs")).toBe(false);
  });

  it("Halo prefers Connoisseurs over The Desperate", () => {
    const p = product(HALO);
    const conn = evalSegment(p, "Connoisseurs", newMarket());
    const desp = evalSegment(p, "The Desperate", newMarket());
    expect(buys(p, "Connoisseurs")).toBe(true);
    expect(conn.revenue).toBeGreaterThan(desp.revenue);
    expect(desp.marginPct).toBeLessThan(conn.marginPct);
  });

  it("at least two distinct recipes clear 50% margin for different segments", () => {
    const gutterGrinders = evalSegment(product(GUTTER), "Grinders", newMarket());
    const lullWellness = evalSegment(product(LULL), "Wellness Crowd", newMarket());
    expect(gutterGrinders.marginPct).toBeGreaterThan(50);
    expect(lullWellness.marginPct).toBeGreaterThan(50);
  });
});

describe("A3: toxicity soft cliff (risk_fit is a sigmoid, not a slope)", () => {
  // Synthetic product pinned at toxicity 45 — the doc's canonical example (§2.4).
  const tox45: Product = {
    effects: [50, 25, 0, 0], effectMag: Math.hypot(50, 25, 0, 0),
    quality: { pot: 60, pur: 70, smooth: 50, stab: 50, addict: 30, tox: 45 },
    trace: 30, yieldMult: 1, batchUnits: 60, unitCost: 5, band: 0, cutFlag: false,
  };

  it("toxicity 45: hard no for Connoisseurs, acceptable for Grinders, ignored by Desperate", () => {
    const m = newMarket();
    const conn = evalSegment(tox45, "Connoisseurs", m).riskFit;
    const grind = evalSegment(tox45, "Grinders", m).riskFit;
    const desp = evalSegment(tox45, "The Desperate", m).riskFit;
    expect(conn).toBeLessThan(0.1);     // flee
    expect(grind).toBeGreaterThan(0.5); // acceptable
    expect(desp).toBeGreaterThan(0.8);  // barely cares
    expect(conn).toBeLessThan(grind);
    expect(grind).toBeLessThan(desp);
  });
});

describe("A4: archetype recognition legibility (anchors classify, they don't prescribe)", () => {
  const pairs: [string, Recipe][] = [
    ["Chromite",   recipe({ "Spark Base": 50, "Glass Bloom": 50 }, "Standard", 55, 55, 0)],
    ["Lull",       LULL],
    ["Verve",      recipe({ "Spark Base": 55, "Velvet Binder": 45 }, "Attended", 45, 80, 0)],
    ["Fizzlewhip", recipe({ "Neon Spores": 55, "Glass Bloom": 45 }, "Standard", 50, 50, 0)],
    ["Gravemilk",  GRAVEMILK],
    ["Silkline",   HALO],
  ];
  for (const [expected, r] of pairs) {
    it(`obvious ${expected} build classifies as ${expected}`, () => {
      const read = archetypeRead(product(r));
      expect(read.nearest).toBe(expected);
      expect(read.dist).toBeLessThan(0.22); // within family-recognition range
    });
  }
});

describe("archetype recognition is direction-primary (playtest regression)", () => {
  // Found in playtest: a Neon-dominant psychedelic ("Sporesink") read Fizzlewhip-ish,
  // but adding just 10 Velvet Binder flipped it to Silkline — the binder diluted the
  // effect vector toward the origin and polished quality toward Silkline's clean anchor.
  // Family identity must follow the DIRECTION of the effect vector, not its strength.
  const SPORESINK = recipe({ "Neon Spores": 100, "Glass Bloom": 10, "Grave Salt": 18 }, "Standard", 50, 100, 0);
  const WITH_BINDER = recipe({ "Neon Spores": 100, "Glass Bloom": 10, "Grave Salt": 18, "Velvet Binder": 10 }, "Standard", 50, 100, 0);

  it("a Neon-dominant psychedelic classifies as Fizzlewhip", () => {
    expect(archetypeRead(product(SPORESINK)).nearest).toBe("Fizzlewhip");
  });

  it("a splash of binder does NOT flip the family (weaker variant, same drug)", () => {
    expect(archetypeRead(product(WITH_BINDER)).nearest).toBe("Fizzlewhip");
  });

  it("a genuinely binder-dominant clean product still reads Silkline", () => {
    const silk = recipe({ "Velvet Binder": 60, "Glass Bloom": 40 }, "Attended", 40, 85, 0);
    expect(archetypeRead(product(silk)).nearest).toBe("Silkline");
  });
});

describe("process moves the product meaningfully (Milestone-0 ship gate)", () => {
  it("same ingredients, dirty-rushed vs clean-attended repositions across segments", () => {
    const base = { "Spark Base": 55, "Velvet Binder": 45 };
    const dirty = product(recipe(base, "Rushed", 70, 15, 25));
    const clean = product(recipe(base, "Attended", 45, 80, 0));

    // process alone shifts purity substantially
    expect(clean.quality.pur - dirty.quality.pur).toBeGreaterThan(15);

    // and that shift changes WHO buys — Connoisseurs reject dirty, accept clean
    expect(buys(dirty, "Connoisseurs")).toBe(false);
    expect(buys(clean, "Connoisseurs")).toBe(true);
  });
});

describe("tuning finding: the Gravemilk hole (fixed by The Numb)", () => {
  it("dirty downers have at least one viable buyer", () => {
    const p = product(GRAVEMILK);
    const anyBuyer = Object.keys(SEGMENTS).some(s => buys(p, s));
    expect(anyBuyer).toBe(true);
  });

  it("The Numb specifically wants sedation, not Gutter uppers", () => {
    expect(buys(product(GRAVEMILK), "The Numb")).toBe(true);
    expect(buys(product(GUTTER), "The Numb")).toBe(false);
  });

  it("The Desperate stays potency-at-any-cost (not bent into a downer market)", () => {
    const gutterFit = evalSegment(product(GUTTER), "The Desperate", newMarket());
    const milkFit = evalSegment(product(GRAVEMILK), "The Desperate", newMarket());
    expect(gutterFit.effectFit).toBeGreaterThan(milkFit.effectFit);
  });
});

describe("market memory: saturation and trend", () => {
  it("flooding scales with volume: dumping a full batch craters the price", () => {
    const m = newMarket();
    const p = product(GUTTER);
    const before = evalSegment(p, "Grinders", m);
    recordSale(m, "Grinders", 60, p.effects); // one bulk deal, whole batch
    const after = evalSegment(p, "Grinders", m);
    expect(after.price).toBeLessThan(before.price * 0.85);   // ≥15% price drop from ONE dump
    expect(after.estUnits).toBeLessThan(before.estUnits);
  });

  it("dumping into a SMALL segment hits harder than into a big one", () => {
    const m = newMarket();
    const p = product(GUTTER);
    recordSale(m, "Grinders", 60, p.effects);        // appetite 100
    recordSale(m, "Wellness Crowd", 60, p.effects);  // appetite 45
    expect(noveltyFor(m, "Wellness Crowd", p.effects))
      .toBeLessThan(noveltyFor(m, "Grinders", p.effects));
    expect(noveltyFor(m, "Wellness Crowd", p.effects)).toBeLessThan(0.5); // cratered
  });

  it("a small handoff barely moves the market", () => {
    const m = newMarket();
    const p = product(GUTTER);
    recordSale(m, "Grinders", 5, p.effects);
    expect(noveltyFor(m, "Grinders", p.effects)).toBeGreaterThanOrEqual(0.9);
  });

  it("flooding is PER PROFILE: someone else's glut doesn't sour your unrelated product", () => {
    // The playtest finding: two completely different lines both read "market flooded".
    const m = newMarket();
    const upper = product(GUTTER);   // stimulant profile
    const downer = product(LULL);    // sedative profile — near-orthogonal
    recordSale(m, "Grinders", 80, upper.effects); // flood the segment with uppers
    expect(noveltyFor(m, "Grinders", upper.effects)).toBeLessThan(0.7);      // uppers: flooded
    expect(noveltyFor(m, "Grinders", downer.effects)).toBeGreaterThan(0.9);  // downers: fresh
  });

  it("similar-but-not-identical profiles share saturation (no dodge by tiny tweaks)", () => {
    const m = newMarket();
    const gutter = product(GUTTER);
    const nearGutter = product(recipe({ "Spark Base": 60, "Chalk Dust": 40 }, "Rushed", 55, 30, 25));
    recordSale(m, "Grinders", 80, gutter.effects);
    expect(noveltyFor(m, "Grinders", nearGutter.effects)).toBeLessThan(0.75); // still competes
  });

  it("the cook clock recovers flooded profiles over time", () => {
    const m = newMarket();
    const p = product(GUTTER);
    recordSale(m, "Grinders", 80, p.effects);
    const flooded = noveltyFor(m, "Grinders", p.effects);
    tickMarket(m); tickMarket(m); tickMarket(m);
    expect(noveltyFor(m, "Grinders", p.effects)).toBeGreaterThan(flooded + 0.15);
  });

  it("shiftTrend clears the glut", () => {
    const m = newMarket();
    const p = product(GUTTER);
    recordSale(m, "Grinders", 80, p.effects);
    shiftTrend(m);
    expect(noveltyFor(m, "Grinders", p.effects)).toBe(1.0);
  });
});

describe("naming (§2.6)", () => {
  it("generates a non-empty name from a recipe", () => {
    const p = product(GUTTER);
    for (let i = 0; i < 20; i++) {
      const name = generateName(GUTTER.amounts, p);
      expect(name.length).toBeGreaterThan(2);
    }
  });

  it("street slang mutates at the 3rd repeat sale", () => {
    expect(slangLine("Glass Rush", "Grinders", 1)).toBeNull();
    expect(slangLine("Glass Rush", "Grinders", 3)).toContain("Rush");
    expect(slangLine("Glass Rush", "Grinders", 6)).toContain("Police");
  });
});

describe("Trend hazard (tastes drift on the world's schedule, not a free button)", () => {
  it("never fires during the grace period, even on a hot roll", () => {
    const m = newMarket();
    for (let day = 0; day < TREND_GRACE; day++) {
      expect(trendTick(m, () => 0)).toBe(false); // rng 0 = maximally unlucky player
    }
  });

  it("the hazard ramps after grace and a shift resets it", () => {
    const m = newMarket();
    // fires the first day the ramp clears a 5% bar: grace + 2 days at 3%/day
    let fired = 0;
    for (let day = 0; day < 40 && !fired; day++) {
      if (trendTick(m, () => 0.05)) fired = day + 1;
    }
    expect(fired).toBe(TREND_GRACE + 2);
    expect(m.daysSinceShift).toBe(0); // the shift resets the clock
  });

  it("a shift moves tastes AND clears every glut — the world moves on", () => {
    const m = newMarket();
    recordSale(m, "Grinders", 80, [50, 20, 0, -10]);
    expect(floodPressure(m, "Grinders")).toBeGreaterThan(0);
    const before = [...m.preferred["Grinders"]];
    shiftTrend(m, () => 0.9); // deterministic drift
    expect(floodPressure(m, "Grinders")).toBe(0);
    expect(m.preferred["Grinders"]).not.toEqual(before);
  });

  it("legacy tickMarket alone never shifts tastes — harnesses stay deterministic", () => {
    const m = newMarket();
    const before = [...m.preferred["Connoisseurs"]];
    for (let i = 0; i < 100; i++) tickMarket(m);
    expect(m.preferred["Connoisseurs"]).toEqual(before);
  });
});

describe("The Neon hole is closed (sixth segment: Psychonauts, 2026-07-05)", () => {
  const FIZZLE = recipe({ "Neon Spores": 55, "Glass Bloom": 45 }, "Standard", 50, 50, 0);

  it("a Neon-based product finally has a profitable home", () => {
    const r = evalSegment(product(FIZZLE), "Psychonauts", newMarket());
    expect(r.purityOk).toBe(true);
    expect(r.estUnits).toBeGreaterThan(0);
    expect(r.marginPct).toBeGreaterThan(30);
  });

  it("the specialist beats the cheap-volume product in its own house", () => {
    const cheap = product(recipe({ "Spark Base": 100, "Velvet Binder": 66 }, "Standard", 55, 45, 15));
    const m = newMarket();
    expect(evalSegment(product(FIZZLE), "Psychonauts", m).revenue)
      .toBeGreaterThan(evalSegment(cheap, "Psychonauts", m).revenue);
  });

  it("the monopsony pays premium: an ideal psychedelic earns a premium-class deal", () => {
    // Playtest regression ("batch of 45, sell 5"): Psychonauts are the ONLY buyer of
    // the psychedelic axis — if serving them well doesn't pay like premium, the
    // whole Neon direction is a trap. Reference: Halo into Connoisseurs.
    const softTrip = product(recipe({ "Neon Spores": 60, "Velvet Binder": 40 }, "Attended", 40, 85, 0));
    const halo = product(HALO);
    const m = newMarket();
    const trip = evalSegment(softTrip, "Psychonauts", m);
    const ref = evalSegment(halo, "Connoisseurs", m);
    expect(trip.revenue).toBeGreaterThanOrEqual(ref.revenue * 0.8);
    expect(trip.estUnits).toBeGreaterThanOrEqual(10); // a batch CLEARS, not strands
  });

  it("they punish addictive product — the only crowd that does", () => {
    // addict weight is negative: same product, more addictive = worse quality fit here
    const clean = product(FIZZLE);
    const hooked = { ...clean, quality: { ...clean.quality, addict: 90 } };
    const m = newMarket();
    expect(evalSegment(hooked, "Psychonauts", m).qualityFit)
      .toBeLessThan(evalSegment(clean, "Psychonauts", m).qualityFit);
  });
});
