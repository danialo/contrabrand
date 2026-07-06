// M3.5 — Demand Access: Channels + Standing Orders (M3.5-SPEC.md).
// A channel is an EARNED relationship with a demand source; a standing order is a
// formulation problem with business consequences. Reputation buys access; access
// creates commitments; commitments justify capability. All tuning in this file.

import { EFFECT_AXES, type QualityKey } from "./ingredients";
import { BASE_VALUE } from "./market";
import { computeProduct, type Product } from "./process";
import { brandFame, type BrandBook } from "./brand";
import type { HeatDelta } from "./exposure";

/**
 * Requirement schema — the ONLY three shapes an order can ask for (pinned test #2):
 * thresholds on quality keys and effect axes. The schema cannot express ingredients,
 * so orders are always formulation problems, never recipes. Formulate stays the verb.
 */
export type ReqKind = "quality-min" | "quality-max" | "effect-min";
export interface Requirement { kind: ReqKind; key: QualityKey | number; value: number; surplus?: number }

/** Channel-side requirement: thresholds RELAX with trust (design-lead call — trust
 *  extends credit, it doesn't add inspectors: a stranger gets assayed hard, a proven
 *  name earns slack). `value` is the trust-0 entry bar; `atMaxTrust` is what a fully
 *  trusted supplier can get away with — the redline floor trust approaches but never
 *  crosses. True "slips through the assay once" leniency is banked with fog/short-con.
 *
 *  `surplus` (F11 fix — selective upside, not universal generosity): pay bonus per
 *  point BEYOND the threshold on this axis. Meeting the floor gets you paid;
 *  exceeding what THIS buyer loves earns margin. Purity 70 and purity 95 are no
 *  longer economically identical to the Circle. */
export interface ChannelReq extends Requirement { atMaxTrust?: number }

/** Total surplus is capped — premium is a premium, not a money printer. */
export const SURPLUS_CAP = 0.5;

const QLABEL: Record<string, string> = {
  pot: "potency", pur: "purity", smooth: "smoothness",
  stab: "stability", addict: "addictiveness", tox: "toxicity",
};

export function reqLabel(r: Requirement): string {
  if (r.kind === "effect-min") return `${EFFECT_AXES[r.key as number]} ≥ ${r.value}`;
  return `${QLABEL[r.key as string]} ${r.kind === "quality-min" ? "≥" : "≤"} ${r.value}`;
}

export interface SpecLine { label: string; actual: number; pass: boolean }
export interface SpecCheck { pass: boolean; lines: SpecLine[] }

/** Checked against the ROLLED batch (pinned test #9) — variance can fail a contract,
 *  which is precision gear's economic job. */
export function checkSpec(product: Product, reqs: Requirement[]): SpecCheck {
  const lines = reqs.map(r => {
    const actual = r.kind === "effect-min"
      ? product.effects[r.key as number]
      : product.quality[r.key as QualityKey];
    const pass = r.kind === "quality-max" ? actual <= r.value : actual >= r.value;
    return { label: reqLabel(r), actual: Math.round(actual * 10) / 10, pass };
  });
  return { pass: lines.every(l => l.pass), lines };
}

export interface ChannelDef {
  name: string;
  segment: string;
  payMult: number;         // flat contract: payMult × BASE_VALUE per unit
  unlockRep: number;       // best brand's rep in this segment
  unlockFame: number;
  /** Redline 2: the channel opens only for a demonstrated product identity — some
   *  anchored brand family whose deterministic product passes baseReqs. */
  needsFamily: boolean;
  sizeMin: number; sizeMax: number;      // order units at trust 0 → 100
  deadlineMin: number; deadlineMax: number;
  offerEveryDays: number;
  baseReqs: ChannelReq[];                // the channel's identity — every order
  variantReqs: ChannelReq[];             // watch item: one extra per offer, varies
  risk: { visibility: number; streetMult: number; identityMult: number; evidenceMult: number };
  /** payout penalty when the delivered product is cut-flagged — filler insults premium buyers */
  cutPenalty: number;
  /** rep damage in the segment when you try to hand over product that fails spec */
  dirtyRepDamage: number;
  blurb: string;
}

export const CHANNELS: Record<string, ChannelDef> = {
  "Street Crew": {
    name: "Street Crew", segment: "Grinders",
    payMult: 0.85, unlockRep: 15, unlockFame: 0, needsFamily: false,
    sizeMin: 80, sizeMax: 220, deadlineMin: 3, deadlineMax: 5, offerEveryDays: 4,
    // Redline 1: junk welcome, garbage isn't — a channel, not a disposal chute.
    // Trust relaxes the assay: a stranger's product gets checked hard (pot ≥ 50,
    // tox ≤ 55); a proven name earns slack down to the redline floor (35/75) —
    // never past it. Trust is margin: cheaper product passes the same contract.
    baseReqs: [
      // risky markets pay for potency: surplus on the axis they actually crave
      { kind: "quality-min", key: "pot", value: 50, atMaxTrust: 35, surplus: 0.005 },
      { kind: "quality-max", key: "tox", value: 55, atMaxTrust: 75 },
    ],
    variantReqs: [
      { kind: "quality-min", key: "stab", value: 25 },
      { kind: "quality-min", key: "pot", value: 45 },
      { kind: "quality-max", key: "tox", value: 60 },
      { kind: "effect-min", key: 0, value: 35 }, // stimulant
    ],
    risk: { visibility: 26, streetMult: 1.5, identityMult: 1.6, evidenceMult: 2.0 },
    cutPenalty: 0,
    dirtyRepDamage: 5,
    blurb: "they move weight fast and ask questions never — until someone's parked outside",
    // Design-lead call (2026-07-05): the Crew stays an OMNIVORE — broad acceptance is
    // its job (the fallback liquidity pool for off-spec volume). The guardrails that
    // keep it a floor, never the optimum: lowest payMult, highest evidence terms, no
    // premium surplus worth chasing. Pinned: matched channels out-earn it per unit.
  },
  "Wellness Distributor": {
    name: "Wellness Distributor", segment: "Wellness Crowd",
    payMult: 1.35, unlockRep: 30, unlockFame: 0, needsFamily: true,
    sizeMin: 50, sizeMax: 140, deadlineMin: 5, deadlineMax: 7, offerEveryDays: 4,
    baseReqs: [
      // sed ≥ 30, not 40: Grave Salt is the only sedative source and its tox shadow
      // makes sed 40 + tox ≤ 30 unsatisfiable — a spec no honest recipe can pass is
      // dead content AND a permanently locked channel (family evidence checks baseReqs).
      { kind: "effect-min", key: 3, value: 30 }, // sedative
      // Wellness pays for distance from harm: every tox point below the ceiling and
      // smoothness point above the floor is margin (F11: within-family formulation
      // search — a cleaner Lull is a better-PAID Lull, not the same contract).
      { kind: "quality-max", key: "tox", value: 30, surplus: 0.012 },
      { kind: "quality-min", key: "pur", value: 60 },
      { kind: "quality-min", key: "smooth", value: 50, surplus: 0.008 },
    ],
    // F12+D2: variants near the clean-sedative means — Lull passes all four on a good
    // roll, and a bad roll can genuinely fail (tox 24 det vs a 26 ceiling, band ±3).
    variantReqs: [
      { kind: "quality-min", key: "smooth", value: 56 },
      { kind: "quality-max", key: "tox", value: 26 },
      { kind: "quality-max", key: "addict", value: 35 },
      { kind: "quality-min", key: "stab", value: 45 },
    ],
    risk: { visibility: 10, streetMult: 0.5, identityMult: 1.0, evidenceMult: 1.0 },
    cutPenalty: 0.10,
    dirtyRepDamage: 20,
    blurb: "quiet, professional, and very attached to their reputation — and to yours",
  },
  "Connoisseur Circle": {
    name: "Connoisseur Circle", segment: "Connoisseurs",
    // F14: unlock 35/5 -> 26/3 — the apprenticeship must feel like an alternate
    // OPENING, not a delayed correction. Prestige velocity, not tuition.
    payMult: 1.8, unlockRep: 26, unlockFame: 3, needsFamily: true,
    // F12: boutique orders deepened (25-60 -> 30-85) - the Circle must be a business,
    // not a tip jar. Still far below Crew scale: boutique stays boutique.
    sizeMin: 30, sizeMax: 85, deadlineMin: 4, deadlineMax: 6, offerEveryDays: 4,
    // The Circle pays for surplus purity above all — 70 and 95 are different products
    // to them (F11). cutFlag product is penalized at payout: filler insults them.
    baseReqs: [
      { kind: "quality-min", key: "pur", value: 70, surplus: 0.015 },
      { kind: "quality-min", key: "smooth", value: 55, surplus: 0.008 },
      { kind: "quality-max", key: "tox", value: 20 },
    ],
    // F12+D2: variants sit NEAR the boutique archetypes' means — fillable by good
    // product, failable by a bad roll. (eup ≥ 40 was unfillable: Halo's eup is 22.)
    variantReqs: [
      { kind: "effect-min", key: 1, value: 18 }, // euphoria — a Halo-class blend clears it
      { kind: "quality-min", key: "pur", value: 78 },
      { kind: "quality-min", key: "smooth", value: 62 },
      { kind: "quality-min", key: "stab", value: 55 },
    ],
    risk: { visibility: 6, streetMult: 0.2, identityMult: 1.3, evidenceMult: 0.8 },
    cutPenalty: 0.20,
    dirtyRepDamage: 30,
    blurb: "small orders, absurd prices, zero forgiveness — they know exactly who you are",
  },
  "Festival Plug": {
    name: "Festival Plug", segment: "Psychonauts",
    // F12 un-banked this: Neon's charter is "weird niche, high upside," and without a
    // Psychonaut channel its role lane capped at retail scraps. Festival runs are big,
    // periodic, public — decent anonymity in the crowd, but product WILL be tested.
    payMult: 1.7, unlockRep: 25, unlockFame: 0, needsFamily: true,
    sizeMin: 50, sizeMax: 140, deadlineMin: 4, deadlineMax: 6, offerEveryDays: 4,
    baseReqs: [
      // psy ≥ 32, not 40 (F13): the family-evidence check runs against baseReqs, and
      // SoftTrip — Neon's best-EV recipe — sits at psy 33. A charter recipe that can't
      // open its own channel is a trap. The deep-end identity lives in the ≥48 variant.
      { kind: "effect-min", key: 2, value: 32 }, // psychedelic — the whole point
      { kind: "quality-max", key: "tox", value: 25, surplus: 0.012 }, // bad trips end plugs
      { kind: "quality-min", key: "pur", value: 50 },
    ],
    variantReqs: [
      { kind: "quality-max", key: "addict", value: 30, surplus: 0.010 }, // the scene's ethic — and Neon's specialty
      { kind: "quality-min", key: "smooth", value: 55 },
      { kind: "effect-min", key: 2, value: 48 }, // the deep-end order
      { kind: "quality-min", key: "stab", value: 50 },
    ],
    risk: { visibility: 18, streetMult: 1.0, identityMult: 0.8, evidenceMult: 1.2 },
    cutPenalty: 0.15,
    dirtyRepDamage: 15,
    blurb: "big weekends, big orders, and a crowd that assays everything — reverently",
  },
};

// Trust: losses exceed gains (pinned test #5) — commitments are real.
export const TRUST_FULFILL = 12;
export const TRUST_MISS = 25;
export const TRUST_DIRTY = 35;
export const TRUST_AMBUSH = 10;
/** Settling: a trusted channel ACCEPTS product a stranger would refuse — but the
 *  relationship pays for it (design-lead: "settles for less, but the reputation is
 *  damaged"). Trust is spendable margin, and spending it closes the slack window. */
export const TRUST_SETTLE = 8;

export interface Order {
  channel: string;
  segment: string;
  units: number;
  unitPrice: number;
  deadlineDays: number;   // window granted at acceptance
  dueDay: number | null;  // null until accepted
  /** what THIS relationship will accept (trust-relaxed thresholds) */
  reqs: Requirement[];
  /** what a STRANGER would demand (trust-0 thresholds) — passing reqs but failing
   *  these = the channel is settling, and settling costs trust and reputation */
  entryReqs: Requirement[];
}

export interface ChannelState {
  trust: number;          // 0..100
  offer: Order | null;
  active: Order | null;
  nextOfferDay: number;
}

export type ChannelBook = Record<string, ChannelState>;

export function newChannelBook(): ChannelBook {
  const book: ChannelBook = {};
  for (const name in CHANNELS) book[name] = { trust: 0, offer: null, active: null, nextOfferDay: 1 };
  return book;
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export interface UnlockStatus {
  unlocked: boolean;
  repNow: number;
  fameNow: number;
  familyOk: boolean;
}

/** Redline 2, testable form: a channel unlocks because the player demonstrated a
 *  relevant product identity — an anchored family passing baseReqs — never merely
 *  accumulated rep. Retired (burned) brands don't count: dead names open no doors. */
export function channelUnlocked(def: ChannelDef, brands: BrandBook): UnlockStatus {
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
    repNow, fameNow, familyOk,
  };
}

/** Watch item: recurring channel identity, never identical contracts — quantity,
 *  deadline, and one extra requirement vary per roll; thresholds relax with trust
 *  (a relationship is earned slack, bounded by the redline floors). rng injectable. */
export function rollOrder(def: ChannelDef, trust: number, rng: () => number = Math.random): Order {
  const t = clamp(trust / 100, 0, 1);
  const size = def.sizeMin + (def.sizeMax - def.sizeMin) * t;
  const units = Math.max(5, Math.round(size * (0.85 + 0.3 * rng())));
  const deadlineDays = def.deadlineMin +
    Math.floor(rng() * (def.deadlineMax - def.deadlineMin + 1));
  const resolveAt = (tt: number) => (r: ChannelReq): Requirement => ({
    kind: r.kind, key: r.key, surplus: r.surplus,
    value: r.atMaxTrust === undefined ? r.value : Math.round(r.value + (r.atMaxTrust - r.value) * tt),
  });
  const extra = def.variantReqs[Math.floor(rng() * def.variantReqs.length)];
  return {
    channel: def.name, segment: def.segment, units,
    unitPrice: Math.round(def.payMult * BASE_VALUE * 100) / 100,
    deadlineDays, dueDay: null,
    reqs: [...def.baseReqs, extra].map(resolveAt(t)),
    entryReqs: [...def.baseReqs, extra].map(resolveAt(0)),
  };
}

/**
 * Advance the channel world one day: expire blown commitments (trust bleeds), and
 * refresh offers for unlocked channels. Returns flavor events for the UI.
 */
export function tickChannels(
  book: ChannelBook, brands: BrandBook, day: number, rng: () => number = Math.random,
): string[] {
  const events: string[] = [];
  for (const name in CHANNELS) {
    const def = CHANNELS[name];
    const st = book[name];
    if (st.active && st.active.dueDay !== null && day > st.active.dueDay) {
      st.trust = clamp(st.trust - TRUST_MISS, 0, 100);
      events.push(`You missed the ${name}'s deadline (${st.active.units}u). Word travels — trust ${st.trust}.`);
      st.active = null;
    }
    const status = channelUnlocked(def, brands);
    if (!status.unlocked) { st.offer = null; continue; }
    if (day >= st.nextOfferDay) {
      const first = st.offer === null && st.trust === 0;
      st.offer = rollOrder(def, st.trust, rng);
      st.nextOfferDay = day + def.offerEveryDays;
      if (first) events.push(`Word from the ${name}: they've heard of your product. First offer is on the table.`);
    }
  }
  return events;
}

/** Accept the standing offer — it becomes a commitment with a real deadline. */
export function acceptOrder(book: ChannelBook, channelName: string, day: number): Order | null {
  const st = book[channelName];
  if (!st || !st.offer || st.active) return null;
  st.active = { ...st.offer, dueDay: day + st.offer.deadlineDays };
  st.offer = null;
  return st.active;
}

/**
 * F11 fix — selective upside: pay scales with surplus on the axes THIS buyer loves.
 * Meeting the floor gets you paid; exceeding it earns margin; total capped; cut
 * product is penalized where filler insults the clientele. Legible: the lines are
 * shown on the order card and in the delivery read.
 */
export function orderPayout(product: Product, order: Order, def: ChannelDef): { mult: number; lines: string[] } {
  let bonus = 0;
  const lines: string[] = [];
  for (const r of order.reqs) {
    if (!r.surplus) continue;
    const actual = r.kind === "effect-min"
      ? product.effects[r.key as number]
      : product.quality[r.key as QualityKey];
    const over = r.kind === "quality-max" ? r.value - actual : actual - r.value;
    if (over > 0) {
      bonus += over * r.surplus;
      lines.push(`${reqLabel(r)} exceeded by ${over.toFixed(0)} → +${Math.round(over * r.surplus * 100)}%`);
    }
  }
  if (bonus > SURPLUS_CAP) { bonus = SURPLUS_CAP; lines.push(`(surplus capped at +${SURPLUS_CAP * 100}%)`); }
  if (product.cutFlag && def.cutPenalty > 0) {
    bonus -= def.cutPenalty;
    lines.push(`cut product: −${Math.round(def.cutPenalty * 100)}% — filler insults them`);
  }
  return { mult: Math.max(0.5, Math.round((1 + bonus) * 100) / 100), lines };
}

export type FulfillOutcome =
  | "Delivered" | "Delivered — Watched" | "Delivered — They Settled"
  | "Rejected at the Door" | "Handoff Ambushed";

export interface FulfillResult {
  outcome: FulfillOutcome;
  pay: number;
  unitsLost: number;      // product gone without pay (ambush)
  unitsReturned: boolean; // rejection: they refused it, you keep the stock
  trustDelta: number;
  repDamage: number;      // applied to the delivering brand in the channel's segment
  heatDelta: HeatDelta;   // consumed by applyDeal with the product's signature
  read: string[];
}

/**
 * Deliver the active order in ONE handoff (career layer spends one dealTick — pinned
 * test #7). Spec is checked against the delivered (rolled) product. Failure is a
 * choice with consequences, not a blocked button: channels assay what they buy.
 * The ambush tail risk scales with units — one big handoff is one big evidence event.
 */
export function fulfillOrder(
  book: ChannelBook, channelName: string, product: Product,
  brands: BrandBook, brandName: string,
  opts: { fame?: number; rng?: () => number } = {},
): FulfillResult | null {
  const { fame = 0, rng = Math.random } = opts;
  const def = CHANNELS[channelName];
  const st = book[channelName];
  if (!def || !st || !st.active) return null;
  const order = st.active;

  const spec = checkSpec(product, order.reqs);
  if (!spec.pass) {
    st.trust = clamp(st.trust - TRUST_DIRTY, 0, 100);
    st.active = null;
    const b = brands[brandName];
    if (b && !b.retired && def.dirtyRepDamage > 0) {
      b.rep[def.segment] = Math.max(0, (b.rep[def.segment] ?? 0) - def.dirtyRepDamage);
    }
    const failed = spec.lines.filter(l => !l.pass).map(l => l.label).join(", ");
    return {
      outcome: "Rejected at the Door", pay: 0, unitsLost: 0, unitsReturned: true,
      trustDelta: -TRUST_DIRTY, repDamage: def.dirtyRepDamage,
      heatDelta: { street: 1, evidence: 0, identity: 0 },
      read: [
        `The ${channelName} assayed the product and handed it back. Failed: ${failed}.`,
        `They remember being insulted. Trust ${st.trust}.`,
      ],
    };
  }

  // The tail risk of moving weight in one place: rare, unit-scaled, signature-linked.
  const pressure = (def.risk.visibility + product.trace * 0.2 + fame) / 400;
  const pAmbush = clamp(pressure * (order.units / 80), 0, 0.2);
  const pWatched = clamp((def.risk.visibility + fame * 2) / 200, 0, 0.35);
  const payout = orderPayout(product, order, def);
  const pay = Math.round(order.units * order.unitPrice * payout.mult);

  if (rng() < pAmbush) {
    st.trust = clamp(st.trust - TRUST_AMBUSH, 0, 100);
    st.active = null;
    return {
      outcome: "Handoff Ambushed", pay: 0, unitsLost: order.units, unitsReturned: false,
      trustDelta: -TRUST_AMBUSH, repDamage: 0,
      heatDelta: {
        street: 2 * def.risk.streetMult,
        evidence: 2 * def.risk.evidenceMult * (order.units / 50), // scales with units (#7)
        identity: 1 * def.risk.identityMult,
      },
      read: [
        `The meet was burned. ${order.units}u went into an evidence locker in one photograph.`,
        `Nobody's sure who talked. The ${channelName} is spooked — trust ${st.trust}.`,
      ],
    };
  }

  // Settling: it passes what THIS relationship accepts, but a stranger would have
  // refused it. They take it — once is credit, a habit is an insult. Trust and the
  // segment's word-of-mouth both pay, so the slack window closes as you use it.
  const settled = !checkSpec(product, order.entryReqs).pass;
  const settleRep = settled ? Math.round(def.dirtyRepDamage / 2) : 0;
  st.trust = clamp(st.trust + (settled ? -TRUST_SETTLE : TRUST_FULFILL), 0, 100);
  st.active = null;
  if (settled && settleRep > 0) {
    const b = brands[brandName];
    if (b && !b.retired) b.rep[def.segment] = Math.max(0, (b.rep[def.segment] ?? 0) - settleRep);
  }
  const watched = rng() < pWatched;
  return {
    outcome: settled ? "Delivered — They Settled" : watched ? "Delivered — Watched" : "Delivered",
    pay, unitsLost: 0, unitsReturned: false,
    trustDelta: settled ? -TRUST_SETTLE : TRUST_FULFILL,
    repDamage: settleRep,
    heatDelta: watched
      ? { street: 1 * def.risk.streetMult, evidence: 0, identity: 1 * def.risk.identityMult }
      : { street: 0, evidence: 0, identity: 0 },
    read: settled
      ? [...payout.lines, `${order.units}u delivered for $${pay.toLocaleString()}. They took it — a stranger wouldn't have.`,
         `Word gets around that the product's slipping. Trust ${st.trust}, and the street heard too.`]
      : watched
        ? [`${order.units}u delivered for $${pay.toLocaleString()}. Someone clocked the handoff — a face got attached to a rumor.`]
        : [...payout.lines, `${order.units}u delivered for $${pay.toLocaleString()}. Clean. This is what a relationship is for.`,
           `Trust ${st.trust} — the next order will be bigger.`],
  };
}
