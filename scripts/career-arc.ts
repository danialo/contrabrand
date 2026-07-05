// M3 career arc — NON-destructive playtest harness (M3-SPEC.md playtest questions).
// A sensible moderate player runs the same boutique product through all three sites.
// The questions this must answer with numbers:
//   1. When do I leave Mom's Basement?      (net/day delta vs move-in cost — break-even)
//   2. When do I leave the Workshop?   (does the Suite pay for a demand-limited brand?)
//   3. Do I ever choose to go back down? (raid downside in days-of-profit; heat drag)
// Success reads like: "I want the Workshop, but I do not want to waste days in it."
// Run: npx tsx scripts/career-arc.ts

import {
  SITES, applyDeal, applyPaperTrail, brandFame, brandRep, caseTier, computeProduct,
  dayTick, dealRisks, dealTick, evalSegment, newBrandBook, newClock, newHeat,
  newFreeLoadout, newMarket, overCapacity, raidLosses, recordBrandSale, recordSale,
  resolveDeal, siteDailyCost, signatureKey, heatExposure,
  type GearLoadout, type Recipe,
} from "../src/sim";

const ALL = ["Spark Base", "Velvet Binder", "Glass Bloom", "Grave Salt", "Neon Spores", "Chalk Dust"];
const recipe = (a: Record<string, number>, mode: Recipe["mode"], i = 50, c = 50, k = 0): Recipe => {
  const full: Record<string, number> = {};
  for (const x of ALL) full[x] = a[x] ?? 0;
  return { amounts: full, mode, intensity: i, cleanliness: c, cutRatio: k };
};

const HALO = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85);
const SEGMENTS_TO_TRY = ["Connoisseurs", "Wellness Crowd"]; // the boutique's markets
const DEAL = { location: "Private Loft", buyer: "Regular", size: "Normal" };
const CLEAN = () => 0.99; // deterministic clean outcomes — the ECONOMY is under test, not luck
const log = (s: string) => console.log(s);

interface PhaseResult {
  days: number; gross: number; rent: number; cookCost: number; net: number;
  moved: number; cooks: number; idleDeals: number; endStock: number;
}

// ---- world state persists across phases (one career, like a real save)
const market = newMarket();
const heat = newHeat();
const book = newBrandBook();
const clock = newClock();
let cash = 1500;
let stock = 0;
let cookedSig: string | null = null;
const brand = "Halo";

function runPhase(siteName: string, gear: GearLoadout, days: number): PhaseResult {
  const site = SITES[siteName];
  const r: PhaseResult = { days, gross: 0, rent: 0, cookCost: 0, net: 0, moved: 0, cooks: 0, idleDeals: 0, endStock: 0 };
  let product = stock > 0 ? computeProduct(HALO, false, { site, gear })! : null;

  const cook = () => {
    const p = computeProduct(HALO, false, { site, gear })!;
    const sig = signatureKey(HALO);
    const carried = cookedSig === sig ? stock : 0;
    if (overCapacity(site, carried, p.batchUnits) > 0) return false; // planning: sell down first
    const cost = Math.round(p.unitCost * p.batchUnits);
    dayTick(clock, heat, market);
    const rent = siteDailyCost(site);
    cash -= cost + rent;
    r.cookCost += cost; r.rent += rent; r.cooks++;
    stock = carried + p.batchUnits;
    cookedSig = sig;
    applyPaperTrail(heat, site.paperTrail);
    product = p;
    return true;
  };

  for (let day = 0; day < days; day++) {
    // policy: keep enough stock to fill a day of deals; otherwise cook
    if (stock < 15) { if (cook()) continue; }
    if (!product) { cook(); continue; }
    let dealsThisDay = 0;
    while (dealsThisDay < 3) {
      // pick the best non-glutted boutique segment for THIS deal
      let best: { seg: string; ev: ReturnType<typeof evalSegment> } | null = null;
      for (const seg of SEGMENTS_TO_TRY) {
        const ev = evalSegment(product, seg, market, brandRep(book, brand, seg));
        if (ev.purityOk && ev.estUnits > 0 && (!best || ev.revenue > best.ev.revenue)) best = { seg, ev };
      }
      if (!best || stock <= 0) {
        // no market or no stock — the rest of the day is dead air (still costs the day)
        r.idleDeals += 3 - dealsThisDay;
        while (dealsThisDay++ < 3) if (dealTick(clock, heat, market)) { const rent = siteDailyCost(site); cash -= rent; r.rent += rent; }
        break;
      }
      const res = resolveDeal(product, { price: best.ev.price, estUnits: best.ev.estUnits, stock },
        DEAL, { fame: brandFame(book, brand), loyalty: 0.9, heatMod: heatExposure(heat, best.seg), rng: CLEAN });
      stock -= res.moved + res.unitsLost;
      cash += res.revenue;
      r.gross += res.revenue; r.moved += res.moved;
      if (res.moved > 0) {
        recordSale(market, best.seg, res.moved, product.effects);
        recordBrandSale(book, brand, best.seg, { recipe: HALO, size: DEAL.size, moved: res.moved });
      }
      applyDeal(heat, best.seg, res.heatDelta, {
        completed: res.moved > 0, signature: signatureKey(HALO),
        fame: brandFame(book, brand), trace: product.trace,
      });
      dealsThisDay++;
      if (dealTick(clock, heat, market)) { const rent = siteDailyCost(site); cash -= rent; r.rent += rent; }
    }
  }
  r.net = r.gross - r.rent - r.cookCost;
  r.endStock = stock;
  return r;
}

function report(label: string, siteName: string, gear: GearLoadout, res: PhaseResult) {
  const site = SITES[siteName];
  const perDay = res.net / res.days;
  const losses = raidLosses(gear, res.endStock,
    computeProduct(HALO, false, { site, gear })!.unitCost, cash);
  const dread = perDay > 0 ? (losses.total / perDay).toFixed(1) : "∞";
  log(`\n== ${label} ==`);
  log(`  ${res.days} days · moved ${res.moved}u in ${res.days * 3 - res.idleDeals} deals (${res.idleDeals} idle) · ${res.cooks} cooks`);
  log(`  gross $${res.gross} − cooks $${res.cookCost} − rent $${res.rent} = net $${res.net}  →  $${perDay.toFixed(0)}/day`);
  log(`  rent share of gross: ${res.gross ? ((res.rent / res.gross) * 100).toFixed(0) : 0}%`);
  log(`  if raided TODAY: −$${losses.total} (stock $${losses.stockValue} + gear $${losses.gearValue} + fine $${losses.fine}) = ${dread} days of profit`);
  log(`  cash $${cash} · tier ${caseTier(heat)} · identity ${heat.identity.toFixed(1)} (paper trail included)`);
  return perDay;
}

log("CONTRABRAND M3 career arc — one boutique brand, three addresses. Clean dice; the economy is under test.");

// ---- Phase A: Mom's Basement, free gear
const aRes = runPhase("Mom's Basement", newFreeLoadout(), 15);
const aPerDay = report("PHASE A: Mom's Basement, scavenged kit", "Mom's Basement", newFreeLoadout(), aRes);

// ---- Phase B: move to the Workshop, mid gear
const MID: GearLoadout = { heat: 1, glass: 1 };
cash -= SITES["Rented Workshop"].buyIn + 220 + 140; // move-in + Lab Burner + Standard Glass
dayTick(clock, heat, market); cash -= SITES["Rented Workshop"].rent; // moving day
log(`\n  → MOVE: Workshop move-in $${SITES["Rented Workshop"].buyIn} + gear $360 + a day lost. Cash $${cash}.`);
const bRes = runPhase("Rented Workshop", MID, 15);
const bPerDay = report("PHASE B: Rented Workshop, Lab Burner + Standard Glass", "Rented Workshop", MID, bRes);
const bDelta = bPerDay - aPerDay;
log(`  vs Squat: ${bDelta >= 0 ? "+" : ""}$${bDelta.toFixed(0)}/day → move+gear ($610) pays back in ${bDelta > 0 ? (610 / bDelta).toFixed(1) + " days" : "NEVER"}`);

// ---- Phase C: move to the Suite, full rig
const FULL: GearLoadout = { heat: 2, glass: 2 };
cash -= SITES["Clean Suite"].buyIn + (850 - 220) + (600 - 140); // buy-in + tier upgrades
dayTick(clock, heat, market); cash -= SITES["Clean Suite"].rent;
log(`\n  → MOVE: Suite move-in $${SITES["Clean Suite"].buyIn} + gear upgrades $1090 + a day lost. Cash $${cash}.`);
const cRes = runPhase("Clean Suite", FULL, 15);
const cPerDay = report("PHASE C: Clean Suite, full rig", "Clean Suite", FULL, cRes);
const cDelta = cPerDay - bPerDay;
log(`  vs Workshop: ${cDelta >= 0 ? "+" : ""}$${cDelta.toFixed(0)}/day → move+upgrades ($2890) pay back in ${cDelta > 0 ? (2890 / cDelta).toFixed(1) + " days" : "NEVER"}`);

// ---- The lay-low week: does waiting hurt yet?
log(`\n== A WEEK OF LAYING LOW AT THE SUITE ==`);
const cashBefore = clock.day && cash;
for (let i = 0; i < 7; i++) { dayTick(clock, heat, market); cash -= SITES["Clean Suite"].rent + 150; }
log(`  7 idle days: −$${cashBefore - cash} (rent $${7 * SITES["Clean Suite"].rent} + living $1050). Cash $${cash}.`);

// ---- Downgrade rationality: the "too hot for the Suite" comparison
log(`\n== TOO HOT? expected drag per deal at tier 3 (injected heat) ==`);
const hotHeat = newHeat();
hotHeat.evidence = 55; hotHeat.identity = 50; hotHeat.street["Connoisseurs"] = 40; // tier 3
const pSuite = computeProduct(HALO, false, { site: SITES["Clean Suite"], gear: FULL })!;
const pSquat = computeProduct(HALO, false, { site: SITES["Mom's Basement"], gear: newFreeLoadout() })!;
for (const [label, p, site] of [
  ["Suite/full rig", pSuite, SITES["Clean Suite"]],
  ["Squat/scavenged", pSquat, SITES["Mom's Basement"]],
] as const) {
  const risks = dealRisks(p, DEAL, 10, 12, heatExposure(hotHeat, "Connoisseurs"));
  log(`  ${label}: trace ${p.trace.toFixed(0)} → exposure ${risks.exposure.toFixed(0)}, ` +
    `p(identify) ${(risks.pIdentify * 100).toFixed(0)}%, p(evidence) ${(risks.pEvidence * 100).toFixed(0)}% ` +
    `· raid downside if it lands: $${raidLosses(site === SITES["Mom's Basement"] ? newFreeLoadout() : FULL, 60, p.unitCost, cash).total}`);
}
log(`\nDays elapsed: ${clock.day}. Final cash $${cash}. Tier ${caseTier(heat)}.`);

// ---- VOLUME APPENDIX: the Suite is shaped for a volume factory, not a boutique.
// Same comparison, different strategy: a cheap street product moved in Bulk to the
// high-appetite segments. Fresh, isolated world per run — this is a lab bench test.
log(`\n== VOLUME APPENDIX: does the Suite pay for a VOLUME operation? ==`);
// Sliders are the quantity control (total drives batch size): a volume player maxes
// them. Total 166 → ~140u raw per cook — the Workshop caps it at 90, the Suite doesn't.
const VOLUME = recipe({ "Spark Base": 100, "Velvet Binder": 66 }, "Standard", 55, 45, 15);
const V_DEAL = { location: "Street Corner", buyer: "New Face", size: "Bulk" };
const V_SEGS = ["Grinders", "The Desperate"];

function volumeRun(siteName: string, gear: GearLoadout, days: number) {
  const site = SITES[siteName];
  const m = newMarket(), h = newHeat(), c = newClock(), b = newBrandBook();
  let vCash = 3000, vStock = 0, gross = 0, rent = 0, cookCost = 0, moved = 0, cooks = 0, idle = 0;
  let product = computeProduct(VOLUME, false, { site, gear })!;
  const vSig = signatureKey(VOLUME);
  let haveSig = false;
  for (let day = 0; day < days; day++) {
    if (vStock < 30) {
      const carried = haveSig ? vStock : 0;
      if (overCapacity(site, carried, product.batchUnits) === 0) {
        const cost = Math.round(product.unitCost * product.batchUnits);
        dayTick(c, h, m);
        vCash -= cost + siteDailyCost(site); cookCost += cost; rent += siteDailyCost(site); cooks++;
        vStock = carried + product.batchUnits; haveSig = true;
        applyPaperTrail(h, site.paperTrail);
        continue;
      }
    }
    let deals = 0;
    while (deals < 3) {
      let best: { seg: string; ev: ReturnType<typeof evalSegment> } | null = null;
      for (const seg of V_SEGS) {
        const ev = evalSegment(product, seg, m, brandRep(b, "Grit", seg));
        if (ev.purityOk && ev.estUnits > 0 && (!best || ev.revenue > best.ev.revenue)) best = { seg, ev };
      }
      if (!best || vStock <= 0) {
        idle += 3 - deals;
        while (deals++ < 3) if (dealTick(c, h, m)) { vCash -= siteDailyCost(site); rent += siteDailyCost(site); }
        break;
      }
      const res = resolveDeal(product, { price: best.ev.price, estUnits: best.ev.estUnits, stock: vStock },
        V_DEAL, { fame: brandFame(b, "Grit"), loyalty: 0.2, heatMod: heatExposure(h, best.seg), rng: CLEAN });
      vStock -= res.moved + res.unitsLost;
      vCash += res.revenue; gross += res.revenue; moved += res.moved;
      if (res.moved > 0) {
        recordSale(m, best.seg, res.moved, product.effects);
        recordBrandSale(b, "Grit", best.seg, { recipe: VOLUME, size: V_DEAL.size, moved: res.moved });
      }
      applyDeal(h, best.seg, res.heatDelta, { completed: res.moved > 0, signature: vSig, fame: brandFame(b, "Grit"), trace: product.trace });
      deals++;
      if (dealTick(c, h, m)) { vCash -= siteDailyCost(site); rent += siteDailyCost(site); }
    }
  }
  const net = gross - rent - cookCost;
  log(`  ${siteName}: moved ${moved}u in ${days} days (${cooks} cooks, ${idle} idle deals) · ` +
    `gross $${gross} − cooks $${cookCost} − rent $${rent} = net $${net} → $${(net / days).toFixed(0)}/day · ` +
    `street heat ${Object.values(h.street).reduce((a, x) => a + x, 0).toFixed(0)} · tier ${caseTier(h)}`);
  return net / days;
}

const wVol = volumeRun("Rented Workshop", { heat: 1, glass: 1 }, 15);
const sVol = volumeRun("Clean Suite", { heat: 2, glass: 2 }, 15);
log(`  Suite vs Workshop for volume: ${sVol - wVol >= 0 ? "+" : ""}$${(sVol - wVol).toFixed(0)}/day → ` +
  `upgrade cost $2890 pays back in ${sVol - wVol > 0 ? ((2890 / (sVol - wVol)).toFixed(1) + " days") : "NEVER"}`);
