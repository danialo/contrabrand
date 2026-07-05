// Destructive playtest harness — the 8-step Halo arc (DESIGN.md §7 M2.5).
// Mirrors src/ui/app.js's sell/cook paths exactly, logs what the sim knows at each
// beat so the friction report can compare it against what the UI actually displays.
// Run: npx tsx scripts/halo-arc.ts

import {
  applyDeal, applyRaid, brandAnchor, brandFame, brandRep, burnBrand, caseStrength,
  caseTier, computeProduct, dayTick, dealTick, driftDistance, evalSegment, heatExposure,
  layLow, lineageName, newBrandBook, newClock, newHeat, newMarket, noveltyFor, raidCheck,
  recordBrandSale, recordSale, repMultiplier, resolveDeal, signatureKey,
  TIER_NAMES, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
const recipe = (a: Record<string, number>, mode: Recipe["mode"], i = 50, c = 50, k = 0): Recipe => {
  const full: Record<string, number> = {};
  for (const x of ALL) full[x] = a[x] ?? 0;
  return { amounts: full, mode, intensity: i, cleanliness: c, cutRatio: k };
};

// ---- world state (mirrors app.js `state`)
const market = newMarket();
const heat = newHeat();
const book = newBrandBook();
const clock = newClock();
let cash = 1500, stock = 0;
let currentRecipe = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85);
let brand = "Halo";
let product = computeProduct(currentRecipe, false)!; // deterministic batches for audit

const seq = (rolls: number[]) => { let i = 0; return () => rolls[i++] ?? 0.99; };
const CLEAN = () => 0.99;
const log = (s: string) => console.log(s);

function cook(forceRaidRoll?: number) {
  dayTick(clock, heat, market);
  if (raidCheck(heat, forceRaidRoll !== undefined ? () => forceRaidRoll : () => 0.99)) {
    const fine = Math.max(200, Math.round(cash * 0.25));
    cash -= fine; stock = 0;
    const before = { e: heat.evidence, i: heat.identity, t: caseTier(heat) };
    applyRaid(heat);
    log(`  🚨 RAID day ${clock.day}: fine $${fine} · evidence ${before.e.toFixed(0)}→${heat.evidence} · identity ${before.i.toFixed(0)}→${heat.identity} · tier ${before.t}→${caseTier(heat)}`);
    return false;
  }
  product = computeProduct(currentRecipe, false)!;
  const cost = Math.round(product.unitCost * product.batchUnits);
  cash -= cost; stock = product.batchUnits;
  return true;
}

function sell(seg: string, loc: string, buyer: string, size: string, rng: () => number) {
  const anchor = brandAnchor(book, brand);
  const drift = anchor ? driftDistance(currentRecipe, anchor) : 0;
  const mult = anchor ? repMultiplier(drift) : 1;
  const rep = brandRep(book, brand, seg) * mult;
  const r = evalSegment(product, seg, market, rep);
  if (!r.purityOk || r.estUnits <= 0) { log(`  (no sale to ${seg})`); return null; }
  const res = resolveDeal(product, { price: r.price, estUnits: r.estUnits, stock },
    { location: loc, buyer, size },
    { fame: brandFame(book, brand), loyalty: 0.9, heatMod: heatExposure(heat, seg), rng });
  stock -= res.moved + res.unitsLost;
  cash += res.revenue;
  if (res.moved > 0) {
    recordSale(market, seg, res.moved, product.effects);
    recordBrandSale(book, brand, seg, { recipe: currentRecipe, size, moved: res.moved });
  }
  const inFam = anchor !== null && drift < 0.3;
  applyDeal(heat, seg, res.heatDelta, {
    completed: res.moved > 0,
    signature: inFam ? signatureKey(anchor!) : signatureKey(currentRecipe),
    fame: brandFame(book, brand), trace: product.trace,
    linkScale: inFam ? Math.max(0.4, 1 - drift * 2) : 1,
  });
  dealTick(clock, heat, market); // deals cost time now (M2.5a)
  return { r, res, rep, drift };
}

const status = () =>
  `cash $${cash} · stock ${stock} · ev ${heat.evidence.toFixed(0)} id ${heat.identity.toFixed(1)} case ${caseStrength(heat).toFixed(0)} tier ${caseTier(heat)} (${TIER_NAMES[caseTier(heat)]}) · fame ${brandFame(book, brand)}`;

// ================= THE ARC =================
log("== STEP 1: Invent Halo ==");
cook();
log(`  cooked ${product.batchUnits}u @ $${product.unitCost}/u · trace ${product.trace.toFixed(0)} · sig ${signatureKey(currentRecipe)}`);
log(`  ${status()}`);

log("\n== STEP 2: Build the premium brand (3 batches → Connoisseurs, Loft/Regular/Normal) ==");
for (let b = 0; b < 3; b++) {
  while (stock > 5) {
    const s = sell("Connoisseurs", "Private Loft", "Regular", "Normal", CLEAN);
    if (!s) break;
    log(`  sold ${s.res.moved}u @$${(s.res.revenue / s.res.moved).toFixed(2)} (${s.res.outcome}) · rep ${s.rep.toFixed(0)} · novelty ${(s.r.novelty * 100).toFixed(0)}% · price $${s.r.price}`);
  }
  cook();
}
log(`  ${status()}`);

log("\n== STEP 3: Flood the premium market ==");
let before = evalSegment(product, "Connoisseurs", market, brandRep(book, brand, "Connoisseurs"));
while (stock > 5) {
  const s = sell("Connoisseurs", "Private Loft", "Regular", "Bulk", CLEAN);
  if (!s) break;
  log(`  BULK ${s.res.moved}u → price now $${s.r.price} · novelty ${(s.r.novelty * 100).toFixed(0)}%`);
}
let after = evalSegment(product, "Connoisseurs", market, brandRep(book, brand, "Connoisseurs"));
log(`  price ${before.price} → ${after.price} · novelty ${(before.novelty * 100).toFixed(0)}% → ${(after.novelty * 100).toFixed(0)}%`);

log("\n== STEP 4: Drift into Gutter Halo (chalk + cut) → street segments ==");
const gutterRecipe = recipe({ "Velvet Binder": 30, "Glass Bloom": 50, "Chalk Dust": 20 }, "Attended", 40, 60, 15);
const d = driftDistance(gutterRecipe, brandAnchor(book, brand)!);
log(`  drift ${d.toFixed(2)} → "${lineageName(brand, gutterRecipe, brandAnchor(book, brand)!)}" · repMult ${repMultiplier(d)}`);
currentRecipe = gutterRecipe;
cook();
const g1 = sell("Grinders", "Street Corner", "New Face", "Normal", CLEAN);
if (g1) log(`  Grinders: effective rep ${g1.rep.toFixed(0)} (raw ${brandRep(book, brand, "Grinders")}) · sold ${g1.res.moved}u @$${g1.r.price}`);
log(`  Connoisseur novelty for the VARIANT: ${(noveltyFor(market, "Connoisseurs", product.effects) * 100).toFixed(0)}% (flooded by its own parent?)`);

log("\n== STEP 5: The family file grows (forced seizures on hot deals) ==");
for (let i = 0; i < 3; i++) {
  const evBefore = heat.evidence;
  const s = sell("The Desperate", "Street Corner", "Desperate Stranger", "Bulk", seq([0.99, 0.0, 0.99, 0.0]));
  if (s) log(`  ${s.res.outcome}: lost ${s.res.unitsLost}u · evidence ${evBefore.toFixed(0)}→${heat.evidence.toFixed(0)} · linked file: ${JSON.stringify(heat.seizuresBySignature)}`);
  if (stock < 10) cook();
}
log(`  ${status()}`);

log("\n== STEP 6: Burn or ride? (what the player can see for this decision) ==");
log(`  visible: rep C=${brandRep(book, brand, "Connoisseurs")} G=${brandRep(book, brand, "Grinders")} D=${brandRep(book, brand, "The Desperate")} · tier ${caseTier(heat)}`);
log(`  now in the case-file panel (M2.5b): fame ${brandFame(book, brand)} · linked seizures ${Object.values(heat.seizuresBySignature).reduce((a, b) => a + b, 0)} · target signature marked "← your brand family"`);
log("  → riding it.");

log("\n== STEP 7: Overreach → identified → tier climbs → raid ==");
for (let i = 0; i < 4; i++) {
  const s = sell("Connoisseurs", "Private Loft", "Desperate Stranger", "Bulk", seq([0.99, 0.99, 0.0]));
  if (s) log(`  ${s.res.outcome} · +$${s.res.revenue} · identity ${heat.identity.toFixed(0)} · case ${caseStrength(heat).toFixed(0)} tier ${caseTier(heat)}`);
  if (stock < 15) cook();
}
// force more seizures to push evidence toward warrant
for (let i = 0; i < 3; i++) {
  sell("The Desperate", "Street Corner", "Desperate Stranger", "Bulk", seq([0.99, 0.0, 0.99, 0.0]));
  if (stock < 10) cook();
}
// S5: a player HUNTING the hammer keeps pushing — the arc must not stop one deal
// short of the warrant. Cap prevents an infinite loop if the tuning regresses.
let pushes = 0;
while (caseTier(heat) < 4 && pushes++ < 12) {
  const s = sell("Connoisseurs", "Private Loft", "Desperate Stranger", "Bulk", seq([0.99, 0.99, 0.0]));
  if (s) log(`  still pushing: ${s.res.outcome} · identity ${heat.identity.toFixed(0)} · case ${caseStrength(heat).toFixed(0)} tier ${caseTier(heat)}`);
  if (stock < 15) cook();
}
log(`  ${status()}`);
while (caseTier(heat) === 4) { if (!cook(0.3)) break; } // cook until the knock
log(`  ${status()}`);

log("\n== STEP 8: Rebuild — burn Halo, new family ==");
burnBrand(book, "Halo");
brand = "Dreamfuzz";
currentRecipe = recipe({ "Neon Spores": 60, "Velvet Binder": 40 }, "Standard", 45, 70);
cook();
const nb = sell("Wellness Crowd", "Suburban? no — Club Bathroom".includes("x") ? "Club Bathroom" : "Club Bathroom", "New Face", "Small", CLEAN);
if (nb) log(`  new line: ${nb.res.moved}u @$${nb.r.price} · rep 0 · novelty ${(nb.r.novelty * 100).toFixed(0)}% · evidence still ${heat.evidence}`);
log(`  ${status()}`);
log(`\nDays elapsed: ${clock.day} (now shown in the action bar).`);
