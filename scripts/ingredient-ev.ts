// F12 instrument — the ingredient expected-value sweep (PLAYTEST-M3.5.md).
// For each ingredient family: its best plausible lane — profit/day (retail lane,
// simulated 12-day careers with glut/recovery; channel lane, amortized over offer
// cadence), margin, volume, heat burden. The band target: majors within ~70–130%
// of each other in their best-matched lane. Run BEFORE and AFTER any tuning.
// Run: npx tsx scripts/ingredient-ev.ts

import {
  CHANNELS, SEGMENTS, checkSpec, computeProduct, dayTick, dealTick, evalSegment,
  newClock, newHeat, newMarket, orderPayout, recordSale, resolveDeal, rollOrder,
  type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
const recipe = (a: Record<string, number>, mode: Recipe["mode"], i = 50, c = 50, k = 0): Recipe => {
  const full: Record<string, number> = {};
  for (const x of ALL) full[x] = a[x] ?? 0;
  return { amounts: full, mode, intensity: i, cleanliness: c, cutRatio: k };
};

// Best plausible recipes per family — the ingredient is the recipe's IDENTITY.
const FAMILY_RECIPES: Record<string, [string, Recipe][]> = {
  "Spark Base": [
    ["CheapUpper", recipe({ "Spark Base": 100, "Velvet Binder": 66 }, "Standard", 55, 45, 15)],
    ["DirtyCut", recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30)],
    ["Verve", recipe({ "Spark Base": 55, "Velvet Binder": 45 }, "Attended", 45, 80)],
  ],
  "Grave Salt": [
    ["Lull+", recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Attended", 40, 80)],
    ["CleanSleep", recipe({ "Grave Salt": 60, "Velvet Binder": 40 }, "Attended", 25, 95)],
    ["CheapDowner", recipe({ "Grave Salt": 80, "Chalk Dust": 20 }, "Rushed", 55, 40, 20)],
  ],
  "Velvet Binder": [
    ["Silkline", recipe({ "Velvet Binder": 60, "Glass Bloom": 40 }, "Attended", 40, 85)],
    ["VelvetLull", recipe({ "Velvet Binder": 55, "Grave Salt": 45 }, "Attended", 35, 90)],
  ],
  "Glass Bloom": [
    ["Halo", recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85)],
    ["GlassBoutique", recipe({ "Glass Bloom": 60, "Velvet Binder": 40 }, "Attended", 40, 90)],
    ["Chromite", recipe({ "Spark Base": 50, "Glass Bloom": 50 }, "Standard", 55, 55)],
  ],
  "Neon Spores": [
    ["SoftTrip", recipe({ "Neon Spores": 60, "Velvet Binder": 40 }, "Attended", 40, 85)],
    ["Fizzlewhip", recipe({ "Neon Spores": 55, "Glass Bloom": 45 }, "Standard", 50, 50)],
    ["DeepTrip", recipe({ "Neon Spores": 80, "Velvet Binder": 20 }, "Attended", 45, 85)],
  ],
  "Chalk Dust": [
    ["DirtyCut", recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30)],
    ["Gravemilk", recipe({ "Grave Salt": 65, "Chalk Dust": 35 }, "Rushed", 65, 30, 25)],
  ],
};

/** Retail lane: a 12-day career selling into ONE segment — cook when low, 3 deals/day,
 *  glut and recovery included. The honest $/day of living off that segment. */
function retailLane(r: Recipe, seg: string): number {
  const m = newMarket(), h = newHeat(), c = newClock();
  const p = computeProduct(r, false)!;
  let stock = 0, gross = 0, cookCost = 0;
  for (let day = 0; day < 12; day++) {
    if (stock < 15) {
      dayTick(c, h, m);
      cookCost += Math.round(p.unitCost * p.batchUnits);
      stock += p.batchUnits;
      continue;
    }
    for (let d = 0; d < 3; d++) {
      const e = evalSegment(p, seg, m, 0);
      if (e.purityOk && e.estUnits > 0 && stock > 0) {
        const res = resolveDeal(p, { price: e.price, estUnits: e.estUnits, stock },
          { location: "Street Corner", buyer: "New Face", size: "Normal" }, { rng: () => 0.99 });
        stock -= res.moved; gross += res.revenue;
        if (res.moved > 0) recordSale(m, seg, res.moved, p.effects);
      }
      dealTick(c, h, m);
    }
  }
  return (gross - cookCost) / 12;
}

/** Channel lane: EXPECTED net/day working this channel — averaged over every order
 *  variant the channel rolls (a variant you can't fill is a dead cycle, $0). */
function channelLane(r: Recipe, chName: string, trust: number): number | null {
  const def = CHANNELS[chName];
  const p = computeProduct(r, false)!;
  let total = 0, any = false;
  for (let v = 0; v < def.variantReqs.length; v++) {
    const seq = [0.5, 0.5, (v + 0.01) / def.variantReqs.length];
    let i = 0;
    const order = rollOrder(def, trust, () => seq[i++] ?? 0.5);
    if (!checkSpec(p, order.reqs).pass) continue; // dead cycle for this variant
    any = true;
    const pay = order.units * order.unitPrice * orderPayout(p, order, def).mult;
    const net = pay - p.unitCost * order.units;
    const cooksNeeded = Math.ceil(order.units / p.batchUnits);
    const cycle = Math.max(def.offerEveryDays, cooksNeeded + 1);
    total += net / cycle;
  }
  return any ? total / def.variantReqs.length : null;
}

interface Lane { family: string; recipe: string; kind: string; perDay: number; trace: number }
const bestLanes: Lane[] = [];

console.log("FAMILY          recipe        | best RETAIL lane          | best CHANNEL lane (trust 50)   | BEST $/day  trace");
console.log("-".repeat(112));
for (const family in FAMILY_RECIPES) {
  let famBest: Lane = { family, recipe: "—", kind: "—", perDay: -Infinity, trace: 0 };
  const rows: string[] = [];
  for (const [name, r] of FAMILY_RECIPES[family]) {
    const p = computeProduct(r, false)!;
    let bestRetail = { seg: "—", v: -Infinity };
    for (const seg in SEGMENTS) {
      const v = retailLane(r, seg);
      if (v > bestRetail.v) bestRetail = { seg, v };
    }
    let bestCh = { ch: "—", v: -Infinity };
    for (const ch in CHANNELS) {
      const v = channelLane(r, ch, 50);
      if (v !== null && v > bestCh.v) bestCh = { ch, v };
    }
    const best = Math.max(bestRetail.v, bestCh.v);
    const kind = bestRetail.v >= bestCh.v ? `retail:${bestRetail.seg}` : `channel:${bestCh.ch}`;
    if (best > famBest.perDay) famBest = { family, recipe: name, kind, perDay: best, trace: p.trace };
    rows.push(
      `  ${name.padEnd(13)} | ${bestRetail.seg.padEnd(15)} ${String("$" + bestRetail.v.toFixed(0)).padStart(6)}/d | ` +
      `${bestCh.ch.padEnd(20)} ${(bestCh.v === -Infinity ? "  n/a" : ("$" + bestCh.v.toFixed(0)).padStart(5)) }/d | ` +
      `${("$" + best.toFixed(0)).padStart(6)}/d   ${p.trace.toFixed(0)}`);
  }
  console.log(family);
  rows.forEach(l => console.log(l));
  bestLanes.push(famBest);
}

console.log("\n=== BEST LANE PER FAMILY (the F12 band: target 70–130% of each other) ===");
const max = Math.max(...bestLanes.map(l => l.perDay));
for (const l of bestLanes.sort((a, b) => b.perDay - a.perDay)) {
  console.log(`${l.family.padEnd(15)} $${l.perDay.toFixed(0).padStart(4)}/day  (${Math.round((l.perDay / max) * 100)}% of top) — ${l.recipe} via ${l.kind} · trace ${l.trace.toFixed(0)}`);
}
