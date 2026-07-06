// M3.5-SPEC.md pinned tests — Demand Access: Channels + Standing Orders.
// Thesis under test: reputation buys access; access creates commitments; commitments
// justify capability. And the anti-monoculture gate: channels create product
// diversity, never deeper wallets for the same product.

import { describe, expect, it } from "vitest";
import {
  CHANNELS, SITES, TRUST_FULFILL, TRUST_MISS, acceptOrder, applyDeal, caseTier,
  channelUnlocked, checkSpec, computeProduct, floodPressure, fulfillOrder,
  newBrandBook, newChannelBook, newHeat, newMarket, orderPayout, recordBrandSale, rollOrder, SURPLUS_CAP,
  tickChannels, type Recipe, type Requirement,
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

const HALO = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85);
const LULL = recipe({ "Grave Salt": 55, "Velvet Binder": 45 }, "Attended", 40, 80);
// The measured dominant strategy from the M3 playtest (F10) — cheap Spark volume.
const CHEAP_VOLUME = recipe({ "Spark Base": 100, "Velvet Binder": 66 }, "Standard", 55, 45, 15);

/** A brand book with real sales history: `sales` on-recipe sales into `seg`. */
function provenBrand(name: string, r: Recipe, seg: string, sales: number) {
  const book = newBrandBook();
  for (let i = 0; i < sales; i++) {
    recordBrandSale(book, name, seg, { recipe: r, size: "Normal", moved: 20 });
  }
  return book;
}

describe("M3.5 #1: access is earned, never given", () => {
  it("a fresh game offers zero channels", () => {
    const brands = newBrandBook();
    for (const name in CHANNELS) {
      expect(channelUnlocked(CHANNELS[name], brands).unlocked).toBe(false);
    }
    const book = newChannelBook();
    tickChannels(book, brands, 5, () => 0.5);
    for (const name in CHANNELS) {
      expect(book[name].offer).toBeNull();
      expect(book[name].active).toBeNull();
    }
  });

  it("burned brands open no doors — dead names are not credentials", () => {
    const brands = provenBrand("Lull", LULL, "Wellness Crowd", 12);
    expect(channelUnlocked(CHANNELS["Wellness Distributor"], brands).unlocked).toBe(true);
    brands["Lull"].retired = true;
    expect(channelUnlocked(CHANNELS["Wellness Distributor"], brands).unlocked).toBe(false);
  });
});

describe("M3.5 #2: orders are formulation problems — the schema cannot name ingredients", () => {
  it("every requirement in every channel is a quality/effect threshold", () => {
    const kinds = new Set(["quality-min", "quality-max", "effect-min"]);
    for (const name in CHANNELS) {
      const def = CHANNELS[name];
      for (const r of [...def.baseReqs, ...def.variantReqs] as Requirement[]) {
        expect(kinds.has(r.kind)).toBe(true);
        expect(ALL_INGREDIENTS.includes(String(r.key))).toBe(false);
      }
    }
  });
});

describe("M3.5 #3: the Circle makes premium product a business (kills F10's −$148 batch)", () => {
  it("a spec-passing Halo at minimum Circle size out-earns its full batch cook cost", () => {
    const def = CHANNELS["Connoisseur Circle"];
    const p = computeProduct(HALO, false, { site: SITES["Rented Workshop"], gear: { heat: 0, glass: 0 } })!;
    expect(checkSpec(p, def.baseReqs).pass).toBe(true);
    const batchCost = Math.round(p.unitCost * p.batchUnits);
    const minOrderRevenue = def.sizeMin * def.payMult * 26; // flat contract on BASE_VALUE
    expect(minOrderRevenue).toBeGreaterThan(batchCost);
  });
});

describe("M3.5 #4: the Suite gains a structural customer", () => {
  it("a max-trust Street Crew order exceeds the Workshop's stock cap but fits the Suite", () => {
    expect(CHANNELS["Street Crew"].sizeMax).toBeGreaterThan(SITES["Rented Workshop"].stockCap);
    expect(CHANNELS["Street Crew"].sizeMax).toBeLessThanOrEqual(SITES["Clean Suite"].stockCap);
  });
});

describe("M3.5 #5: commitments are real — losses exceed gains", () => {
  it("trust lost on a miss > trust gained per fulfillment", () => {
    expect(TRUST_MISS).toBeGreaterThan(TRUST_FULFILL);
  });

  it("a missed deadline bleeds trust on the day tick", () => {
    const brands = provenBrand("Grit", CHEAP_VOLUME, "Grinders", 12);
    const book = newChannelBook();
    tickChannels(book, brands, 2, () => 0.5);
    expect(book["Street Crew"].offer).not.toBeNull();
    acceptOrder(book, "Street Crew", 2);
    const trustBefore = book["Street Crew"].trust;
    tickChannels(book, brands, 99, () => 0.5); // way past due
    expect(book["Street Crew"].active).toBeNull();
    expect(book["Street Crew"].trust).toBeLessThanOrEqual(Math.max(0, trustBefore - TRUST_MISS));
  });
});

describe("M3.5 #6: dirty delivery damages the retail brand", () => {
  it("handing the Distributor failing product costs segment rep and trust", () => {
    const brands = provenBrand("Lull", LULL, "Wellness Crowd", 12);
    const book = newChannelBook();
    tickChannels(book, brands, 2, () => 0.5);
    acceptOrder(book, "Wellness Distributor", 2);
    const repBefore = brands["Lull"].rep["Wellness Crowd"];
    const junk = computeProduct(CHEAP_VOLUME, false)!; // fails sedative/purity spec
    const res = fulfillOrder(book, "Wellness Distributor", junk, brands, "Lull", { rng: () => 0.99 })!;
    expect(res.outcome).toBe("Rejected at the Door");
    expect(res.unitsReturned).toBe(true);
    expect(res.pay).toBe(0);
    expect(brands["Lull"].rep["Wellness Crowd"]).toBeLessThan(repBefore);
  });
});

describe("M3.5 #7: one handoff, unit-scaled tail risk", () => {
  it("an ambushed handoff's evidence delta scales with order size", () => {
    const def = CHANNELS["Street Crew"];
    const mk = (units: number) => {
      const brands = provenBrand("Grit", CHEAP_VOLUME, "Grinders", 12);
      const book = newChannelBook();
      book["Street Crew"].active = {
        channel: "Street Crew", segment: "Grinders", units,
        unitPrice: def.payMult * 26, deadlineDays: 4, dueDay: 10,
        reqs: rollOrder(def, 100, () => 0.5).reqs,      // trusted bar — spec passes
        entryReqs: rollOrder(def, 100, () => 0.5).entryReqs,
      };
      const p = computeProduct(CHEAP_VOLUME, false)!;
      return fulfillOrder(book, "Street Crew", p, brands, "Grit", { rng: () => 0.0 })!; // force ambush
    };
    const small = mk(80), big = mk(220);
    expect(small.outcome).toBe("Handoff Ambushed");
    expect(big.heatDelta.evidence).toBeGreaterThan(small.heatDelta.evidence);
    expect(big.unitsLost).toBe(220); // the whole order goes into the evidence locker
  });

  it("the ambush evidence joins the signature file through applyDeal", () => {
    const heat = newHeat();
    const rep = applyDeal(heat, "Grinders", { street: 3, evidence: 8.8, identity: 1.6 },
      { completed: false, signature: "spark-lane", trace: 21 });
    expect(rep.evidence).toBeGreaterThan(0);
    expect(heat.seizuresBySignature["spark-lane"]).toBe(1);
  });
});

describe("M3.5 #8: channels are deep pools — fulfillment never floods retail", () => {
  it("delivering an order leaves the segment's flood memory untouched", () => {
    const market = newMarket();
    const brands = provenBrand("Grit", CHEAP_VOLUME, "Grinders", 12);
    const book = newChannelBook();
    tickChannels(book, brands, 2, () => 0.5);
    acceptOrder(book, "Street Crew", 2);
    const p = computeProduct(CHEAP_VOLUME, false)!;
    const before = floodPressure(market, "Grinders");
    fulfillOrder(book, "Street Crew", p, brands, "Grit", { rng: () => 0.99 });
    expect(floodPressure(market, "Grinders")).toBe(before); // market never even passed in
  });
});

describe("M3.5 #9: the rolled batch is what signs the contract", () => {
  it("variance can fail a spec the expected product passes — precision gear's job", () => {
    const def = CHANNELS["Connoisseur Circle"];
    const expected = computeProduct(HALO, false)!;
    expect(checkSpec(expected, def.baseReqs).pass).toBe(true);
    const badRoll = { ...expected, quality: { ...expected.quality, pur: 62 } }; // a wide-band roll
    expect(checkSpec(badRoll, def.baseReqs).pass).toBe(false);
  });
});

describe("M3.5 #10: the moderate-play contract survives channels", () => {
  it("unlocking channels adds zero heat by itself", () => {
    const heat = newHeat();
    const brands = provenBrand("Grit", CHEAP_VOLUME, "Grinders", 12);
    const book = newChannelBook();
    for (let day = 1; day < 60; day++) tickChannels(book, brands, day, () => 0.5);
    expect(caseTier(heat)).toBe(0);
    expect(heat.evidence).toBe(0);
    expect(heat.identity).toBe(0);
  });
});

describe("M3.5 #11: the anti-monoculture gate (this slice's S6)", () => {
  const cheap = computeProduct(CHEAP_VOLUME, false)!;

  it("the Wellness Distributor rejects the dominant cheap-volume product", () => {
    expect(checkSpec(cheap, CHANNELS["Wellness Distributor"].baseReqs).pass).toBe(false);
  });

  it("the Connoisseur Circle rejects it too", () => {
    expect(checkSpec(cheap, CHANNELS["Connoisseur Circle"].baseReqs).pass).toBe(false);
  });

  it("the Street Crew accepts it — under the anti-garbage floor (redline 1)", () => {
    expect(checkSpec(cheap, CHANNELS["Street Crew"].baseReqs).pass).toBe(true);
    const garbage = { ...cheap, quality: { ...cheap.quality, tox: 80 } };
    expect(checkSpec(garbage, CHANNELS["Street Crew"].baseReqs).pass).toBe(false);
  });

  it("and each premium channel has an honest supplier: known families pass their specs", () => {
    expect(checkSpec(computeProduct(LULL, false)!, CHANNELS["Wellness Distributor"].baseReqs).pass).toBe(true);
    expect(checkSpec(computeProduct(HALO, false)!, CHANNELS["Connoisseur Circle"].baseReqs).pass).toBe(true);
  });
});

describe("M3.5: trust relaxes the assay (design-lead call — credit, not inspectors)", () => {
  it("a stranger gets checked hard; a trusted name earns slack down to the redline floor", () => {
    const def = CHANNELS["Street Crew"];
    const at = (trust: number) => {
      const reqs = rollOrder(def, trust, () => 0.5).reqs;
      const pot = reqs.find(r => r.key === "pot" && r.kind === "quality-min")!;
      const tox = reqs.find(r => r.key === "tox" && r.kind === "quality-max")!;
      return { pot: pot.value, tox: tox.value };
    };
    const stranger = at(0), trusted = at(100);
    expect(stranger.pot).toBe(50);
    expect(stranger.tox).toBe(55);
    expect(trusted.pot).toBe(35);  // the anti-garbage redline —
    expect(trusted.tox).toBe(75);  // trust approaches it, never crosses it
    const mid = at(50);
    expect(mid.pot).toBeLessThan(stranger.pot);
    expect(mid.pot).toBeGreaterThan(trusted.pot);
  });

  it("trust is margin: a heavily-cut batch fails the stranger's assay but passes the trusted one", () => {
    const def = CHANNELS["Street Crew"];
    const cut = computeProduct(recipe({ "Spark Base": 100, "Velvet Binder": 50, "Chalk Dust": 30 }, "Standard", 55, 40, 40), false)!;
    const strangerReqs = rollOrder(def, 0, () => 0.5).reqs;
    const trustedReqs = rollOrder(def, 100, () => 0.5).reqs;
    expect(checkSpec(cut, strangerReqs).pass).toBe(false);
    expect(checkSpec(cut, trustedReqs).pass).toBe(true);
  });

  it("settling is spent trust: they accept it, pay full — and trust and rep both bleed", () => {
    // "A druggie that trusts the dealer is going to settle for less, but the
    // reputation is damaged." Accepted ≠ approved. The slack window closes with use.
    const def = CHANNELS["Street Crew"];
    const brands = provenBrand("Grit", CHEAP_VOLUME, "Grinders", 12);
    const book = newChannelBook();
    book["Street Crew"].trust = 100;
    const order = rollOrder(def, 100, () => 0.5);
    book["Street Crew"].active = { ...order, dueDay: 10 };
    const cut = computeProduct(recipe({ "Spark Base": 100, "Velvet Binder": 50, "Chalk Dust": 30 }, "Standard", 55, 40, 40), false)!;
    const repBefore = brands["Grit"].rep["Grinders"];
    const res = fulfillOrder(book, "Street Crew", cut, brands, "Grit", { rng: () => 0.99 })!;
    expect(res.outcome).toBe("Delivered — They Settled");
    expect(res.pay).toBeGreaterThan(0);                        // they took it —
    expect(res.trustDelta).toBeLessThan(0);                    // — and thought less of you
    expect(book["Street Crew"].trust).toBeLessThan(100);
    expect(brands["Grit"].rep["Grinders"]).toBeLessThan(repBefore); // word gets around
  });

  it("clean-quality delivery to the same trusted channel still GROWS trust", () => {
    const def = CHANNELS["Street Crew"];
    const brands = provenBrand("Grit", CHEAP_VOLUME, "Grinders", 12);
    const book = newChannelBook();
    book["Street Crew"].trust = 100;
    book["Street Crew"].active = { ...rollOrder(def, 100, () => 0.5), dueDay: 10 };
    const honest = computeProduct(CHEAP_VOLUME, false)!; // passes even the stranger's bar
    const res = fulfillOrder(book, "Street Crew", honest, brands, "Grit", { rng: () => 0.99 })!;
    expect(res.outcome).toBe("Delivered");
    expect(res.trustDelta).toBeGreaterThan(0);
  });
});

describe("M3.5: offers vary (the flat-price watch item)", () => {
  it("consecutive rolls differ in quantity/deadline/extra requirement", () => {
    const def = CHANNELS["Wellness Distributor"];
    let seq = 0;
    const rng = () => ((seq += 7) % 10) / 10;
    const a = rollOrder(def, 50, rng);
    const b = rollOrder(def, 50, rng);
    expect(a.units !== b.units || a.deadlineDays !== b.deadlineDays ||
      JSON.stringify(a.reqs) !== JSON.stringify(b.reqs)).toBe(true);
    expect(a.reqs.length).toBe(def.baseReqs.length + 1); // identity + one variation
  });
});

describe("F11: selective upside — surplus quality is paid, not ignored", () => {
  it("purity 70 and purity 95 are no longer economically identical to the Circle", () => {
    const def = CHANNELS["Connoisseur Circle"];
    const order = rollOrder(def, 0, () => 0.5);
    const base = computeProduct(HALO, false)!;
    const floorExact = { ...base, quality: { ...base.quality, pur: 70, smooth: 55 } };
    const surplus = { ...base, quality: { ...base.quality, pur: 95, smooth: 65 } };
    const payFloor = orderPayout(floorExact, order, def).mult;
    const paySurplus = orderPayout(surplus, order, def).mult;
    expect(paySurplus).toBeGreaterThan(payFloor);
    expect(paySurplus).toBeGreaterThan(1.2); // surplus quality is real money
  });

  it("the surplus is capped — premium is a premium, not a money printer", () => {
    const def = CHANNELS["Connoisseur Circle"];
    const order = rollOrder(def, 0, () => 0.5);
    const base = computeProduct(HALO, false)!;
    const absurd = { ...base, quality: { ...base.quality, pur: 100, smooth: 100 } };
    expect(orderPayout(absurd, order, def).mult).toBeLessThanOrEqual(1 + SURPLUS_CAP);
  });

  it("cut product is penalized where filler insults the clientele — and not where it doesn't", () => {
    const circle = CHANNELS["Connoisseur Circle"];
    const crew = CHANNELS["Street Crew"];
    const base = computeProduct(HALO, false)!;
    const cutted = { ...base, cutFlag: true };
    const circleOrder = rollOrder(circle, 0, () => 0.5);
    const crewOrder = rollOrder(crew, 0, () => 0.5);
    expect(orderPayout(cutted, circleOrder, circle).mult)
      .toBeLessThan(orderPayout(base, circleOrder, circle).mult);
    expect(orderPayout(cutted, crewOrder, crew).mult)
      .toBeCloseTo(orderPayout(base, crewOrder, crew).mult, 5); // the Crew doesn't care
  });
});

describe("Street Crew is a floor, never the optimum (design-lead call on the omnivore)", () => {
  // "Street Crew can be broad. It cannot be universally optimal." A spec-optimized
  // product must earn more per unit in its MATCHING channel than dumped to the Crew.
  const netPerUnit = (r: Recipe, chName: string) => {
    const def = CHANNELS[chName];
    const p = computeProduct(r, false)!;
    const order = rollOrder(def, 0, () => 0.5);
    if (!checkSpec(p, order.reqs).pass) return -Infinity;
    const pay = order.units * order.unitPrice * orderPayout(p, order, def).mult;
    return (pay - p.unitCost * order.units) / order.units;
  };

  it("Lull earns more per unit at the Wellness Distributor than at the Crew", () => {
    expect(netPerUnit(LULL, "Wellness Distributor")).toBeGreaterThan(netPerUnit(LULL, "Street Crew"));
  });

  it("Halo earns more per unit at the Circle than at the Crew", () => {
    expect(netPerUnit(HALO, "Connoisseur Circle")).toBeGreaterThan(netPerUnit(HALO, "Street Crew"));
  });
});
