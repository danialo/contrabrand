"use strict";
var CONTRABRAND = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/sim/index.ts
  var index_exports = {};
  __export(index_exports, {
    ARCHETYPES: () => ARCHETYPES,
    BASE: () => BASE,
    BASE_BATCH_UNITS: () => BASE_BATCH_UNITS,
    BASE_VALUE: () => BASE_VALUE,
    BUYERS: () => BUYERS,
    CHANNELS: () => CHANNELS,
    DATA: () => DATA,
    DEALS_PER_DAY: () => DEALS_PER_DAY,
    DEAL_SIZES: () => DEAL_SIZES,
    DEFAULT_SITE: () => DEFAULT_SITE,
    DRIFT_FAMILY: () => DRIFT_FAMILY,
    DRIFT_SAME: () => DRIFT_SAME,
    EFFECT_AXES: () => EFFECT_AXES,
    EFFECT_REF: () => EFFECT_REF,
    EQUIPMENT: () => EQUIPMENT,
    GEAR_SLOTS: () => GEAR_SLOTS,
    INGREDIENTS: () => INGREDIENTS,
    LOCATIONS: () => LOCATIONS,
    MODES: () => MODES,
    NAMES: () => NAMES,
    QKEYS: () => QKEYS,
    SCALE: () => SCALE,
    SEGMENTS: () => SEGMENTS,
    SIM: () => SIM,
    SITES: () => SITES,
    SLOT_LABELS: () => SLOT_LABELS,
    STARTING_CASH: () => STARTING_CASH,
    SURPLUS_CAP: () => SURPLUS_CAP,
    TIER_NAMES: () => TIER_NAMES,
    TREND_CAP: () => TREND_CAP,
    TREND_GRACE: () => TREND_GRACE,
    TREND_RAMP: () => TREND_RAMP,
    TRUST_AMBUSH: () => TRUST_AMBUSH,
    TRUST_DIRTY: () => TRUST_DIRTY,
    TRUST_FULFILL: () => TRUST_FULFILL,
    TRUST_MISS: () => TRUST_MISS,
    TRUST_SETTLE: () => TRUST_SETTLE,
    acceptOrder: () => acceptOrder,
    applyDeal: () => applyDeal,
    applyPaperTrail: () => applyPaperTrail,
    applyRaid: () => applyRaid,
    archetypeRead: () => archetypeRead,
    blend: () => blend,
    brandAnchor: () => brandAnchor,
    brandFame: () => brandFame,
    brandRep: () => brandRep,
    burnBrand: () => burnBrand,
    caseStrength: () => caseStrength,
    caseTier: () => caseTier,
    channelUnlocked: () => channelUnlocked,
    checkSpec: () => checkSpec,
    computeProduct: () => computeProduct,
    conspicuousness: () => conspicuousness,
    cookTick: () => cookTick,
    cosine: () => cosine2,
    dayTick: () => dayTick,
    dealRisks: () => dealRisks,
    dealTick: () => dealTick,
    driftDistance: () => driftDistance,
    evalSegment: () => evalSegment,
    floodPressure: () => floodPressure,
    fulfillOrder: () => fulfillOrder,
    gearMods: () => gearMods,
    gearValue: () => gearValue,
    generateName: () => generateName,
    heatExposure: () => heatExposure,
    layLow: () => layLow,
    lineageName: () => lineageName,
    newBrandBook: () => newBrandBook,
    newChannelBook: () => newChannelBook,
    newClock: () => newClock,
    newFreeLoadout: () => newFreeLoadout,
    newHeat: () => newHeat,
    newMarket: () => newMarket,
    noveltyFor: () => noveltyFor,
    orderPayout: () => orderPayout,
    overCapacity: () => overCapacity,
    previewDeal: () => previewDeal,
    raidCheck: () => raidCheck,
    raidLosses: () => raidLosses,
    ratios: () => ratios,
    recordBrandSale: () => recordBrandSale,
    recordSale: () => recordSale,
    repMultiplier: () => repMultiplier,
    reqLabel: () => reqLabel,
    resolveDeal: () => resolveDeal,
    rollOrder: () => rollOrder,
    shiftTrend: () => shiftTrend,
    signatureKey: () => signatureKey,
    siteDailyCost: () => siteDailyCost,
    slangLine: () => slangLine,
    streetName: () => streetName,
    streetRead: () => streetRead,
    tickChannels: () => tickChannels,
    tickMarket: () => tickMarket,
    trendTick: () => trendTick
  });

  // src/sim/ingredients.ts
  var QKEYS = ["pot", "pur", "smooth", "stab", "addict", "tox"];
  var EFFECT_AXES = ["stimulant", "euphoria", "psychedelic", "sedative"];
  var INGREDIENTS = {
    "Spark Base": {
      // trace 2, not 4: the most common base = the most anonymous. Rarity drives
      // traceability (Glass 9, Neon 6); pure Spark is generic street product.
      role: "base",
      cost: 3,
      avail: 85,
      legalHeat: 3,
      trace: 2,
      effects: [50, 20, 0, -10],
      quality: { pot: 35, pur: -15, smooth: -10, stab: -5, addict: 20, tox: 8 }
    },
    "Velvet Binder": {
      role: "binder",
      cost: 6,
      avail: 60,
      legalHeat: 1,
      trace: 2,
      effects: [0, 0, 0, 10],
      quality: { pot: 0, pur: 20, smooth: 25, stab: 20, addict: -5, tox: -6 }
    },
    "Glass Bloom": {
      role: "base",
      cost: 15,
      avail: 25,
      legalHeat: 6,
      trace: 9,
      effects: [15, 45, 5, 0],
      quality: { pot: 40, pur: 15, smooth: 10, stab: -10, addict: 10, tox: 2 }
    },
    "Grave Salt": {
      role: "base",
      cost: 2,
      avail: 70,
      legalHeat: 4,
      trace: 3,
      effects: [-20, 10, 0, 50],
      quality: { pot: 25, pur: -5, smooth: -15, stab: 0, addict: 15, tox: 12 }
    },
    "Neon Spores": {
      role: "base",
      cost: 9,
      avail: 40,
      legalHeat: 5,
      trace: 6,
      effects: [5, 15, 55, 5],
      quality: { pot: 20, pur: 5, smooth: 5, stab: -8, addict: -10, tox: 4 }
    },
    "Chalk Dust": {
      role: "cut",
      cost: 0.5,
      avail: 99,
      legalHeat: 0,
      trace: 1,
      effects: [0, 0, 0, 0],
      quality: { pot: -25, pur: -30, smooth: -10, stab: 3, addict: 0, tox: 5 }
    }
  };

  // src/sim/segments.ts
  var SEGMENTS = {
    // Connoisseur RETAIL is deliberately dead (design-lead call, 2026-07-05): appetite
    // 20 clears nobody's batch, and that's the fiction — "retail Connoisseurs do not
    // buy weight from strangers; the Circle is how you reach them." Retail exposure is
    // discovery, not business. Do not bump appetite unless human play says it's broken.
    "Connoisseurs": {
      preferred: [30, 40, 10, 0],
      appetite: 20,
      elasticity: 0.2,
      loyalty: 0.9,
      toxThreshold: 20,
      toxSoftness: 6,
      purityFloor: 65,
      scandal: "high",
      weights: { pot: 0.25, pur: 0.35, smooth: 0.25, stab: 0.15, addict: -0.1, tox: -0.5 }
    },
    "Grinders": {
      preferred: [60, 30, 0, -10],
      appetite: 100,
      elasticity: 0.8,
      loyalty: 0.2,
      toxThreshold: 55,
      toxSoftness: 15,
      purityFloor: 15,
      scandal: "med",
      weights: { pot: 0.4, pur: 0.05, smooth: 0.1, stab: 0.1, addict: 0.2, tox: -0.1 }
    },
    "Wellness Crowd": {
      preferred: [-20, 15, 10, 50],
      appetite: 45,
      elasticity: 0.5,
      loyalty: 0.5,
      toxThreshold: 35,
      toxSoftness: 10,
      purityFloor: 40,
      scandal: "high",
      weights: { pot: 0.05, pur: 0.3, smooth: 0.35, stab: 0.2, addict: -0.15, tox: -0.35 }
    },
    "The Desperate": {
      preferred: [50, 20, 0, 10],
      appetite: 40,
      elasticity: 0.9,
      loyalty: 0.05,
      toxThreshold: 90,
      toxSoftness: 25,
      purityFloor: 0,
      scandal: "low",
      weights: { pot: 0.55, pur: 0, smooth: 0, stab: 0.05, addict: 0.15, tox: -0.05 }
    },
    // Fifth segment — added when the Milestone-0 sandbox surfaced the "Gravemilk hole":
    // dirty downers had big margins and zero buyers. The Desperate stays potency-at-any-cost;
    // The Numb is the sedation-craving mirror. (Sandbox finding, 2026-07-04.)
    "The Numb": {
      preferred: [-25, 15, 0, 65],
      appetite: 45,
      elasticity: 0.85,
      loyalty: 0.15,
      toxThreshold: 80,
      toxSoftness: 20,
      purityFloor: 5,
      scandal: "low",
      weights: { pot: 0.35, pur: 0.05, smooth: 0.15, stab: 0.05, addict: 0.2, tox: -0.05 }
    },
    // Sixth segment — the "Neon hole" (design-lead playtest, 2026-07-05): psychedelics
    // had an ingredient, an archetype, and a trace bill — and no buyer above preferred
    // psy 10. Same fix as the Gravemilk hole. The consciousness-expansion scene: rich
    // wallet, scene-loyal, terrified of bad trips, and the only crowd that PUNISHES
    // addictiveness — which Neon Spores is the only ingredient to lower. They define
    // each other, like Grave Salt and The Numb.
    // Retuned same day (playtest: "make a batch of 45 and sell 5"): they are the ONLY
    // buyer of the psychedelic axis — monopsony demand must pay premium and absorb a
    // batch, or the segment is a trap. Wallet to Connoisseur tier; tox punished ONCE
    // (the bad-trip cliff), not twice; positive weights raised so an ideal product
    // fits like ideal products fit elsewhere. addict −0.20 stays — that's who they are.
    "Psychonauts": {
      preferred: [5, 25, 65, 10],
      appetite: 35,
      elasticity: 0.2,
      loyalty: 0.7,
      toxThreshold: 30,
      toxSoftness: 8,
      purityFloor: 45,
      scandal: "high",
      weights: { pot: 0.1, pur: 0.3, smooth: 0.3, stab: 0.2, addict: -0.2, tox: -0.15 }
    }
  };

  // src/sim/archetypes.ts
  var ARCHETYPES = {
    "Chromite": { effect: [70, 60, 5, -10], quality: [75, 55, 45, 45, 60, 35], label: "strong euphoric upper" },
    "Lull": { effect: [-20, 25, 5, 75], quality: [45, 65, 80, 70, 35, 25], label: "smooth wellness sedative" },
    "Verve": { effect: [80, 25, 0, -20], quality: [65, 80, 55, 75, 45, 15], label: "clean productivity stimulant" },
    "Fizzlewhip": { effect: [20, 65, 75, 0], quality: [60, 50, 70, 35, 30, 30], label: "volatile psychedelic party drug" },
    "Gravemilk": { effect: [-30, 20, 0, 80], quality: [70, 20, 25, 35, 65, 80], label: "dirty cheap downer" },
    "Silkline": { effect: [5, 35, 15, 35], quality: [35, 90, 90, 85, 10, 5], label: "boutique clean crossover" }
  };
  function normEuclid(a, b, range) {
    let s = 0;
    a.forEach((x, i) => {
      const d = (x - b[i]) / range;
      s += d * d;
    });
    return Math.sqrt(s / a.length);
  }
  function cosine(a, b) {
    let dot = 0, ma = 0, mb = 0;
    a.forEach((x, i) => {
      dot += x * b[i];
      ma += x * x;
      mb += b[i] * b[i];
    });
    if (ma === 0 || mb === 0) return 0;
    return dot / Math.sqrt(ma * mb);
  }
  function effectDistance(effects, anchor) {
    const direction = (1 - cosine(effects, anchor)) / 2;
    const magnitude = normEuclid(effects, anchor, 200);
    return 0.65 * direction + 0.35 * magnitude;
  }
  function archetypeRead(product) {
    const q = product.quality;
    const qVec = [q.pot, q.pur, q.smooth, q.stab, q.addict, q.tox];
    let best = "", bestD = Infinity;
    for (const name in ARCHETYPES) {
      const a = ARCHETYPES[name];
      const d = 0.7 * effectDistance(product.effects, a.effect) + 0.3 * normEuclid(qVec, a.quality, 100);
      if (d < bestD) {
        bestD = d;
        best = name;
      }
    }
    let read;
    if (bestD < 0.1) read = `clearly in the ${best} family`;
    else if (bestD < 0.16) read = `${best}-ish`;
    else if (bestD < 0.22) read = `near the ${best} family`;
    else read = "unfamiliar profile";
    return { nearest: best, dist: Math.round(bestD * 100) / 100, read };
  }

  // src/sim/recipe.ts
  var BASE = { pot: 40, pur: 55, smooth: 50, stab: 50, addict: 25, tox: 15 };
  var SCALE = { pot: 1, pur: 1, smooth: 1, stab: 1, addict: 1.5, tox: 2.5 };
  function ratios(amounts) {
    const total = Object.values(amounts).reduce((a, b) => a + b, 0);
    if (total <= 0) return null;
    const r = {};
    for (const k in amounts) r[k] = amounts[k] / total;
    return r;
  }
  function blend(amounts) {
    const r = ratios(amounts);
    if (!r) return null;
    const effects = [0, 0, 0, 0];
    const quality = {};
    QKEYS.forEach((k) => quality[k] = BASE[k]);
    let ingCost = 0, trace = 0;
    for (const name in r) {
      const ing = INGREDIENTS[name];
      const w = r[name];
      if (!ing || w === 0) continue;
      ing.effects.forEach((e, i) => effects[i] += e * w);
      QKEYS.forEach((k) => quality[k] += ing.quality[k] * SCALE[k] * w);
      ingCost += ing.cost * w;
      trace += ing.trace * w * 10;
    }
    return { effects, quality, ingCost, trace };
  }

  // src/sim/equipment.ts
  var GEAR_SLOTS = ["heat", "glass"];
  var SLOT_LABELS = { heat: "Heat Source", glass: "Glassware" };
  var EQUIPMENT = {
    heat: [
      {
        name: "Scavenged Hotplate",
        cost: 0,
        sigmaMult: 1,
        yieldMult: 1,
        traceAdd: 0,
        blurb: "wobbly, anonymous \u2014 every batch its own animal"
      },
      {
        name: "Lab Burner",
        cost: 220,
        sigmaMult: 0.7,
        yieldMult: 1,
        traceAdd: 6,
        blurb: "a steady flame \u2014 batches start resembling each other"
      },
      {
        name: "Precision Thermal Rig",
        cost: 850,
        sigmaMult: 0.45,
        yieldMult: 1,
        traceAdd: 14,
        blurb: "every batch a twin of the last \u2014 a forensic family portrait"
      }
    ],
    glass: [
      {
        name: "Scrounged Jars",
        cost: 0,
        sigmaMult: 1,
        yieldMult: 1,
        traceAdd: 0,
        blurb: "you can always scrounge jars"
      },
      {
        name: "Standard Glass",
        cost: 140,
        sigmaMult: 1,
        yieldMult: 1.1,
        traceAdd: 4,
        blurb: "less lost to the walls of bad containers"
      },
      {
        name: "Signature Column Set",
        cost: 600,
        sigmaMult: 1,
        yieldMult: 1.22,
        traceAdd: 10,
        quality: { pur: 4 },
        blurb: "clean separations, distinctive residue profile"
      }
    ]
  };
  var newFreeLoadout = () => ({ heat: 0, glass: 0 });
  function gearMods(loadout) {
    const mods = { sigmaMult: 1, yieldMult: 1, traceAdd: 0, quality: {} };
    for (const slot of GEAR_SLOTS) {
      const tier = EQUIPMENT[slot][loadout[slot]];
      mods.sigmaMult *= tier.sigmaMult;
      mods.yieldMult *= tier.yieldMult;
      mods.traceAdd += tier.traceAdd;
      for (const k in tier.quality ?? {}) {
        const key = k;
        mods.quality[key] = (mods.quality[key] ?? 0) + (tier.quality[key] ?? 0);
      }
    }
    return mods;
  }
  function gearValue(loadout) {
    return GEAR_SLOTS.reduce((sum, slot) => sum + EQUIPMENT[slot][loadout[slot]].cost, 0);
  }

  // src/sim/process.ts
  var MODES = {
    Rushed: { sigma: 9, costMult: 0.85, bonus: 0 },
    Standard: { sigma: 4.5, costMult: 1, bonus: 0 },
    Attended: { sigma: 2, costMult: 1.3, bonus: 4 }
    // bonus → pur/stab/smooth
  };
  var BASE_BATCH_UNITS = 60;
  var clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  function gauss() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function computeProduct(recipe, noise, ctx = {}) {
    const b = blend(recipe.amounts);
    if (!b) return null;
    const mode = MODES[recipe.mode];
    const mods = ctx.gear ? gearMods(ctx.gear) : null;
    const sigma = mode.sigma * (mods?.sigmaMult ?? 1);
    const effects = [...b.effects];
    const effectMag = Math.hypot(...b.effects);
    const q = { ...b.quality };
    const d = (recipe.intensity - 50) / 50;
    q.pot += 18 * d;
    q.stab -= 12 * d;
    q.tox += 9 * Math.max(d, 0) - 3 * Math.max(-d, 0);
    const cleanEff = Math.min(recipe.cleanliness, ctx.site?.cleanCap ?? 100);
    const c = (cleanEff - 50) / 50;
    q.pur += 14 * c;
    q.smooth += 4 * c;
    const cut = recipe.cutRatio / 100;
    const yieldMult = (1 + cut) * (mods?.yieldMult ?? 1);
    q.pot -= 28 * cut;
    q.pur -= 22 * cut;
    q.smooth -= 8 * cut;
    if (mode.bonus) {
      q.pur += mode.bonus;
      q.stab += mode.bonus;
      q.smooth += mode.bonus;
    }
    if (mods) for (const k in mods.quality) q[k] += mods.quality[k] ?? 0;
    if (noise) {
      effects.forEach((_, i) => effects[i] += gauss() * sigma * 0.8);
      QKEYS.forEach((k) => q[k] += gauss() * sigma);
    }
    effects.forEach((_, i) => effects[i] = clamp(effects[i], -100, 100));
    QKEYS.forEach((k) => q[k] = clamp(q[k], 0, 100));
    const unitCost = b.ingCost / yieldMult * mode.costMult + Math.max(c, 0) * 2.2 + (recipe.mode === "Attended" ? 1.5 : 0);
    const rawUnits = Math.round(
      Object.values(recipe.amounts).reduce((a, b2) => a + b2, 0) / 100 * BASE_BATCH_UNITS * yieldMult
    );
    return {
      effects,
      effectMag,
      quality: q,
      // Consistency IS forensic resemblance: precision gear makes batches link (§4.7.2).
      trace: clamp(b.trace + (mods?.traceAdd ?? 0), 0, 100),
      yieldMult,
      batchUnits: Math.min(rawUnits, ctx.site?.batchCap ?? Infinity),
      unitCost: Math.round(unitCost * 100) / 100,
      band: sigma * 1.6,
      cutFlag: cut > 0.25
    };
  }

  // src/sim/market.ts
  var BASE_VALUE = 26;
  var EFFECT_REF = 20;
  var clamp2 = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  function cosine2(a, b) {
    let dot = 0, ma = 0, mb = 0;
    a.forEach((x, i) => {
      dot += x * b[i];
      ma += x * x;
      mb += b[i] * b[i];
    });
    if (ma === 0 || mb === 0) return 0;
    return dot / Math.sqrt(ma * mb);
  }
  function newMarket() {
    const preferred = {};
    const flooded = {};
    for (const s in SEGMENTS) {
      preferred[s] = [...SEGMENTS[s].preferred];
      flooded[s] = [];
    }
    return { preferred, flooded, daysSinceShift: 0 };
  }
  function noveltyFor(market, segName, effects) {
    let pressure = 0;
    for (const e of market.flooded[segName]) {
      const sim = Math.max(0, cosine2(effects, e.effects));
      pressure += sim * sim * e.weight;
    }
    return clamp2(1 - 0.55 * pressure, 0.3, 1);
  }
  function floodPressure(market, segName) {
    return market.flooded[segName].reduce((a, e) => a + e.weight, 0);
  }
  function evalSegment(product, segName, market, brandRep2 = 0) {
    const seg = SEGMENTS[segName];
    const pref = market.preferred[segName];
    const q = product.quality;
    const warnings = [];
    const brandFit = 1 + seg.loyalty * (brandRep2 / 100) * 0.5;
    const brandPull = 1 + seg.loyalty * (brandRep2 / 100) * 0.3;
    const effectStrength = clamp2(product.effectMag / EFFECT_REF, 0, 1);
    const effectFit = Math.max(0, cosine2(product.effects, pref)) * effectStrength;
    if (effectStrength < 0.35) warnings.push("practically inert \u2014 there's nothing in this to want");
    let qualityFit = 0;
    for (const k in seg.weights) {
      qualityFit += (seg.weights[k] ?? 0) * (q[k] / 100);
    }
    qualityFit = clamp2(qualityFit, 0, 1);
    const riskFit = 1 - 1 / (1 + Math.exp(-(q.tox - seg.toxThreshold) / seg.toxSoftness));
    const purityOk = q.pur >= seg.purityFloor;
    if (!purityOk) warnings.push(`REJECTED \u2014 purity ${q.pur.toFixed(0)} below floor ${seg.purityFloor}`);
    if (riskFit < 0.25) warnings.push(`won't touch this toxicity (${q.tox.toFixed(0)})`);
    const novelty = noveltyFor(market, segName, product.effects);
    const glutted = novelty < 0.35;
    if (glutted) warnings.push("GLUTTED \u2014 they've stopped buying this profile until the market digests");
    else if (novelty < 0.7) warnings.push("market flooded with this profile");
    const core = purityOk && !glutted ? effectFit * qualityFit * riskFit * novelty : 0;
    const priceMult = 1.6 - seg.elasticity;
    const priceParts = purityOk ? {
      base: BASE_VALUE,
      elasticity: priceMult,
      fit: 0.55 + 0.9 * effectFit * qualityFit * riskFit,
      potency: 0.6 + q.pot / 125,
      novelty: 0.4 + 0.6 * novelty,
      brand: brandFit
    } : null;
    const price = priceParts ? priceParts.base * priceParts.elasticity * priceParts.fit * priceParts.potency * priceParts.novelty * priceParts.brand : 0;
    const estUnits = Math.round(seg.appetite * core * brandPull);
    const margin = price > 0 ? (price - product.unitCost) / price : 0;
    return {
      effectFit,
      effectStrength,
      qualityFit,
      riskFit,
      novelty,
      purityOk,
      priceParts,
      price: Math.round(price * 100) / 100,
      estUnits,
      marginPct: Math.round(margin * 100),
      revenue: Math.round(price * estUnits),
      warnings
    };
  }
  function recordSale(market, segName, units, effects) {
    if (units <= 0) return;
    const w = units / SEGMENTS[segName].appetite;
    const list = market.flooded[segName];
    const match = list.find((e) => cosine2(effects, e.effects) > 0.95);
    if (match) match.weight += w;
    else list.push({ effects: [...effects], weight: w });
    if (list.length > 8) {
      market.flooded[segName] = list.sort((a, b) => b.weight - a.weight).slice(0, 8);
    }
  }
  function tickMarket(market) {
    for (const s in market.flooded) {
      market.flooded[s] = market.flooded[s].map((e) => ({ effects: e.effects, weight: e.weight * 0.6 })).filter((e) => e.weight > 0.04);
    }
  }
  function shiftTrend(market, rng = Math.random) {
    for (const s in market.preferred) {
      market.preferred[s] = market.preferred[s].map((v) => clamp2(v + (rng() * 30 - 15), -100, 100));
    }
    for (const s in market.flooded) market.flooded[s] = [];
    market.daysSinceShift = 0;
  }
  var TREND_GRACE = 8;
  var TREND_RAMP = 0.03;
  var TREND_CAP = 0.4;
  function trendTick(market, rng = Math.random) {
    market.daysSinceShift++;
    const p = clamp2((market.daysSinceShift - TREND_GRACE) * TREND_RAMP, 0, TREND_CAP);
    if (p > 0 && rng() < p) {
      shiftTrend(market, rng);
      return true;
    }
    return false;
  }

  // src/sim/naming.ts
  var TOKENS = {
    "Spark Base": ["spark", "zip", "volt", "bright", "rush"],
    "Velvet Binder": ["velvet", "silk", "hush", "soft", "glide"],
    "Glass Bloom": ["glass", "bloom", "prism", "shine", "halo"],
    "Grave Salt": ["grave", "bone", "ash", "dusk", "sink"],
    "Neon Spores": ["neon", "spore", "fuzz", "dream", "color"],
    "Chalk Dust": ["chalk", "dust", "pale", "cut", "powder"]
  };
  var PREMIUM = ["line", "silver", "prime", "crown", "velvet"];
  var DIRTY = ["static", "gutter", "cracked", "pale", "bad"];
  var DANGER = ["bite", "burn", "shatter", "viper"];
  var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function generateName(amounts, product) {
    const sorted = Object.entries(amounts).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k]) => k);
    if (sorted.length === 0) return "Nothing";
    const t1 = pick(TOKENS[sorted[0]]);
    const t2 = sorted[1] ? pick(TOKENS[sorted[1]]) : pick(TOKENS[sorted[0]]);
    const q = product.quality;
    const premium = q.pur >= 65 && q.tox < 30;
    const dirty = q.pur < 40 || q.tox >= 50;
    const roll = Math.random();
    if (premium) {
      if (roll < 0.35) return cap(t1) + t2;
      if (roll < 0.65) return `${cap(t1)} ${cap(t2)}`;
      return cap(t1) + pick(PREMIUM);
    }
    if (dirty) {
      if (roll < 0.4) return `${cap(pick(DIRTY))} ${cap(t1)}`;
      if (roll < 0.7) return cap(t1) + pick(DANGER);
      return cap(pick(DIRTY)) + t2;
    }
    if (roll < 0.5) return cap(t1) + t2;
    return `${cap(t1)} ${cap(t2)}`;
  }
  function slangLine(brand, segName, saleCount) {
    if (saleCount === 3) {
      const short = brand.split(/\s+/).pop().replace(/^[a-z]/, (ch) => ch.toUpperCase());
      return `${segName} buyers shortened "${brand}" to "${short}." Two dealers now ask for it by name.`;
    }
    if (saleCount === 6) {
      return `Police reports are tracking a new "${brand.toLowerCase()}-type" compound.`;
    }
    return null;
  }
  function streetRead(product) {
    const [stim, eup, psy, sed] = product.effects;
    const q = product.quality;
    const adj = [];
    if (q.pur >= 70) adj.push("clean");
    else if (q.pur < 35) adj.push("dirty");
    if (q.smooth >= 70) adj.push("smooth");
    if (q.tox >= 50) adj.push("dangerous");
    let noun = "compound";
    if (psy >= 40) noun = eup >= 40 ? "euphoric psychedelic" : "psychedelic";
    else if (stim >= 40) noun = eup >= 40 ? "euphoric upper" : "upper";
    else if (sed >= 40) noun = eup >= 30 ? "dreamy downer" : "downer";
    else if (eup >= 40) noun = "euphoriant";
    return `${adj.join(" ")} ${noun}`.trim();
  }

  // src/sim/exposure.ts
  var LOCATIONS = {
    "Street Corner": {
      visibility: 30,
      interruptW: 1.5,
      identifyW: 0.6,
      evidenceW: 0.9,
      volumeMult: 1.3,
      priceMult: 0.95,
      blurb: "fast money, sloppy handoffs"
    },
    "Club Bathroom": {
      visibility: 22,
      interruptW: 1.1,
      identifyW: 1,
      evidenceW: 1,
      volumeMult: 1,
      priceMult: 1.1,
      blurb: "brand spreads here, but security lurks"
    },
    "Private Loft": {
      visibility: 8,
      interruptW: 0.5,
      identifyW: 1.6,
      evidenceW: 1.1,
      volumeMult: 0.7,
      priceMult: 1.25,
      blurb: "quiet handoff \u2014 but they know your face"
    }
  };
  var BUYERS = {
    "Regular": { risk: 2, trust: 14, volatility: 0.8, blurb: "knows the drill" },
    "New Face": { risk: 12, trust: 4, volatility: 1, blurb: "unknown quantity" },
    "Desperate Stranger": { risk: 20, trust: 0, volatility: 1.5, blurb: "twitchy, needs it now" }
  };
  var DEAL_SIZES = {
    "Small": { unitsMult: 0.45, priceMult: 1.1, exposureMult: 0.75, evidenceMult: 0.6 },
    "Normal": { unitsMult: 1, priceMult: 1, exposureMult: 1, evidenceMult: 1 },
    "Bulk": { unitsMult: 2.2, priceMult: 0.78, exposureMult: 1.35, evidenceMult: 1.8 }
  };
  var clamp3 = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  function conspicuousness(product, fame) {
    return product.trace * 0.25 + (product.cutFlag ? 5 : 0) + (product.quality.tox >= 50 ? 5 : 0) + fame;
  }
  function dealRisks(product, choice, fame = 0, skill = 12, heatMod = 0) {
    const loc = LOCATIONS[choice.location];
    const buyer = BUYERS[choice.buyer];
    const size = DEAL_SIZES[choice.size];
    const conspic = conspicuousness(product, fame);
    const parts = {
      venue: loc.visibility,
      buyer: buyer.risk,
      product: conspic - fame,
      fame,
      heat: heatMod,
      skill,
      trust: buyer.trust,
      sizeMult: size.exposureMult
    };
    const exposure = clamp3(
      (parts.venue + parts.buyer + parts.product + parts.fame + parts.heat - parts.skill - parts.trust) * parts.sizeMult,
      0,
      100
    );
    const interruptScore = exposure * loc.interruptW * buyer.volatility;
    const identifyScore = (conspic * 2 + (18 - buyer.trust) + exposure * 0.4) * loc.identifyW;
    const evidenceScore = (conspic + exposure * 0.5) * loc.evidenceW * size.evidenceMult;
    return {
      exposure,
      parts,
      conspicuousness: Math.round(conspic * 10) / 10,
      pInterrupt: Math.min(0.75, interruptScore / 280),
      pIdentify: Math.min(0.6, Math.max(0, identifyScore) / 400),
      pEvidence: Math.min(0.5, evidenceScore / 350),
      pSting: exposure > 90 ? (exposure - 90) / 60 : 0
    };
  }
  function previewDeal(product, offer, choice, opts = {}) {
    const loc = LOCATIONS[choice.location];
    const size = DEAL_SIZES[choice.size];
    const connectedBuyer = choice.size === "Bulk" && (opts.loyalty ?? 0) >= 0.7;
    const demandUnits = Math.max(1, Math.round(offer.estUnits * size.unitsMult * loc.volumeMult));
    const brought = Math.max(0, Math.min(demandUnits, offer.stock ?? Infinity));
    const unitPrice = offer.price * loc.priceMult * size.priceMult * (connectedBuyer ? 0.9 : 1);
    return { demandUnits, brought, unitPrice, stockLimited: brought < demandUnits };
  }
  var NO_HEAT = { street: 0, evidence: 0, identity: 0 };
  function resolveDeal(product, offer, choice, opts = {}) {
    const { fame = 0, skill = 12, loyalty = 0, heatMod = 0, rng = Math.random } = opts;
    const loc = LOCATIONS[choice.location];
    const size = DEAL_SIZES[choice.size];
    const risks = dealRisks(product, choice, fame, skill, heatMod);
    const connectedBuyer = choice.size === "Bulk" && loyalty >= 0.7;
    if (connectedBuyer) risks.pIdentify = Math.min(0.6, risks.pIdentify * 1.3);
    const { demandUnits, brought, unitPrice, stockLimited } = previewDeal(product, offer, choice, { loyalty });
    const sale = (units) => ({
      moved: units,
      revenue: Math.round(units * unitPrice),
      marginPct: unitPrice > 0 ? Math.round((unitPrice - product.unitCost) / unitPrice * 100) : 0
    });
    const wholesaleNote = choice.size === "Bulk" ? [connectedBuyer ? "- wholesale discount, steeper for a connected buyer \u2014 and they know you now" : "- wholesale discount \u2014 you gave up price control to move weight"] : choice.size === "Small" ? ["+ retail premium on a small handoff"] : [];
    if (stockLimited) wholesaleNote.push(`\xB7 short handoff \u2014 deal capacity ${demandUnits}u, you had ${brought}u`);
    const mk = (outcome, units, unitsLost, heatDelta, read, consequences) => ({
      outcome,
      risks,
      ...sale(units),
      unitsLost,
      heatDelta,
      read,
      consequences: units > 0 ? [...consequences, ...wholesaleNote] : consequences
    });
    if (rng() < risks.pSting) {
      return mk(
        "Sting Attempt",
        0,
        brought,
        { street: 2, evidence: 2, identity: 2 },
        [`The buyer was wearing a wire. You walked into it at the ${choice.location.toLowerCase()}.`],
        [`- ${brought}u compromised \u2014 gone`, "+ heavy evidence created", "+ your face is in a file now"]
      );
    }
    if (rng() < risks.pInterrupt) {
      if (rng() < 0.55) {
        return mk(
          "Buyer Spooked",
          Math.round(brought * 0.3),
          0,
          { street: 1, evidence: 0, identity: 0 },
          [`${choice.buyer} got twitchy mid-handoff. Some product moved before they bolted.`],
          ["- most of the handoff unsold (back in stock)", "- buyer trust dropped", "+ small local suspicion, no evidence"]
        );
      }
      const seized = rng() < risks.pEvidence;
      if (seized) {
        return mk(
          "Product Seized",
          0,
          brought,
          { street: 1, evidence: 2, identity: 0 },
          [`The handoff got stopped at the ${choice.location.toLowerCase()} \u2014 and the package walked away in an evidence bag.`],
          [`- sale failed, ${brought}u lost`, "+ street heat", "+ branded product now links batches (signature)"]
        );
      }
      return mk(
        "Deal Interrupted",
        0,
        0,
        { street: 1, evidence: 0, identity: 0 },
        [`Security turned the corner at the wrong moment. Deal dead, but you walked with the product.`],
        ["- sale failed (stock intact)", "+ minor local suspicion"]
      );
    }
    if (rng() < risks.pIdentify) {
      const s2 = sale(brought);
      return mk(
        "Dealer Identified",
        brought,
        0,
        { street: 0, evidence: 0, identity: 2 },
        [
          `Sale went through \u2014 $${s2.revenue}. But ${choice.buyer.toLowerCase()} can put a name to your face now.`,
          loc.blurb
        ],
        ["+ full revenue", "- someone can flip on you later", "+ identity exposure"]
      );
    }
    const s = sale(brought);
    if (risks.exposure > 35) {
      return mk(
        "Clean but Tense",
        brought,
        0,
        NO_HEAT,
        [`Moved ${brought}u for $${s.revenue}. Too many eyes at the ${choice.location.toLowerCase()} \u2014 sloppier than it needed to be.`],
        ["+ full revenue", "\xB7 no heat created \u2014 this time"]
      );
    }
    return mk(
      "Clean Sale",
      brought,
      0,
      NO_HEAT,
      [`Moved ${brought}u for $${s.revenue}. Nobody looked twice. ${loc.blurb}.`],
      ["+ full revenue", "\xB7 no heat created"]
    );
  }

  // src/sim/heat.ts
  var TIER_NAMES = [
    "Unnoticed",
    "Pattern noticed",
    "Active investigation",
    "Case building",
    "Warrant"
  ];
  var TIER_THRESHOLDS = [10, 25, 50, 70];
  var clamp4 = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  function newHeat() {
    return { street: {}, evidence: 0, identity: 0, seizuresBySignature: {} };
  }
  function caseStrength(heat) {
    return Math.sqrt(heat.evidence * heat.identity);
  }
  function caseTier(heat) {
    const c = caseStrength(heat);
    let tier = 0;
    TIER_THRESHOLDS.forEach((t, i) => {
      if (c >= t) tier = i + 1;
    });
    return tier;
  }
  function signatureKey(recipe) {
    const r = ratios(recipe.amounts);
    if (!r) return "none";
    return Object.entries(r).filter(([, v]) => v > 0.02).map(([k, v]) => `${k}:${Math.round(v * 10)}`).sort().join("|") + `|${recipe.mode}`;
  }
  function applyDeal(heat, segName, delta, opts) {
    const { completed, signature, fame = 0, trace = 50, linkScale = 1 } = opts;
    const streetBefore = heat.street[segName] ?? 0;
    heat.street[segName] = clamp4(
      streetBefore + (completed ? 0.5 : 0) + delta.street * 3,
      0,
      100
    );
    let evidenceGain = 0, linkedPrior = 0, linkRate = 0;
    if (delta.evidence > 0) {
      linkRate = (0.2 + 0.6 * (trace / 100)) * linkScale;
      linkedPrior = heat.seizuresBySignature[signature] ?? 0;
      const evBefore = heat.evidence;
      heat.evidence = clamp4(heat.evidence + delta.evidence * 4 * (1 + linkRate * linkedPrior), 0, 100);
      evidenceGain = heat.evidence - evBefore;
      heat.seizuresBySignature[signature] = linkedPrior + 1;
    }
    const fameTax = completed && fame >= 8 ? 1 / 3 : 0;
    const idBefore = heat.identity;
    heat.identity = clamp4(heat.identity + delta.identity * 5 + fameTax, 0, 100);
    const idGain = heat.identity - idBefore;
    return {
      street: heat.street[segName] - streetBefore,
      evidence: evidenceGain,
      identityFromEvent: Math.max(0, idGain - fameTax),
      identityFromFame: Math.min(fameTax, idGain),
      linkedPrior,
      linkRate
    };
  }
  function applyPaperTrail(heat, amount) {
    const before = heat.identity;
    heat.identity = clamp4(heat.identity + amount, 0, 100);
    return heat.identity - before;
  }
  function cookTick(heat) {
    const decay = caseTier(heat) >= 1 ? 0.1 : 0.15;
    for (const s in heat.street) heat.street[s] = Math.max(0, heat.street[s] * (1 - decay));
  }
  function layLow(heat) {
    for (const s in heat.street) heat.street[s] = Math.max(0, heat.street[s] * 0.7);
  }
  function heatExposure(heat, segName) {
    const tier = caseTier(heat);
    return Math.min(
      25,
      (heat.street[segName] ?? 0) * 0.3 + (tier >= 2 ? 4 : 0) + (tier >= 3 ? 10 : 0)
    );
  }
  function raidCheck(heat, rng = Math.random) {
    return caseTier(heat) === 4 && rng() < 0.5;
  }
  function applyRaid(heat) {
    heat.evidence = Math.round(heat.evidence * 0.3);
    heat.identity = Math.round(heat.identity * 0.8);
    for (const s in heat.street) heat.street[s] *= 0.5;
    heat.seizuresBySignature = {};
  }

  // src/sim/brand.ts
  var DRIFT_SAME = 0.1;
  var DRIFT_FAMILY = 0.3;
  function newBrandBook() {
    return {};
  }
  function driftDistance(a, b) {
    const ra = ratios(a.amounts), rb = ratios(b.amounts);
    if (!ra || !rb) return 1;
    const keys = /* @__PURE__ */ new Set([...Object.keys(ra), ...Object.keys(rb)]);
    let l1 = 0;
    for (const k of keys) l1 += Math.abs((ra[k] ?? 0) - (rb[k] ?? 0));
    let d = l1 / 2;
    if (a.mode !== b.mode) d += 0.15;
    d += Math.abs(a.cutRatio - b.cutRatio) / 100 * 0.5;
    return Math.min(1, d);
  }
  function repMultiplier(drift) {
    return drift < DRIFT_SAME ? 1 : drift < DRIFT_FAMILY ? 0.6 : 0;
  }
  function lineageName(parent, current, anchor) {
    const rc = ratios(current.amounts) ?? {};
    const rap = ratios(anchor.amounts) ?? {};
    const diff = (k) => (rc[k] ?? 0) - (rap[k] ?? 0);
    if (current.mode === "Rushed" && anchor.mode !== "Rushed") return `Cracked ${parent}`;
    if (diff("Chalk Dust") > 0.05 || current.cutRatio - anchor.cutRatio > 10) return `Gutter ${parent}`;
    if (diff("Velvet Binder") > 0.05) return `Soft ${parent}`;
    const potency = ["Spark Base", "Glass Bloom", "Grave Salt", "Neon Spores"].reduce((a, k) => a + diff(k), 0);
    if (potency > 0.05) return `${parent} Rush`;
    return `Pale ${parent}`;
  }
  function brandAnchor(book, name) {
    const b = book[name];
    return b && !b.retired ? b.anchor : null;
  }
  function brandRep(book, name, seg) {
    const b = book[name];
    return b && !b.retired ? b.rep[seg] ?? 0 : 0;
  }
  function brandFame(book, name) {
    const b = book[name];
    return b && !b.retired ? Math.min(15, Math.floor(b.totalSales * 1.5)) : 0;
  }
  function streetName(book, name, seg) {
    const b = book[name];
    return b && !b.retired ? b.streetNames[seg] ?? null : null;
  }
  var cap2 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function shortBase(name) {
    const words = name.trim().split(/\s+/);
    if (words.length > 1) return words[words.length - 1];
    const w = words[0];
    return w.length > 6 ? cap2(w.slice(-4)) : w;
  }
  var SLANG = {
    "Connoisseurs": (b) => `The ${b}`,
    "Grinders": (b) => b.endsWith("s") ? b : `${b}ies`,
    "Wellness Crowd": (b) => `Soft ${b}`,
    "The Desperate": (b) => `Street ${b}`,
    "The Numb": (b) => `${b} Sleep`,
    "Psychonauts": (b) => `Cosmic ${b}`
  };
  var copyRecipe = (r) => ({
    amounts: { ...r.amounts },
    mode: r.mode,
    intensity: r.intensity,
    cleanliness: r.cleanliness,
    cutRatio: r.cutRatio
  });
  function recordBrandSale(book, name, seg, opts) {
    if (opts.moved <= 0) return [];
    const events = [];
    let b = book[name];
    if (!b || b.retired) {
      b = book[name] = {
        anchor: copyRecipe(opts.recipe),
        totalSales: 0,
        rep: {},
        perSegSales: {},
        streetNames: {},
        variants: {},
        retired: false
      };
    }
    const drift = driftDistance(opts.recipe, b.anchor);
    if (drift >= DRIFT_FAMILY) {
      const before = b.rep[seg] ?? 0;
      b.rep[seg] = Math.max(0, before - 8);
      if (before > 10) events.push(`Buyers noticed "${name}" isn't the same stuff. Word spreads \u2014 rep took a hit.`);
    } else {
      const styleMult = opts.size === "Bulk" ? 1 / 3 : opts.size === "Small" ? 4 / 3 : 1;
      const fitMult = opts.fit === void 0 ? 1 : 0.4 + 1.2 * Math.min(1, Math.max(0, opts.fit));
      const prestigeFloor = (opts.fit ?? 0) >= 0.75 ? 2.5 : 0;
      const base = Math.max(Math.min(6, opts.moved * 0.3), prestigeFloor) * styleMult * fitMult;
      const growth = drift >= DRIFT_SAME ? base * 0.5 : base;
      b.rep[seg] = Math.min(100, (b.rep[seg] ?? 0) + growth);
      if (drift >= DRIFT_SAME) {
        const lin = lineageName(name, opts.recipe, b.anchor);
        if (!b.variants[lin]) {
          b.variants[lin] = true;
          events.push(`Regulars can tell this isn't quite ${name}. On the street they're calling it "${lin}."`);
        }
      }
      if (opts.size === "Bulk" && b.rep[seg] > 40) {
        b.rep[seg] -= 2;
        events.push(`"${name}" is getting easy to find. Bulk moves dilute the mystique.`);
      }
    }
    b.totalSales++;
    b.perSegSales[seg] = (b.perSegSales[seg] ?? 0) + 1;
    if (b.perSegSales[seg] === 3 && !b.streetNames[seg]) {
      const slang = (SLANG[seg] ?? ((x) => x))(shortBase(name));
      b.streetNames[seg] = slang;
      events.push(`${seg} have started calling it "${slang}." They ask for it by name now.`);
    }
    if (b.totalSales === 6) {
      events.push(`Police reports are tracking a new "${name.toLowerCase()}-type" compound.`);
    }
    return events;
  }
  function burnBrand(book, name) {
    const b = book[name];
    if (!b || b.retired) return false;
    b.retired = true;
    return true;
  }

  // src/sim/clock.ts
  var DEALS_PER_DAY = 3;
  function newClock() {
    return { day: 1, dealsToday: 0 };
  }
  function rollDay(clock, heat, market) {
    clock.day++;
    clock.dealsToday = 0;
    cookTick(heat);
    tickMarket(market);
  }
  function dealTick(clock, heat, market) {
    clock.dealsToday++;
    if (clock.dealsToday >= DEALS_PER_DAY) {
      rollDay(clock, heat, market);
      return true;
    }
    return false;
  }
  function dayTick(clock, heat, market) {
    rollDay(clock, heat, market);
  }

  // src/sim/sites.ts
  var SITES = {
    "Mom's Basement": {
      buyIn: 0,
      rent: 0,
      batchCap: 45,
      stockCap: 60,
      cleanCap: 55,
      paperTrail: 0,
      blurb: "rent-free and invisible \u2014 everything's in Mom's name, and she doesn't ask about the smell"
    },
    "Rented Workshop": {
      buyIn: 250,
      rent: 35,
      batchCap: 90,
      stockCap: 150,
      cleanCap: 85,
      paperTrail: 0.05,
      blurb: "a landlord, a schedule, a neighbor who notices vans"
    },
    "Clean Suite": {
      buyIn: 1800,
      rent: 110,
      batchCap: 160,
      stockCap: 300,
      cleanCap: 100,
      paperTrail: 0.15,
      blurb: "deliveries, power bills, a lease \u2014 a fat, seizable fact with your name near it"
    }
  };
  var DEFAULT_SITE = "Mom's Basement";
  var STARTING_CASH = 300;
  var siteDailyCost = (site) => site.rent;
  function overCapacity(site, stock, batchUnits) {
    return Math.max(0, stock + batchUnits - site.stockCap);
  }
  function raidLosses(gear, stock, unitCost, cash) {
    const stockValue = Math.round(stock * unitCost);
    const gv = gearValue(gear);
    const fine = Math.max(200, Math.round(cash * 0.25));
    return { stockLost: stock, stockValue, gearValue: gv, fine, total: stockValue + gv + fine };
  }

  // src/sim/channels.ts
  var SURPLUS_CAP = 0.5;
  var QLABEL = {
    pot: "potency",
    pur: "purity",
    smooth: "smoothness",
    stab: "stability",
    addict: "addictiveness",
    tox: "toxicity"
  };
  function reqLabel(r) {
    if (r.kind === "effect-min") return `${EFFECT_AXES[r.key]} \u2265 ${r.value}`;
    return `${QLABEL[r.key]} ${r.kind === "quality-min" ? "\u2265" : "\u2264"} ${r.value}`;
  }
  function checkSpec(product, reqs) {
    const lines = reqs.map((r) => {
      const actual = r.kind === "effect-min" ? product.effects[r.key] : product.quality[r.key];
      const pass = r.kind === "quality-max" ? actual <= r.value : actual >= r.value;
      return { label: reqLabel(r), actual: Math.round(actual * 10) / 10, pass };
    });
    return { pass: lines.every((l) => l.pass), lines };
  }
  var CHANNELS = {
    "Street Crew": {
      name: "Street Crew",
      segment: "Grinders",
      payMult: 0.85,
      unlockRep: 15,
      unlockFame: 0,
      needsFamily: false,
      sizeMin: 80,
      sizeMax: 220,
      deadlineMin: 3,
      deadlineMax: 5,
      offerEveryDays: 4,
      // Redline 1: junk welcome, garbage isn't — a channel, not a disposal chute.
      // Trust relaxes the assay: a stranger's product gets checked hard (pot ≥ 50,
      // tox ≤ 55); a proven name earns slack down to the redline floor (35/75) —
      // never past it. Trust is margin: cheaper product passes the same contract.
      baseReqs: [
        // risky markets pay for potency: surplus on the axis they actually crave
        { kind: "quality-min", key: "pot", value: 50, atMaxTrust: 35, surplus: 5e-3 },
        { kind: "quality-max", key: "tox", value: 55, atMaxTrust: 75 }
      ],
      variantReqs: [
        { kind: "quality-min", key: "stab", value: 25 },
        { kind: "quality-min", key: "pot", value: 45 },
        { kind: "quality-max", key: "tox", value: 60 },
        { kind: "effect-min", key: 0, value: 35 }
        // stimulant
      ],
      risk: { visibility: 26, streetMult: 1.5, identityMult: 1.6, evidenceMult: 2 },
      cutPenalty: 0,
      dirtyRepDamage: 5,
      blurb: "they move weight fast and ask questions never \u2014 until someone's parked outside"
      // Design-lead call (2026-07-05): the Crew stays an OMNIVORE — broad acceptance is
      // its job (the fallback liquidity pool for off-spec volume). The guardrails that
      // keep it a floor, never the optimum: lowest payMult, highest evidence terms, no
      // premium surplus worth chasing. Pinned: matched channels out-earn it per unit.
    },
    "Wellness Distributor": {
      name: "Wellness Distributor",
      segment: "Wellness Crowd",
      payMult: 1.35,
      unlockRep: 30,
      unlockFame: 0,
      needsFamily: true,
      sizeMin: 50,
      sizeMax: 140,
      deadlineMin: 5,
      deadlineMax: 7,
      offerEveryDays: 4,
      baseReqs: [
        // sed ≥ 30, not 40: Grave Salt is the only sedative source and its tox shadow
        // makes sed 40 + tox ≤ 30 unsatisfiable — a spec no honest recipe can pass is
        // dead content AND a permanently locked channel (family evidence checks baseReqs).
        { kind: "effect-min", key: 3, value: 30 },
        // sedative
        // Wellness pays for distance from harm: every tox point below the ceiling and
        // smoothness point above the floor is margin (F11: within-family formulation
        // search — a cleaner Lull is a better-PAID Lull, not the same contract).
        { kind: "quality-max", key: "tox", value: 30, surplus: 0.012 },
        { kind: "quality-min", key: "pur", value: 60 },
        { kind: "quality-min", key: "smooth", value: 50, surplus: 8e-3 }
      ],
      // F12+D2: variants near the clean-sedative means — Lull passes all four on a good
      // roll, and a bad roll can genuinely fail (tox 24 det vs a 26 ceiling, band ±3).
      variantReqs: [
        { kind: "quality-min", key: "smooth", value: 56 },
        { kind: "quality-max", key: "tox", value: 26 },
        { kind: "quality-max", key: "addict", value: 35 },
        { kind: "quality-min", key: "stab", value: 45 }
      ],
      risk: { visibility: 10, streetMult: 0.5, identityMult: 1, evidenceMult: 1 },
      cutPenalty: 0.1,
      dirtyRepDamage: 20,
      blurb: "quiet, professional, and very attached to their reputation \u2014 and to yours"
    },
    "Connoisseur Circle": {
      name: "Connoisseur Circle",
      segment: "Connoisseurs",
      // F14: unlock 35/5 -> 26/3 — the apprenticeship must feel like an alternate
      // OPENING, not a delayed correction. Prestige velocity, not tuition.
      payMult: 1.8,
      unlockRep: 26,
      unlockFame: 3,
      needsFamily: true,
      // F12: boutique orders deepened (25-60 -> 30-85) - the Circle must be a business,
      // not a tip jar. Still far below Crew scale: boutique stays boutique.
      sizeMin: 30,
      sizeMax: 85,
      deadlineMin: 4,
      deadlineMax: 6,
      offerEveryDays: 4,
      // The Circle pays for surplus purity above all — 70 and 95 are different products
      // to them (F11). cutFlag product is penalized at payout: filler insults them.
      baseReqs: [
        { kind: "quality-min", key: "pur", value: 70, surplus: 0.015 },
        { kind: "quality-min", key: "smooth", value: 55, surplus: 8e-3 },
        { kind: "quality-max", key: "tox", value: 20 }
      ],
      // F12+D2: variants sit NEAR the boutique archetypes' means — fillable by good
      // product, failable by a bad roll. (eup ≥ 40 was unfillable: Halo's eup is 22.)
      variantReqs: [
        { kind: "effect-min", key: 1, value: 18 },
        // euphoria — a Halo-class blend clears it
        { kind: "quality-min", key: "pur", value: 78 },
        { kind: "quality-min", key: "smooth", value: 62 },
        { kind: "quality-min", key: "stab", value: 55 }
      ],
      risk: { visibility: 6, streetMult: 0.2, identityMult: 1.3, evidenceMult: 0.8 },
      cutPenalty: 0.2,
      dirtyRepDamage: 30,
      blurb: "small orders, absurd prices, zero forgiveness \u2014 they know exactly who you are"
    },
    "Festival Plug": {
      name: "Festival Plug",
      segment: "Psychonauts",
      // F12 un-banked this: Neon's charter is "weird niche, high upside," and without a
      // Psychonaut channel its role lane capped at retail scraps. Festival runs are big,
      // periodic, public — decent anonymity in the crowd, but product WILL be tested.
      payMult: 1.7,
      unlockRep: 25,
      unlockFame: 0,
      needsFamily: true,
      sizeMin: 50,
      sizeMax: 140,
      deadlineMin: 4,
      deadlineMax: 6,
      offerEveryDays: 4,
      baseReqs: [
        // psy ≥ 32, not 40 (F13): the family-evidence check runs against baseReqs, and
        // SoftTrip — Neon's best-EV recipe — sits at psy 33. A charter recipe that can't
        // open its own channel is a trap. The deep-end identity lives in the ≥48 variant.
        { kind: "effect-min", key: 2, value: 32 },
        // psychedelic — the whole point
        { kind: "quality-max", key: "tox", value: 25, surplus: 0.012 },
        // bad trips end plugs
        { kind: "quality-min", key: "pur", value: 50 }
      ],
      variantReqs: [
        { kind: "quality-max", key: "addict", value: 30, surplus: 0.01 },
        // the scene's ethic — and Neon's specialty
        { kind: "quality-min", key: "smooth", value: 55 },
        { kind: "effect-min", key: 2, value: 48 },
        // the deep-end order
        { kind: "quality-min", key: "stab", value: 50 }
      ],
      risk: { visibility: 18, streetMult: 1, identityMult: 0.8, evidenceMult: 1.2 },
      cutPenalty: 0.15,
      dirtyRepDamage: 15,
      blurb: "big weekends, big orders, and a crowd that assays everything \u2014 reverently"
    }
  };
  var TRUST_FULFILL = 12;
  var TRUST_MISS = 25;
  var TRUST_DIRTY = 35;
  var TRUST_AMBUSH = 10;
  var TRUST_SETTLE = 8;
  function newChannelBook() {
    const book = {};
    for (const name in CHANNELS) book[name] = { trust: 0, offer: null, active: null, nextOfferDay: 1 };
    return book;
  }
  var clamp5 = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  function channelUnlocked(def, brands) {
    let repNow = 0, fameNow = 0, familyOk = !def.needsFamily;
    for (const name in brands) {
      const b = brands[name];
      if (b.retired) continue;
      repNow = Math.max(repNow, b.rep[def.segment] ?? 0);
      fameNow = Math.max(fameNow, brandFame(brands, name));
      if (def.needsFamily && !familyOk) {
        const p = computeProduct(b.anchor, false);
        if (p && checkSpec(p, def.baseReqs).pass) familyOk = true;
      }
    }
    return {
      unlocked: repNow >= def.unlockRep && fameNow >= def.unlockFame && familyOk,
      repNow,
      fameNow,
      familyOk
    };
  }
  function rollOrder(def, trust, rng = Math.random) {
    const t = clamp5(trust / 100, 0, 1);
    const size = def.sizeMin + (def.sizeMax - def.sizeMin) * t;
    const units = Math.max(5, Math.round(size * (0.85 + 0.3 * rng())));
    const deadlineDays = def.deadlineMin + Math.floor(rng() * (def.deadlineMax - def.deadlineMin + 1));
    const resolveAt = (tt) => (r) => ({
      kind: r.kind,
      key: r.key,
      surplus: r.surplus,
      value: r.atMaxTrust === void 0 ? r.value : Math.round(r.value + (r.atMaxTrust - r.value) * tt)
    });
    const extra = def.variantReqs[Math.floor(rng() * def.variantReqs.length)];
    return {
      channel: def.name,
      segment: def.segment,
      units,
      unitPrice: Math.round(def.payMult * BASE_VALUE * 100) / 100,
      deadlineDays,
      dueDay: null,
      reqs: [...def.baseReqs, extra].map(resolveAt(t)),
      entryReqs: [...def.baseReqs, extra].map(resolveAt(0))
    };
  }
  function tickChannels(book, brands, day, rng = Math.random) {
    const events = [];
    for (const name in CHANNELS) {
      const def = CHANNELS[name];
      const st = book[name];
      if (st.active && st.active.dueDay !== null && day > st.active.dueDay) {
        st.trust = clamp5(st.trust - TRUST_MISS, 0, 100);
        events.push(`You missed the ${name}'s deadline (${st.active.units}u). Word travels \u2014 trust ${st.trust}.`);
        st.active = null;
      }
      const status = channelUnlocked(def, brands);
      if (!status.unlocked) {
        st.offer = null;
        continue;
      }
      if (day >= st.nextOfferDay) {
        const first = st.offer === null && st.trust === 0;
        st.offer = rollOrder(def, st.trust, rng);
        st.nextOfferDay = day + def.offerEveryDays;
        if (first) events.push(`Word from the ${name}: they've heard of your product. First offer is on the table.`);
      }
    }
    return events;
  }
  function acceptOrder(book, channelName, day) {
    const st = book[channelName];
    if (!st || !st.offer || st.active) return null;
    st.active = { ...st.offer, dueDay: day + st.offer.deadlineDays };
    st.offer = null;
    return st.active;
  }
  function orderPayout(product, order, def) {
    let bonus = 0;
    const lines = [];
    for (const r of order.reqs) {
      if (!r.surplus) continue;
      const actual = r.kind === "effect-min" ? product.effects[r.key] : product.quality[r.key];
      const over = r.kind === "quality-max" ? r.value - actual : actual - r.value;
      if (over > 0) {
        bonus += over * r.surplus;
        lines.push(`${reqLabel(r)} exceeded by ${over.toFixed(0)} \u2192 +${Math.round(over * r.surplus * 100)}%`);
      }
    }
    if (bonus > SURPLUS_CAP) {
      bonus = SURPLUS_CAP;
      lines.push(`(surplus capped at +${SURPLUS_CAP * 100}%)`);
    }
    if (product.cutFlag && def.cutPenalty > 0) {
      bonus -= def.cutPenalty;
      lines.push(`cut product: \u2212${Math.round(def.cutPenalty * 100)}% \u2014 filler insults them`);
    }
    return { mult: Math.max(0.5, Math.round((1 + bonus) * 100) / 100), lines };
  }
  function fulfillOrder(book, channelName, product, brands, brandName, opts = {}) {
    const { fame = 0, rng = Math.random } = opts;
    const def = CHANNELS[channelName];
    const st = book[channelName];
    if (!def || !st || !st.active) return null;
    const order = st.active;
    const spec = checkSpec(product, order.reqs);
    if (!spec.pass) {
      st.trust = clamp5(st.trust - TRUST_DIRTY, 0, 100);
      st.active = null;
      const b = brands[brandName];
      if (b && !b.retired && def.dirtyRepDamage > 0) {
        b.rep[def.segment] = Math.max(0, (b.rep[def.segment] ?? 0) - def.dirtyRepDamage);
      }
      const failed = spec.lines.filter((l) => !l.pass).map((l) => l.label).join(", ");
      return {
        outcome: "Rejected at the Door",
        pay: 0,
        unitsLost: 0,
        unitsReturned: true,
        trustDelta: -TRUST_DIRTY,
        repDamage: def.dirtyRepDamage,
        heatDelta: { street: 1, evidence: 0, identity: 0 },
        read: [
          `The ${channelName} assayed the product and handed it back. Failed: ${failed}.`,
          `They remember being insulted. Trust ${st.trust}.`
        ]
      };
    }
    const pressure = (def.risk.visibility + product.trace * 0.2 + fame) / 400;
    const pAmbush = clamp5(pressure * (order.units / 80), 0, 0.2);
    const pWatched = clamp5((def.risk.visibility + fame * 2) / 200, 0, 0.35);
    const payout = orderPayout(product, order, def);
    const pay = Math.round(order.units * order.unitPrice * payout.mult);
    if (rng() < pAmbush) {
      st.trust = clamp5(st.trust - TRUST_AMBUSH, 0, 100);
      st.active = null;
      return {
        outcome: "Handoff Ambushed",
        pay: 0,
        unitsLost: order.units,
        unitsReturned: false,
        trustDelta: -TRUST_AMBUSH,
        repDamage: 0,
        heatDelta: {
          street: 2 * def.risk.streetMult,
          evidence: 2 * def.risk.evidenceMult * (order.units / 50),
          // scales with units (#7)
          identity: 1 * def.risk.identityMult
        },
        read: [
          `The meet was burned. ${order.units}u went into an evidence locker in one photograph.`,
          `Nobody's sure who talked. The ${channelName} is spooked \u2014 trust ${st.trust}.`
        ]
      };
    }
    const settled = !checkSpec(product, order.entryReqs).pass;
    const settleRep = settled ? Math.round(def.dirtyRepDamage / 2) : 0;
    st.trust = clamp5(st.trust + (settled ? -TRUST_SETTLE : TRUST_FULFILL), 0, 100);
    st.active = null;
    if (settled && settleRep > 0) {
      const b = brands[brandName];
      if (b && !b.retired) b.rep[def.segment] = Math.max(0, (b.rep[def.segment] ?? 0) - settleRep);
    }
    const watched = rng() < pWatched;
    return {
      outcome: settled ? "Delivered \u2014 They Settled" : watched ? "Delivered \u2014 Watched" : "Delivered",
      pay,
      unitsLost: 0,
      unitsReturned: false,
      trustDelta: settled ? -TRUST_SETTLE : TRUST_FULFILL,
      repDamage: settleRep,
      heatDelta: watched ? { street: 1 * def.risk.streetMult, evidence: 0, identity: 1 * def.risk.identityMult } : { street: 0, evidence: 0, identity: 0 },
      read: settled ? [
        ...payout.lines,
        `${order.units}u delivered for $${pay.toLocaleString()}. They took it \u2014 a stranger wouldn't have.`,
        `Word gets around that the product's slipping. Trust ${st.trust}, and the street heard too.`
      ] : watched ? [`${order.units}u delivered for $${pay.toLocaleString()}. Someone clocked the handoff \u2014 a face got attached to a rumor.`] : [
        ...payout.lines,
        `${order.units}u delivered for $${pay.toLocaleString()}. Clean. This is what a relationship is for.`,
        `Trust ${st.trust} \u2014 the next order will be bigger.`
      ]
    };
  }

  // src/sim/index.ts
  var DATA = {
    ingredients: INGREDIENTS,
    segments: SEGMENTS,
    archetypes: ARCHETYPES,
    locations: LOCATIONS,
    buyers: BUYERS,
    dealSizes: DEAL_SIZES,
    sites: SITES,
    equipment: EQUIPMENT,
    channels: CHANNELS
  };
  var SIM = {
    QKEYS,
    computeProduct,
    evalSegment,
    archetypeRead,
    streetRead,
    newMarket,
    recordSale,
    shiftTrend,
    tickMarket,
    noveltyFor,
    floodPressure,
    trendTick,
    dealRisks,
    previewDeal,
    resolveDeal,
    TIER_NAMES,
    newHeat,
    applyDeal,
    cookTick,
    layLow,
    heatExposure,
    caseStrength,
    caseTier,
    raidCheck,
    applyRaid,
    signatureKey,
    newBrandBook,
    recordBrandSale,
    brandRep,
    brandFame,
    streetName,
    burnBrand,
    brandAnchor,
    driftDistance,
    repMultiplier,
    lineageName,
    DEALS_PER_DAY,
    newClock,
    dealTick,
    dayTick,
    DEFAULT_SITE,
    STARTING_CASH,
    GEAR_SLOTS,
    SLOT_LABELS,
    siteDailyCost,
    overCapacity,
    raidLosses,
    gearMods,
    gearValue,
    newFreeLoadout,
    applyPaperTrail,
    newChannelBook,
    channelUnlocked,
    tickChannels,
    acceptOrder,
    fulfillOrder,
    checkSpec,
    reqLabel,
    orderPayout
  };
  var NAMES = { generate: generateName, slang: slangLine };
  return __toCommonJS(index_exports);
})();
