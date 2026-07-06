// F13 instrument — unlock velocity per ingredient family (PLAYTEST-M3.5.md).
// From a fresh $300 start, play each family's charter lane exclusively and measure
// the ACTUAL early curve: cash/day, rep growth, days to the first matching channel
// offer, cash+heat accumulated before unlock, and the first order's value.
// The F13 target is NOT equal day-one revenue. It is: each family has a reason to
// start before Spark is exhausted. Run: npx tsx scripts/unlock-velocity.ts

import {
  CHANNELS, acceptOrder, applyDeal, brandFame, brandRep, caseStrength, checkSpec,
  computeProduct, dayTick, dealTick, evalSegment, newBrandBook, newChannelBook,
  newClock, newHeat, newMarket, orderPayout, recordBrandSale, recordSale, resolveDeal,
  signatureKey, tickChannels, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
const recipe = (a: Record<string, number>, mode: Recipe["mode"], i = 50, c = 50, k = 0): Recipe => {
  const full: Record<string, number> = {};
  for (const x of ALL) full[x] = a[x] ?? 0;
  return { amounts: full, mode, intensity: i, cleanliness: c, cutRatio: k };
};

// Charter starters: the recipe a player committed to this family would actually run.
const LANES: [string, Recipe, string, string][] = [
  ["Spark Base", recipe({ "Spark Base": 60, "Velvet Binder": 40 }, "Standard", 55, 50), "Grinders", "Street Crew"],
  ["Grave Salt", recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Attended", 40, 80), "Wellness Crowd", "Wellness Distributor"],
  ["Velvet Binder", recipe({ "Velvet Binder": 60, "Glass Bloom": 40 }, "Attended", 40, 85), "Connoisseurs", "Connoisseur Circle"],
  ["Glass Bloom", recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85), "Connoisseurs", "Connoisseur Circle"],
  ["Neon Spores", recipe({ "Neon Spores": 60, "Velvet Binder": 40 }, "Attended", 40, 85), "Psychonauts", "Festival Plug"],
];

/** Scale slider totals down so the cook is affordable — what a broke player does. */
function affordable(r: Recipe, cash: number): Recipe | null {
  for (let scale = 1; scale >= 0.2; scale -= 0.1) {
    const rr: Recipe = { ...r, amounts: Object.fromEntries(Object.entries(r.amounts).map(([k, v]) => [k, v * scale])) };
    const p = computeProduct(rr, false);
    if (p && Math.round(p.unitCost * p.batchUnits) <= cash) return rr;
  }
  return null;
}

console.log("FAMILY          | $/day pre-unlock | rep/day | unlock day | cash@unlock | case@unlock | 1st order (net)");
console.log("-".repeat(108));

for (const [family, base, seg, chName] of LANES) {
  const market = newMarket(), heat = newHeat(), clock = newClock();
  const brands = newBrandBook(), channels = newChannelBook();
  const brand = family.split(" ")[0] + "Line";
  let cash = 300, stock = 0, day = 0, unlockDay = -1, cashAtUnlock = 0, firstOrder = "";
  let product: ReturnType<typeof computeProduct> = null;

  for (day = 1; day <= 20 && unlockDay < 0; day++) {
    tickChannels(channels, brands, clock.day, () => 0.5);
    if (channels[chName].offer) {
      unlockDay = day; cashAtUnlock = cash;
      const o = channels[chName].offer!;
      const p = computeProduct(base, false)!;
      const pass = checkSpec(p, o.reqs).pass;
      const net = Math.round(o.units * o.unitPrice * orderPayout(p, o, CHANNELS[chName]).mult - p.unitCost * o.units);
      firstOrder = pass ? `${o.units}u → $${net} net` : `${o.units}u (charter recipe FAILS this variant)`;
      break;
    }
    if (stock < 8) {
      const rr = affordable(base, cash);
      if (!rr) { dayTick(clock, heat, market); continue; } // too broke to cook — dead day
      product = computeProduct(rr, false)!;
      cash -= Math.round(product.unitCost * product.batchUnits);
      stock += product.batchUnits;
      dayTick(clock, heat, market);
      continue;
    }
    for (let d = 0; d < 3; d++) {
      const e = evalSegment(product!, seg, market, brandRep(brands, brand, seg));
      if (e.purityOk && e.estUnits > 0 && stock > 0) {
        const res = resolveDeal(product!, { price: e.price, estUnits: e.estUnits, stock },
          { location: "Street Corner", buyer: "New Face", size: "Normal" },
          { fame: brandFame(brands, brand), rng: () => 0.99 });
        stock -= res.moved; cash += res.revenue;
        if (res.moved > 0) {
          recordSale(market, seg, res.moved, product!.effects);
          recordBrandSale(brands, brand, seg, {
            recipe: base, size: "Normal", moved: res.moved,
            fit: e.effectFit, // progress credit (F13) — no-op until the fix lands
          } as any);
        }
        applyDeal(heat, seg, res.heatDelta, { completed: res.moved > 0, signature: signatureKey(base), fame: brandFame(brands, brand), trace: product!.trace });
      }
      dealTick(clock, heat, market);
    }
  }
  const perDay = ((cash - 300) / Math.max(1, (unlockDay > 0 ? unlockDay : 20))).toFixed(0);
  const repPerDay = (brandRep(brands, brand, seg) / Math.max(1, (unlockDay > 0 ? unlockDay : 20))).toFixed(1);
  console.log(
    family.padEnd(15) + " | " +
    `$${perDay}`.padStart(12) + "     | " +
    repPerDay.padStart(7) + " | " +
    (unlockDay > 0 ? `day ${unlockDay}` : "NEVER (20d)").padStart(10) + " | " +
    `$${cash}`.padStart(11) + " | " +
    caseStrength(heat).toFixed(0).padStart(11) + " | " +
    (firstOrder || "—"));
}
