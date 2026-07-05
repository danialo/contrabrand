// §4.6 — Deal-Level Exposure (Milestone 1, minimal set).
// Heat is accumulated pressure; exposure is immediate transaction risk. This module
// answers "how likely is THIS deal to go wrong right now?" and emits heat *deltas*
// for the future §4.7 investigation model to consume. It never accumulates anything.
//
// Design rule (same as the ingredient matrix): every location upside has a shadow.
// Exposure creates tempting tradeoffs, not constant punishment.

import type { Product } from "./process";

export interface DealLocation {
  /** exposure the venue itself adds (witnesses, patrols, cameras) */
  visibility: number;
  /** outcome shaping — which failure mode this venue skews toward (§4.6: the 3-way split) */
  interruptW: number;
  identifyW: number;
  evidenceW: number;
  /** the upside */
  volumeMult: number;
  priceMult: number;
  blurb: string;
}

export const LOCATIONS: Record<string, DealLocation> = {
  "Street Corner": {
    visibility: 30, interruptW: 1.5, identifyW: 0.6, evidenceW: 0.9,
    volumeMult: 1.3, priceMult: 0.95,
    blurb: "fast money, sloppy handoffs",
  },
  "Club Bathroom": {
    visibility: 22, interruptW: 1.1, identifyW: 1.0, evidenceW: 1.0,
    volumeMult: 1.0, priceMult: 1.1,
    blurb: "brand spreads here, but security lurks",
  },
  "Private Loft": {
    visibility: 8, interruptW: 0.5, identifyW: 1.6, evidenceW: 1.1,
    volumeMult: 0.7, priceMult: 1.25,
    blurb: "quiet handoff — but they know your face",
  },
};

export interface BuyerRead {
  risk: number;       // exposure the buyer adds
  trust: number;      // exposure the relationship removes; also shields identity
  volatility: number; // multiplies interruption (twitchy buyers blow deals)
  blurb: string;
}

export const BUYERS: Record<string, BuyerRead> = {
  "Regular":            { risk: 2,  trust: 14, volatility: 0.8, blurb: "knows the drill" },
  "New Face":           { risk: 12, trust: 4,  volatility: 1.0, blurb: "unknown quantity" },
  "Desperate Stranger": { risk: 20, trust: 0,  volatility: 1.5, blurb: "twitchy, needs it now" },
};

// Deal sizes are wholesale-shaped: Bulk is one buyer/channel taking weight to
// redistribute. You move more units NOW, but give up price control and leave a
// bigger footprint. "I can dump this, but…" is the intended feeling.
export interface DealSize {
  unitsMult: number;
  priceMult: number;    // Small earns a retail premium; Bulk eats a wholesale discount
  exposureMult: number;
  evidenceMult: number; // more product in one place = more provable
}

export const DEAL_SIZES: Record<string, DealSize> = {
  "Small":  { unitsMult: 0.45, priceMult: 1.10, exposureMult: 0.75, evidenceMult: 0.6 },
  "Normal": { unitsMult: 1.00, priceMult: 1.00, exposureMult: 1.00, evidenceMult: 1.0 },
  "Bulk":   { unitsMult: 2.20, priceMult: 0.78, exposureMult: 1.35, evidenceMult: 1.8 },
};

export type DealOutcome =
  | "Clean Sale" | "Clean but Tense" | "Buyer Spooked"
  | "Deal Interrupted" | "Product Seized" | "Dealer Identified" | "Sting Attempt";

/** Heat deltas for §4.7 to consume later. Exposure ≠ heat; exposure EVENTS generate heat. */
export interface HeatDelta { street: number; evidence: number; identity: number }

export interface DealChoice { location: string; buyer: string; size: string }

/** Additive terms behind the headline score (playtest L5: "why 63?").
 *  exposure = clamp((venue + buyer + product + fame + heat − skill − trust) × sizeMult). */
export interface ExposureParts {
  venue: number;    // the location's own visibility
  buyer: number;    // who you're handing to
  product: number;  // conspicuousness minus fame: trace, cut, toxicity
  fame: number;     // asked for by name = noticed (L3 — fame finally visible)
  heat: number;     // district heat modifier from the investigation
  skill: number;    // subtracted — your tradecraft
  trust: number;    // subtracted — the relationship's cover
  sizeMult: number; // deal-size multiplier on the whole sum
}

export interface DealRisks {
  exposure: number;   // headline 0..100 score
  parts: ExposureParts;
  pInterrupt: number; // §4.6: the three DISTINCT consequences
  pIdentify: number;
  pEvidence: number;
  pSting: number;
  conspicuousness: number;
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** §4.6: brand equity IS transaction-level exposure. fame = how known this product is. */
export function conspicuousness(product: Product, fame: number): number {
  return product.trace * 0.25 +
         (product.cutFlag ? 5 : 0) +
         (product.quality.tox >= 50 ? 5 : 0) +
         fame;
}

/** Pure, deterministic risk model — this is what the tests pin.
 *  heatMod = the §4.6 district_heat_modifier, computed by heat.ts (§4.7.5). */
export function dealRisks(product: Product, choice: DealChoice, fame = 0, skill = 12, heatMod = 0): DealRisks {
  const loc = LOCATIONS[choice.location];
  const buyer = BUYERS[choice.buyer];
  const size = DEAL_SIZES[choice.size];
  const conspic = conspicuousness(product, fame);

  const parts: ExposureParts = {
    venue: loc.visibility, buyer: buyer.risk, product: conspic - fame, fame,
    heat: heatMod, skill, trust: buyer.trust, sizeMult: size.exposureMult,
  };
  const exposure = clamp(
    (parts.venue + parts.buyer + parts.product + parts.fame + parts.heat
      - parts.skill - parts.trust) * parts.sizeMult,
    0, 100);

  // Three channels, per the doc: a cop seeing "something weird" ≠ knowing it was you
  // ≠ being able to prove it later.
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
    pSting: exposure > 90 ? (exposure - 90) / 60 : 0,
  };
}

export interface DealPreview {
  demandUnits: number;   // what this tier wants to move at this venue
  brought: number;       // what you can actually bring (stock-capped)
  unitPrice: number;     // tier/venue-adjusted price per unit
  stockLimited: boolean;
}

/** Deterministic deal projection — shown in the UI before committing, used by resolveDeal. */
export function previewDeal(
  product: Product,
  offer: { price: number; estUnits: number; stock?: number },
  choice: DealChoice,
  opts: { loyalty?: number } = {},
): DealPreview {
  const loc = LOCATIONS[choice.location];
  const size = DEAL_SIZES[choice.size];
  const connectedBuyer = choice.size === "Bulk" && (opts.loyalty ?? 0) >= 0.7;
  const demandUnits = Math.max(1, Math.round(offer.estUnits * size.unitsMult * loc.volumeMult));
  const brought = Math.max(0, Math.min(demandUnits, offer.stock ?? Infinity));
  const unitPrice = offer.price * loc.priceMult * size.priceMult * (connectedBuyer ? 0.9 : 1);
  return { demandUnits, brought, unitPrice, stockLimited: brought < demandUnits };
}

export interface DealResult {
  outcome: DealOutcome;
  risks: DealRisks;
  moved: number;
  /** units destroyed (seized/compromised) — gone forever, unlike unsold stock */
  unitsLost: number;
  revenue: number;
  marginPct: number;
  heatDelta: HeatDelta;
  read: string[];         // the post-sale narrative card
  consequences: string[]; // +/- lines
}

const NO_HEAT: HeatDelta = { street: 0, evidence: 0, identity: 0 };

/**
 * Resolve one deal. `offer` comes from evalSegment (price/estUnits for the chosen
 * segment). rng injectable for tests; sim stays pure.
 */
export function resolveDeal(
  product: Product,
  offer: { price: number; estUnits: number; stock?: number },
  choice: DealChoice,
  opts: { fame?: number; skill?: number; loyalty?: number; heatMod?: number; rng?: () => number } = {},
): DealResult {
  const { fame = 0, skill = 12, loyalty = 0, heatMod = 0, rng = Math.random } = opts;
  const loc = LOCATIONS[choice.location];
  const size = DEAL_SIZES[choice.size];
  const risks = dealRisks(product, choice, fame, skill, heatMod);

  // Bulk into a premium/loyal segment = a connected buyer who can move it quietly —
  // but now someone knows you. Harsher discount, higher identity risk.
  const connectedBuyer = choice.size === "Bulk" && loyalty >= 0.7;
  if (connectedBuyer) risks.pIdentify = Math.min(0.6, risks.pIdentify * 1.3);

  // What you BRING to the deal: demand-shaped, capped by what's left of the batch.
  const { demandUnits, brought, unitPrice, stockLimited } = previewDeal(product, offer, choice, { loyalty });
  const sale = (units: number) => ({
    moved: units,
    revenue: Math.round(units * unitPrice),
    marginPct: unitPrice > 0 ? Math.round(((unitPrice - product.unitCost) / unitPrice) * 100) : 0,
  });

  const wholesaleNote = choice.size === "Bulk"
    ? [connectedBuyer
        ? "- wholesale discount, steeper for a connected buyer — and they know you now"
        : "- wholesale discount — you gave up price control to move weight"]
    : choice.size === "Small" ? ["+ retail premium on a small handoff"] : [];
  if (stockLimited) wholesaleNote.push(`· short handoff — deal capacity ${demandUnits}u, you had ${brought}u`);

  const mk = (outcome: DealOutcome, units: number, unitsLost: number, heatDelta: HeatDelta,
              read: string[], consequences: string[]): DealResult =>
    ({ outcome, risks, ...sale(units), unitsLost, heatDelta, read,
       consequences: units > 0 ? [...consequences, ...wholesaleNote] : consequences });

  if (rng() < risks.pSting) {
    return mk("Sting Attempt", 0, brought, { street: 2, evidence: 2, identity: 2 },
      [`The buyer was wearing a wire. You walked into it at the ${choice.location.toLowerCase()}.`],
      [`- ${brought}u compromised — gone`, "+ heavy evidence created", "+ your face is in a file now"]);
  }

  if (rng() < risks.pInterrupt) {
    if (rng() < 0.55) {
      return mk("Buyer Spooked", Math.round(brought * 0.3), 0, { street: 1, evidence: 0, identity: 0 },
        [`${choice.buyer} got twitchy mid-handoff. Some product moved before they bolted.`],
        ["- most of the handoff unsold (back in stock)", "- buyer trust dropped", "+ small local suspicion, no evidence"]);
    }
    const seized = rng() < risks.pEvidence;
    if (seized) {
      return mk("Product Seized", 0, brought, { street: 1, evidence: 2, identity: 0 },
        [`The handoff got stopped at the ${choice.location.toLowerCase()} — and the package walked away in an evidence bag.`],
        [`- sale failed, ${brought}u lost`, "+ street heat", "+ branded product now links batches (signature)"]);
    }
    return mk("Deal Interrupted", 0, 0, { street: 1, evidence: 0, identity: 0 },
      [`Security turned the corner at the wrong moment. Deal dead, but you walked with the product.`],
      ["- sale failed (stock intact)", "+ minor local suspicion"]);
  }

  if (rng() < risks.pIdentify) {
    const s = sale(brought);
    return mk("Dealer Identified", brought, 0, { street: 0, evidence: 0, identity: 2 },
      [`Sale went through — $${s.revenue}. But ${choice.buyer.toLowerCase()} can put a name to your face now.`,
       loc.blurb],
      ["+ full revenue", "- someone can flip on you later", "+ identity exposure"]);
  }

  const s = sale(brought);
  if (risks.exposure > 35) {
    return mk("Clean but Tense", brought, 0, NO_HEAT,
      [`Moved ${brought}u for $${s.revenue}. Too many eyes at the ${choice.location.toLowerCase()} — sloppier than it needed to be.`],
      ["+ full revenue", "· no heat created — this time"]);
  }
  return mk("Clean Sale", brought, 0, NO_HEAT,
    [`Moved ${brought}u for $${s.revenue}. Nobody looked twice. ${loc.blurb}.`],
    ["+ full revenue", "· no heat created"]);
}
