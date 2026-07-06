// F12 pins — the ingredient-economy band (PLAYTEST-M3.5.md).
// "Every major ingredient should have at least one rational business" — and Spark
// may be easiest, but never 2–3× better than everything. Each family's CHARTER lane
// (scripts/ingredient-ev.ts is the full instrument; this pins its conclusion):
//   Spark = easy volume (Crew) · Grave = clean sedative (Distributor) · Velvet =
//   premium enabler (Circle) · Glass = boutique enhancer (Circle) · Neon = weird
//   niche (Festival Plug) · Chalk = margin filler (rides the cut lanes).

import { describe, expect, it } from "vitest";
import {
  CHANNELS, checkSpec, computeProduct, orderPayout, rollOrder, type Recipe,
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

/** Expected channel-lane $/day at trust 50, averaged over every order variant —
 *  the same math as scripts/ingredient-ev.ts. */
function lanePerDay(r: Recipe, chName: string): number {
  const def = CHANNELS[chName];
  const p = computeProduct(r, false)!;
  let total = 0;
  for (let v = 0; v < def.variantReqs.length; v++) {
    const seq = [0.5, 0.5, (v + 0.01) / def.variantReqs.length];
    let i = 0;
    const order = rollOrder(def, 50, () => seq[i++] ?? 0.5);
    if (!checkSpec(p, order.reqs).pass) continue;
    const pay = order.units * order.unitPrice * orderPayout(p, order, def).mult;
    const cycle = Math.max(def.offerEveryDays, Math.ceil(order.units / p.batchUnits) + 1);
    total += (pay - p.unitCost * order.units) / cycle;
  }
  return total / def.variantReqs.length;
}

const CHARTER_LANES: [string, Recipe, string][] = [
  ["Spark Base", recipe({ "Spark Base": 70, "Chalk Dust": 30 }, "Rushed", 60, 30, 30), "Street Crew"],
  ["Grave Salt", recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Attended", 40, 80), "Wellness Distributor"],
  ["Velvet Binder", recipe({ "Velvet Binder": 60, "Glass Bloom": 40 }, "Attended", 40, 85), "Connoisseur Circle"],
  ["Glass Bloom", recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85), "Connoisseur Circle"],
  ["Neon Spores", recipe({ "Neon Spores": 80, "Velvet Binder": 20 }, "Attended", 45, 85), "Festival Plug"],
];

describe("F12: every major ingredient has a rational business (the band)", () => {
  const lanes = CHARTER_LANES.map(([fam, r, ch]) => ({ fam, ch, perDay: lanePerDay(r, ch) }));
  const top = Math.max(...lanes.map(l => l.perDay));

  for (const l of lanes) {
    it(`${l.fam}'s charter lane (${l.ch}) is a real business`, () => {
      expect(l.perDay).toBeGreaterThan(300); // no dead charters
    });
  }

  it("no family's best lane falls below 65% of the top — Spark is easiest, never 2–3×", () => {
    for (const l of lanes) {
      expect(l.perDay / top, `${l.fam} at ${Math.round((l.perDay / top) * 100)}% of top`)
        .toBeGreaterThanOrEqual(0.65);
    }
  });

  it("the charter lanes match the roles: each recipe passes its channel's base spec", () => {
    for (const [fam, r, ch] of CHARTER_LANES) {
      const p = computeProduct(r, false)!;
      expect(checkSpec(p, CHANNELS[ch].baseReqs).pass, `${fam} → ${ch}`).toBe(true);
    }
  });
});

describe("F12: the Festival Plug is Neon's lane, not another Spark exit", () => {
  it("the cheap Spark product cannot pass the Plug (psychedelic ≥ 40)", () => {
    const cheap = computeProduct(recipe({ "Spark Base": 100, "Velvet Binder": 66 }, "Standard", 55, 45, 15), false)!;
    expect(checkSpec(cheap, CHANNELS["Festival Plug"].baseReqs).pass).toBe(false);
  });
});

describe("F13: every charter starter can OPEN its own channel (no trap lanes)", () => {
  // The unlock-velocity instrument caught SoftTrip (psy 33) failing the Plug's own
  // family evidence (psy ≥ 40) — a player on Neon's best recipe could NEVER unlock
  // Neon's channel. Pinned for every lane: the family's charter starter passes the
  // channel's base spec, so committed play always reaches its business.
  const STARTERS: [string, Recipe, string][] = [
    ["Spark", recipe({ "Spark Base": 60, "Velvet Binder": 40 }, "Standard", 55, 50), "Street Crew"],
    ["Grave", recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Attended", 40, 80), "Wellness Distributor"],
    ["Velvet", recipe({ "Velvet Binder": 60, "Glass Bloom": 40 }, "Attended", 40, 85), "Connoisseur Circle"],
    ["Glass", recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85), "Connoisseur Circle"],
    ["Neon", recipe({ "Neon Spores": 60, "Velvet Binder": 40 }, "Attended", 40, 85), "Festival Plug"],
  ];
  for (const [fam, r, ch] of STARTERS) {
    it(`${fam}'s starter passes the ${ch} family evidence`, () => {
      expect(checkSpec(computeProduct(r, false)!, CHANNELS[ch].baseReqs).pass).toBe(true);
    });
  }

  it("Spark can never open the premium channels — its day-5 unlock is only the Crew", () => {
    const spark = computeProduct(recipe({ "Spark Base": 60, "Velvet Binder": 40 }, "Standard", 55, 50), false)!;
    for (const ch of ["Wellness Distributor", "Connoisseur Circle", "Festival Plug"]) {
      expect(checkSpec(spark, CHANNELS[ch].baseReqs).pass, ch).toBe(false);
    }
  });
});
