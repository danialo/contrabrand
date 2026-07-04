// M2-lite Market Memory — behavioral invariants.
// The engine to prove: THE SAME CONSISTENCY THAT BUILDS THE BRAND BUILDS THE CASE.

import { describe, expect, it } from "vitest";
import {
  applyDeal, brandFame, brandRep, burnBrand, caseStrength, computeProduct,
  evalSegment, newBrandBook, newHeat, newMarket, recordBrandSale, streetName,
  type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
function recipe(amounts: Record<string, number>, mode: Recipe["mode"] = "Standard"): Recipe {
  const full: Record<string, number> = {};
  for (const i of ALL) full[i] = amounts[i] ?? 0;
  return { amounts: full, mode, intensity: 50, cleanliness: 50, cutRatio: 0 };
}

const sale = (size = "Normal", sig = "sigA") => ({ signature: sig, size, moved: 10 });

describe("brand reputation per product × segment", () => {
  it("rep grows with consistent repeat sales in a segment", () => {
    const book = newBrandBook();
    for (let i = 0; i < 5; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale());
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeGreaterThan(10);
    expect(brandRep(book, "Halo", "Grinders")).toBe(0); // per segment, not global
  });

  it("brand rep pays a loyalty-scaled price premium (traceability finally buys something)", () => {
    const p = computeProduct(recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended"), false)!;
    const m = newMarket();
    const plain = evalSegment(p, "Connoisseurs", m, 0);
    const famous = evalSegment(p, "Connoisseurs", m, 80);
    expect(famous.price).toBeGreaterThan(plain.price * 1.2);   // loyal segment: big premium
    expect(famous.estUnits).toBeGreaterThan(plain.estUnits);   // repeat-buyer pull

    const grinderPlain = evalSegment(p, "Grinders", m, 0);
    const grinderFamous = evalSegment(p, "Grinders", m, 80);
    const connGain = famous.price / plain.price;
    const grinderGain = grinderFamous.price / grinderPlain.price;
    expect(connGain).toBeGreaterThan(grinderGain); // disloyal segments barely care
  });

  it("bulk sales dilute a famous brand", () => {
    const careful = newBrandBook();
    const dumper = newBrandBook();
    for (let i = 0; i < 20; i++) {
      recordBrandSale(careful, "Halo", "Connoisseurs", sale("Normal"));
      recordBrandSale(dumper, "Halo", "Connoisseurs", sale("Bulk"));
    }
    expect(brandRep(dumper, "Halo", "Connoisseurs"))
      .toBeLessThan(brandRep(careful, "Halo", "Connoisseurs") / 2);
  });

  it("selling a different product under the brand name damages rep (self-counterfeiting)", () => {
    const book = newBrandBook();
    for (let i = 0; i < 6; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale("Normal", "real-halo"));
    const before = brandRep(book, "Halo", "Connoisseurs");
    const events = recordBrandSale(book, "Halo", "Connoisseurs", sale("Normal", "cheap-knockoff"));
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeLessThan(before);
    expect(events.join(" ")).toContain("isn't the same stuff");
  });
});

describe("street-name mutation & fame", () => {
  it("a market coins its own name for the product after repeat sales", () => {
    const book = newBrandBook();
    expect(streetName(book, "Glassrush", "Grinders")).toBeNull();
    for (let i = 0; i < 3; i++) recordBrandSale(book, "Glassrush", "Grinders", sale());
    const slang = streetName(book, "Glassrush", "Grinders");
    expect(slang).toBeTruthy();
    expect(slang).not.toBe("Glassrush"); // the world corrupted it
  });

  it("fame grows with total sales and feeds conspicuousness", () => {
    const book = newBrandBook();
    expect(brandFame(book, "Halo")).toBe(0);
    for (let i = 0; i < 6; i++) recordBrandSale(book, "Halo", "Grinders", sale());
    expect(brandFame(book, "Halo")).toBeGreaterThan(5);
  });
});

describe("burn the brand (the §4.7.6 valve)", () => {
  it("burning zeroes rep, fame, and street names — the premium is gone", () => {
    const book = newBrandBook();
    for (let i = 0; i < 8; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale());
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeGreaterThan(0);
    expect(burnBrand(book, "Halo")).toBe(true);
    expect(brandRep(book, "Halo", "Connoisseurs")).toBe(0);
    expect(brandFame(book, "Halo")).toBe(0);
    expect(streetName(book, "Halo", "Connoisseurs")).toBeNull();
  });

  it("reusing a burned name starts from zero — the old equity is not recoverable", () => {
    const book = newBrandBook();
    for (let i = 0; i < 8; i++) recordBrandSale(book, "Halo", "Connoisseurs", sale());
    burnBrand(book, "Halo");
    recordBrandSale(book, "Halo", "Connoisseurs", sale());
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeLessThanOrEqual(4);
  });
});

describe("THE CENTRAL ENGINE: consistency builds the brand AND the case", () => {
  it("a consistent famous product grows rep and linked evidence from the same choices", () => {
    const book = newBrandBook();
    const heat = newHeat();
    // a career: same recipe, same brand, same market — occasionally a batch gets seized
    for (let week = 0; week < 8; week++) {
      recordBrandSale(book, "The Blue", "Connoisseurs", sale("Normal", "blue-sig"));
      applyDeal(heat, "Connoisseurs", { street: 0, evidence: 0, identity: 0 },
        { completed: true, signature: "blue-sig", fame: brandFame(book, "The Blue") });
      if (week % 2 === 1) { // every other week, a handoff goes wrong
        applyDeal(heat, "Connoisseurs", { street: 1, evidence: 2, identity: 0 },
          { completed: false, signature: "blue-sig" });
      }
    }
    const rep = brandRep(book, "The Blue", "Connoisseurs");
    expect(rep).toBeGreaterThan(15);            // the brand is real
    expect(heat.evidence).toBeGreaterThan(30);  // and so is the file — linked seizures compounded
    expect(caseStrength(heat)).toBeGreaterThanOrEqual(0);

    // the SAME choices done inconsistently: new signature every time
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
