// M2.5a pacing & exploit patch — invariants killing playtest findings S1/S2/S3.
// The money printer must stay dead.

import { describe, expect, it } from "vitest";
import {
  DEALS_PER_DAY, applyDeal, brandRep, computeProduct, dayTick, dealTick,
  evalSegment, newBrandBook, newClock, newHeat, newMarket, recordBrandSale,
  recordSale, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
function recipe(amounts: Record<string, number>): Recipe {
  const full: Record<string, number> = {};
  for (const i of ALL) full[i] = amounts[i] ?? 0;
  return { amounts: full, mode: "Standard", intensity: 50, cleanliness: 50, cutRatio: 0 };
}
const HALO = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 });

describe("S1: deals cost time", () => {
  it("every DEALS_PER_DAY deals rolls the day and ticks the world", () => {
    const clock = newClock(), heat = newHeat(), market = newMarket();
    heat.street["Grinders"] = 40;
    const rolls: boolean[] = [];
    for (let i = 0; i < DEALS_PER_DAY; i++) rolls.push(dealTick(clock, heat, market));
    expect(rolls.filter(Boolean).length).toBe(1);
    expect(clock.day).toBe(2);
    expect(heat.street["Grinders"]).toBeLessThan(40); // the tick decayed the street
  });

  it("a 30-deal spam session cannot avoid time: ~10 days pass", () => {
    const clock = newClock(), heat = newHeat(), market = newMarket();
    for (let i = 0; i < 30; i++) dealTick(clock, heat, market);
    expect(clock.day).toBeGreaterThanOrEqual(1 + 30 / DEALS_PER_DAY);
  });

  it("cooking and laying low consume a full day", () => {
    const clock = newClock(), heat = newHeat(), market = newMarket();
    dayTick(clock, heat, market);
    expect(clock.day).toBe(2);
    expect(clock.dealsToday).toBe(0);
  });
});

describe("S2: rep is volume-fair", () => {
  const sell = (book: ReturnType<typeof newBrandBook>, moved: number, n: number) => {
    for (let i = 0; i < n; i++) {
      recordBrandSale(book, "Halo", "Connoisseurs", { recipe: HALO, size: "Normal", moved });
    }
  };

  it("splitting 60u into micro-sales earns no more rep than honest sales", () => {
    const micro = newBrandBook();
    const honest = newBrandBook();
    sell(micro, 3, 20);  // 20 × 3u
    sell(honest, 20, 3); // 3 × 20u
    expect(brandRep(micro, "Halo", "Connoisseurs"))
      .toBeLessThanOrEqual(brandRep(honest, "Halo", "Connoisseurs") + 0.001);
  });

  it("the old exploit is dead: 35 micro-sales no longer max the brand", () => {
    const book = newBrandBook();
    sell(book, 3, 35);
    expect(brandRep(book, "Halo", "Connoisseurs")).toBeLessThan(50); // was 100
  });
});

describe("S3: flooded markets refuse", () => {
  it("below the glut threshold the segment stops buying entirely", () => {
    const m = newMarket();
    const p = computeProduct(HALO, false)!;
    // hammer the profile until novelty is at the floor
    for (let i = 0; i < 5; i++) recordSale(m, "Connoisseurs", 40, p.effects);
    const r = evalSegment(p, "Connoisseurs", m, 0);
    expect(r.estUnits).toBe(0);
    expect(r.warnings.join(" ")).toContain("GLUTTED");
  });

  it("refusal is temporary: the market digests and buys again", () => {
    const clock = newClock(), heat = newHeat(), m = newMarket();
    const p = computeProduct(HALO, false)!;
    for (let i = 0; i < 5; i++) recordSale(m, "Connoisseurs", 40, p.effects);
    expect(evalSegment(p, "Connoisseurs", m, 0).estUnits).toBe(0);
    // that was ~10 appetites' worth of glut — digestion takes most of a week
    for (let i = 0; i < 6; i++) dayTick(clock, heat, m);
    expect(evalSegment(p, "Connoisseurs", m, 0).estUnits).toBeGreaterThan(0);
  });
});
