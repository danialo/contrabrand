// F11 instrument — the recipe viability sweep (PLAYTEST-M3.5.md).
// Representative recipe families × every demand source. The question: how many
// DISTINCT families are profitable per demand source? If each channel has exactly
// one viable recipe, the game still feels solved. Run BEFORE tuning anything.
// Run: npx tsx scripts/viability-sweep.ts

import {
  CHANNELS, SEGMENTS, checkSpec, computeProduct, evalSegment, newMarket, orderPayout,
  recordSale, resolveDeal, rollOrder, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
const recipe = (a: Record<string, number>, mode: Recipe["mode"], i = 50, c = 50, k = 0): Recipe => {
  const full: Record<string, number> = {};
  for (const x of ALL) full[x] = a[x] ?? 0;
  return { amounts: full, mode, intensity: i, cleanliness: c, cutRatio: k };
};

// The families — one per strategic identity, not per slider notch.
const FAMILIES: [string, Recipe][] = [
  ["CheapUpper (dominant)", recipe({ "Spark Base": 100, "Velvet Binder": 66 }, "Standard", 55, 45, 15)],
  ["DirtyCut (Gutter)",     recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30)],
  ["CleanUpper (Verve)",    recipe({ "Spark Base": 55, "Velvet Binder": 45 }, "Attended", 45, 80)],
  ["PotentEuph (Chromite)", recipe({ "Spark Base": 50, "Glass Bloom": 50 }, "Standard", 55, 55)],
  ["Boutique (Halo)",       recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85)],
  ["CleanSed (Lull+)",      recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Attended", 40, 80)],
  ["CheapDowner",           recipe({ "Grave Salt": 80, "Chalk Dust": 20 }, "Rushed", 55, 40, 20)],
  ["Gravemilk",             recipe({ "Grave Salt": 65, "Chalk Dust": 35 }, "Rushed", 65, 30, 25)],
  ["SoftTrip",              recipe({ "Neon Spores": 60, "Velvet Binder": 40 }, "Attended", 40, 85)],
  ["Fizzlewhip",            recipe({ "Neon Spores": 55, "Glass Bloom": 45 }, "Standard", 50, 50)],
];

/** Realized retail economics: sell one batch into the segment until glut/exhaustion. */
function retailBatch(r: Recipe, seg: string) {
  const m = newMarket();
  const p = computeProduct(r, false)!;
  const cook = Math.round(p.unitCost * p.batchUnits);
  let stock = p.batchUnits, revenue = 0, deals = 0;
  while (stock > 0 && deals < 15) {
    const e = evalSegment(p, seg, m, 0);
    if (!e.purityOk || e.estUnits <= 0) break;
    const res = resolveDeal(p, { price: e.price, estUnits: e.estUnits, stock },
      { location: "Street Corner", buyer: "New Face", size: "Normal" }, { rng: () => 0.99 });
    stock -= res.moved; revenue += res.revenue; deals++;
    if (res.moved > 0) recordSale(m, seg, res.moved, p.effects);
    else break;
  }
  return { net: revenue - cook, sold: p.batchUnits - stock, units: p.batchUnits, deals, cook };
}

/** Channel economics at ENTRY (trust 0, one real order incl. its variant req). */
function channelDeal(r: Recipe, chName: string) {
  const def = CHANNELS[chName];
  const p = computeProduct(r, false)!;
  const order = rollOrder(def, 0, () => 0.5);
  const spec = checkSpec(p, order.reqs);
  const cooksNeeded = Math.ceil(order.units / p.batchUnits);
  const cost = Math.round(p.unitCost * order.units);
  const pay = Math.round(order.units * order.unitPrice * orderPayout(p, order, def).mult);
  return { pass: spec.pass, net: pay - cost, pay, cost, units: order.units, cooksNeeded,
    failed: spec.lines.filter(l => !l.pass).map(l => l.label).join(", ") };
}

const pad = (s: string | number, n: number) => String(s).padStart(n);
console.log("FAMILY".padEnd(24) + "cook$/u  trace | best retail (net/batch)          | Street Crew | Wellness Dist | Circle");
console.log("-".repeat(118));

const viable: Record<string, string[]> = {};
for (const src of [...Object.keys(SEGMENTS).map(s => `retail:${s}`), ...Object.keys(CHANNELS)]) viable[src] = [];

for (const [name, r] of FAMILIES) {
  const p = computeProduct(r, false)!;
  // best retail home
  let best = { seg: "—", net: -Infinity, sold: 0, units: 0 };
  for (const seg in SEGMENTS) {
    const res = retailBatch(r, seg);
    if (res.net > best.net) best = { seg, net: res.net, sold: res.sold, units: res.units };
    if (res.net > 100) viable[`retail:${seg}`].push(name); // clears cook + real profit
  }
  const chCells = Object.keys(CHANNELS).map(cn => {
    const c = channelDeal(r, cn);
    if (c.pass && c.net > 100) viable[cn].push(name);
    return c.pass ? `${c.net >= 0 ? "+" : ""}$${c.net}` : `FAIL`;
  });
  console.log(
    name.padEnd(24) +
    pad(`$${p.unitCost.toFixed(2)}`, 7) + pad(p.trace.toFixed(0), 7) + " | " +
    `${best.seg.padEnd(16)} ${pad(`$${best.net}`, 6)} (${best.sold}/${best.units}u)`.padEnd(34) + "| " +
    pad(chCells[0], 11) + " | " + pad(chCells[1], 13) + " | " + pad(chCells[2], 6));
}

console.log("\n=== DISTINCT PROFITABLE FAMILIES PER DEMAND SOURCE (net > $100) ===");
for (const src in viable) {
  console.log(`${src.padEnd(28)} ${viable[src].length}  ${viable[src].join(", ") || "— NONE —"}`);
}
