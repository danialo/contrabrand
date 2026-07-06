// M2 Market Memory — behavioral invariants (brand + drift & lineage §2.5).
// The engine to prove: THE SAME CONSISTENCY THAT BUILDS THE BRAND BUILDS THE CASE.

import { describe, expect, it } from "vitest";
import {
  DRIFT_FAMILY, DRIFT_SAME, applyDeal, brandFame, brandRep, burnBrand,
  caseStrength, computeProduct, driftDistance, evalSegment, lineageName,
  newBrandBook, newHeat, newMarket, recordBrandSale, repMultiplier, streetName,
  type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
function recipe(amounts: Record<string, number>, mode: Recipe["mode"] = "Attended",
  cutRatio = 0): Recipe {
  const full: Record<string, number> = {};
  for (const i of ALL) full[i] = amounts[i] ?? 0;
  return { amounts: full, mode, intensity: 50, cleanliness: 50, cutRatio };
}

// the family, by distance from the anchor:
const HALO = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 });
const HALO_TWEAK = recipe({ "Velvet Binder": 45, "Glass Bloom": 55 });                     // ~0.05 → same
const HALO_CUT = recipe({ "Velvet Binder": 30, "Glass Bloom": 50, "Chalk Dust": 20 });     // ~0.20 → variant
const KNOCKOFF = recipe({ "Spark Base": 80, "Chalk Dust": 20 }, "Rushed");                 // ~1 → different

const sale = (r: Recipe, size = "Normal") => ({ recipe: r, size, moved: 10 });

describe("drift distance & tolerance bands (§2.5)", () => {
  it("bands: tiny tweak = same product, moderate = family variant, big = different drug", () => {
    expect(driftDistance(HALO, HALO)).toBe(0);
    expect(driftDistance(HALO_TWEAK, HALO)).toBeLessThan(DRIFT_SAME);
    const dCut = driftDistance(HALO_CUT, HALO);
    expect(dCut).toBeGreaterThanOrEqual(DRIFT_SAME);
    expect(dCut).toBeLessThan(DRIFT_FAMILY);
    expect(driftDistance(KNOCKOFF, HALO)).toBeGreaterThanOrEqual(DRIFT_FAMILY);
  });

  it("changing process mode is itself a drift", () => {
    const rushed = { ...HALO, mode: "Rushed" as const };
    expect(driftDistance(rushed, HALO)).toBeGreaterThanOrEqual(DRIFT_SAME);
  });

  it("repMultiplier: full / partial / none", () => {
    expect(repMultiplier(0.05)).toBe(1);
    expect(repMultiplier(0.2)).toBe(0.6);
    expect(repMultiplier(0.5)).toBe(0);
  });

  it("lineage names follow HOW you drifted", () => {
    expect(lineageName("Halo", HALO_CUT, HALO)).toBe("Gutter Halo");                 // more filler
    const softer = recipe({ "Velvet Binder": 70, "Glass Bloom": 30 });
    expect(lineageName("Halo", softer, HALO)).toBe("Soft Halo");                     // more binder
    const rushed = { ...HALO, mode: "Rushed" as const };
    expect(lineageName("Halo", rushed, HALO)).toBe("Cracked Halo");                  // sloppier process
    const stronger = recipe({ "Velvet Binder": 30, "Glass Bloom": 70 });
    expect(lineageName("Halo", stronger, HALO)).toBe("Halo Rush");                   // more potency base
  });
});

describe("brand reputation per product × segment", () => {
  it("rep grows with consistent repeat sales in a segment", () => {
    const book = newBrandBook();
    for (let i = 0; i < 5; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale(HALO));
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeGreaterThan(10);
    expect(brandRep(book, "Halo", "Grinders")).toBe(0); // per segment, not global
  });

  it("brand rep pays a loyalty-scaled price premium (traceability finally buys something)", () => {
    const p = computeProduct(HALO, false)!;
    const m = newMarket();
    const plain = evalSegment(p, "Connoisseurs", m, 0);
    const famous = evalSegment(p, "Connoisseurs", m, 80);
    expect(famous.price).toBeGreaterThan(plain.price * 1.2);
    expect(famous.estUnits).toBeGreaterThan(plain.estUnits);

    const grinderPlain = evalSegment(p, "Grinders", m, 0);
    const grinderFamous = evalSegment(p, "Grinders", m, 80);
    expect(famous.price / plain.price).toBeGreaterThan(grinderFamous.price / grinderPlain.price);
  });

  it("variant sales build equity at half rate and coin a lineage name — no damage", () => {
    const loyal = newBrandBook();
    const drifter = newBrandBook();
    for (let i = 0; i < 6; i++) {
      recordBrandSale(loyal, "Halo", "Connoisseurs", sale(HALO));
      recordBrandSale(drifter, "Halo", "Connoisseurs", sale(i === 0 ? HALO : HALO_CUT));
    }
    expect(brandRep(drifter, "Halo", "Connoisseurs"))
      .toBeLessThan(brandRep(loyal, "Halo", "Connoisseurs"));
    expect(brandRep(drifter, "Halo", "Connoisseurs")).toBeGreaterThan(5); // grew, didn't bleed
    const events = recordBrandSale(newBrandBookWithHalo(), "Halo", "Connoisseurs", sale(HALO_CUT));
    expect(events.join(" ")).toContain("Gutter Halo");

    function newBrandBookWithHalo() {
      const b = newBrandBook();
      recordBrandSale(b, "Halo", "Connoisseurs", sale(HALO));
      return b;
    }
  });

  it("selling a genuinely different product under the brand damages rep (self-counterfeiting)", () => {
    const book = newBrandBook();
    for (let i = 0; i < 6; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale(HALO));
    const before = brandRep(book, "Halo", "Connoisseurs");
    const events = recordBrandSale(book, "Halo", "Connoisseurs", sale(KNOCKOFF));
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeLessThan(before);
    expect(events.join(" ")).toContain("isn't the same stuff");
  });

  it("bulk sales dilute a famous brand", () => {
    const careful = newBrandBook();
    const dumper = newBrandBook();
    for (let i = 0; i < 20; i++) {
      recordBrandSale(careful, "Halo", "Connoisseurs", sale(HALO, "Normal"));
      recordBrandSale(dumper, "Halo", "Connoisseurs", sale(HALO, "Bulk"));
    }
    expect(brandRep(dumper, "Halo", "Connoisseurs"))
      .toBeLessThan(brandRep(careful, "Halo", "Connoisseurs") / 2);
  });
});

describe("street-name mutation & fame", () => {
  it("a market coins its own name for the product after repeat sales", () => {
    const book = newBrandBook();
    expect(streetName(book, "Glassrush", "Grinders")).toBeNull();
    for (let i = 0; i < 3; i++) recordBrandSale(book, "Glassrush", "Grinders", sale(HALO));
    const slang = streetName(book, "Glassrush", "Grinders");
    expect(slang).toBeTruthy();
    expect(slang).not.toBe("Glassrush");
  });

  it("fame grows with total sales and feeds conspicuousness", () => {
    const book = newBrandBook();
    expect(brandFame(book, "Halo")).toBe(0);
    for (let i = 0; i < 6; i++) recordBrandSale(book, "Halo", "Grinders", sale(HALO));
    expect(brandFame(book, "Halo")).toBeGreaterThan(5);
  });
});

describe("burn the brand (the §4.7.6 valve)", () => {
  it("burning zeroes rep, fame, and street names — the premium is gone", () => {
    const book = newBrandBook();
    for (let i = 0; i < 8; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale(HALO));
    expect(burnBrand(book, "Halo")).toBe(true);
    expect(brandRep(book, "Halo", "Connoisseurs")).toBe(0);
    expect(brandFame(book, "Halo")).toBe(0);
    expect(streetName(book, "Halo", "Connoisseurs")).toBeNull();
  });

  it("reusing a burned name starts from zero — the old equity is not recoverable", () => {
    const book = newBrandBook();
    for (let i = 0; i < 8; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale(HALO));
    burnBrand(book, "Halo");
    recordBrandSale(book, "Halo", "Connoisseurs", sale(HALO));
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeLessThanOrEqual(4);
  });
});

describe("drift vs the case file (§2.5 meets §4.7)", () => {
  it("family variants link to the file at reduced strength — finesse, not immunity", () => {
    const exact = newHeat();
    const variant = newHeat();
    const SEIZED = { street: 1, evidence: 2, identity: 0 };
    for (let i = 0; i < 4; i++) {
      applyDeal(exact, "Grinders", SEIZED, { completed: false, signature: "halo-family", trace: 60 });
      applyDeal(variant, "Grinders", SEIZED, { completed: false, signature: "halo-family", trace: 60, linkScale: 0.6 });
    }
    expect(variant.evidence).toBeLessThan(exact.evidence);      // weaker chain
    expect(variant.evidence).toBeGreaterThan(2 * 4 * 4 * 0.9);  // but still a chain, not a clean slate
  });
});

describe("THE CENTRAL ENGINE: consistency builds the brand AND the case", () => {
  it("a consistent famous product grows rep and linked evidence from the same choices", () => {
    const book = newBrandBook();
    const heat = newHeat();
    for (let week = 0; week < 8; week++) {
      recordBrandSale(book, "The Blue", "Connoisseurs", sale(HALO));
      applyDeal(heat, "Connoisseurs", { street: 0, evidence: 0, identity: 0 },
        { completed: true, signature: "blue-sig", fame: brandFame(book, "The Blue") });
      if (week % 2 === 1) {
        applyDeal(heat, "Connoisseurs", { street: 1, evidence: 2, identity: 0 },
          { completed: false, signature: "blue-sig" });
      }
    }
    expect(brandRep(book, "The Blue", "Connoisseurs")).toBeGreaterThan(15);
    expect(heat.evidence).toBeGreaterThan(30);
    expect(caseStrength(heat)).toBeGreaterThanOrEqual(0);

    const heat2 = newHeat();
    for (let week = 0; week < 8; week++) {
      if (week % 2 === 1) {
        applyDeal(heat2, "Connoisseurs", { street: 1, evidence: 2, identity: 0 },
          { completed: false, signature: `variant-${week}` });
      }
    }
    expect(heat.evidence).toBeGreaterThan(heat2.evidence); // consistency is what convicts
  });
});

describe("F13: progress credit — the niche rewards the product made FOR it", () => {
  const ALL_ING = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
  const mk = (): Recipe => {
    const amounts: Record<string, number> = {};
    for (const i of ALL_ING) amounts[i] = 0;
    amounts["Neon Spores"] = 60; amounts["Velvet Binder"] = 40;
    return { amounts, mode: "Attended", intensity: 40, cleanliness: 85, cutRatio: 0 };
  };
  it("a dead-on product builds segment rep ~3× faster than an incidental one", () => {
    const onProfile = newBrandBook(), incidental = newBrandBook(), legacy = newBrandBook();
    const r = mk();
    recordBrandSale(onProfile, "Trip", "Psychonauts", { recipe: r, size: "Normal", moved: 20, fit: 1.0 });
    recordBrandSale(incidental, "Trip", "Psychonauts", { recipe: r, size: "Normal", moved: 20, fit: 0.15 });
    recordBrandSale(legacy, "Trip", "Psychonauts", { recipe: r, size: "Normal", moved: 20 });
    const on = brandRep(onProfile, "Trip", "Psychonauts");
    const inc = brandRep(incidental, "Trip", "Psychonauts");
    expect(on).toBeGreaterThan(inc * 2.5);
    expect(brandRep(legacy, "Trip", "Psychonauts")).toBeCloseTo(6, 5); // omitted fit = legacy neutral
  });
});

describe("F14: the prestige floor — premium crowds pay in reputation, not kilos", () => {
  const ALL_ING2 = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
  const tinyHalo = (): Recipe => {
    const amounts: Record<string, number> = {};
    for (const i of ALL_ING2) amounts[i] = 0;
    amounts["Velvet Binder"] = 50; amounts["Glass Bloom"] = 50;
    return { amounts, mode: "Attended", intensity: 40, cleanliness: 85, cutRatio: 0 };
  };
  it("an on-profile 5u sale builds real rep; volume-fairness no longer starves prestige lanes", () => {
    const book = newBrandBook();
    recordBrandSale(book, "Halo", "Connoisseurs", { recipe: tinyHalo(), size: "Normal", moved: 5, fit: 0.9 });
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeGreaterThan(3); // was 1.5 pre-floor
  });
  it("the floor is fit-gated: an off-profile 5u sale still crawls", () => {
    const book = newBrandBook();
    recordBrandSale(book, "Halo", "Connoisseurs", { recipe: tinyHalo(), size: "Normal", moved: 5, fit: 0.3 });
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeLessThan(1.6);
  });
});
