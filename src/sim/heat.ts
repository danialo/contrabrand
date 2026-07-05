// §4.7 Heat & Investigation — M1.5 minimal consumption of the §4.6 deltas.
// Three pools, three clocks: street decays, evidence never does, identity targets.
// case_strength = √(evidence · identity): BOTH pools are required for the hammer —
// famous-but-unproven and proven-but-anonymous are both viable, deliberately.

import type { HeatDelta } from "./exposure";
import { ratios, type Recipe } from "./recipe";

export interface HeatState {
  street: Record<string, number>;              // per segment/district, 0..100, decays
  evidence: number;                            // global, 0..100, NEVER decays
  identity: number;                            // global, 0..100, barely fades
  /** seizure counts per product signature — matching signatures compound (§4.7.2) */
  seizuresBySignature: Record<string, number>;
}

export const TIER_NAMES = [
  "Unnoticed", "Pattern noticed", "Active investigation", "Case building", "Warrant",
] as const;

// Tier-4 was 80 — playtest S5: deliberate overreach peaked at case 69, so the raid
// was unfindable. 70 keeps "earned, never ambient" but puts the hammer in reach.
// (The §4.7.5 warrant clock stays banked until a playtest reads the raid as random.)
const TIER_THRESHOLDS = [10, 25, 50, 70]; // case_strength → tier 1..4

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function newHeat(): HeatState {
  return { street: {}, evidence: 0, identity: 0, seizuresBySignature: {} };
}

/** Geometric mean keeps "both required" while staying reachable (0..100). */
export function caseStrength(heat: HeatState): number {
  return Math.sqrt(heat.evidence * heat.identity);
}

export function caseTier(heat: HeatState): 0 | 1 | 2 | 3 | 4 {
  const c = caseStrength(heat);
  let tier = 0;
  TIER_THRESHOLDS.forEach((t, i) => { if (c >= t) tier = i + 1; });
  return tier as 0 | 1 | 2 | 3 | 4;
}

/**
 * A product's forensic signature — matching seizures link into one case file.
 * Derived from ingredient ratios (coarse buckets) + process mode: materially change
 * the recipe/process and the chain breaks (§4.7.2).
 */
export function signatureKey(recipe: Recipe): string {
  const r = ratios(recipe.amounts);
  if (!r) return "none";
  return Object.entries(r)
    .filter(([, v]) => v > 0.02)
    .map(([k, v]) => `${k}:${Math.round(v * 10)}`)
    .sort()
    .join("|") + `|${recipe.mode}`;
}

/** What one deal actually did to the pools — every source attributed (playtest L1). */
export interface DealHeatReport {
  street: number;           // Δ street heat in this segment
  evidence: number;         // Δ evidence, linkage bonus included
  identityFromEvent: number; // Δ identity from the deal outcome itself
  identityFromFame: number;  // Δ identity from the fame pattern tax (was silent)
  linkedPrior: number;       // seizures already on this signature before this one
  linkRate: number;          // per-prior-seizure compounding rate, 0..1
}

/**
 * Consume one deal's consequences (§4.7.3):
 * - street heat grows with deal COUNT (every completed handoff is a sighting)
 *   plus outcome deltas — the small-drip tax.
 * - evidence compounds when seizures share a signature (§4.7.2).
 * - identity grows from identified events, plus a fame pattern tax.
 * Returns a per-source report so the UI can attribute every point (playtest L1:
 * identity creeping with no visible cause reads as a bug).
 */
export function applyDeal(
  heat: HeatState,
  segName: string,
  delta: HeatDelta,
  opts: { completed: boolean; signature: string; fame?: number; trace?: number; linkScale?: number },
): DealHeatReport {
  const { completed, signature, fame = 0, trace = 50, linkScale = 1 } = opts;

  const streetBefore = heat.street[segName] ?? 0;
  heat.street[segName] = clamp(
    streetBefore + (completed ? 0.5 : 0) + delta.street * 3, 0, 100);

  let evidenceGain = 0, linkedPrior = 0, linkRate = 0;
  if (delta.evidence > 0) {
    // Linking strength scales with the product's traceability: a distinctive product's
    // seizures provably connect; generic street product barely does. (§2.1's shadow.)
    // linkScale < 1 = a family VARIANT (§2.5 drift): linked to the file, but weaker —
    // "consistent with the same source" beats "identical product" in court.
    linkRate = (0.2 + 0.6 * (trace / 100)) * linkScale;
    linkedPrior = heat.seizuresBySignature[signature] ?? 0;
    const evBefore = heat.evidence;
    heat.evidence = clamp(heat.evidence + delta.evidence * 4 * (1 + linkRate * linkedPrior), 0, 100);
    evidenceGain = heat.evidence - evBefore;
    heat.seizuresBySignature[signature] = linkedPrior + 1;
  }

  const fameTax = completed && fame >= 8 ? 1 / 3 : 0;
  const idBefore = heat.identity;
  heat.identity = clamp(heat.identity + delta.identity * 5 + fameTax, 0, 100);
  const idGain = heat.identity - idBefore;

  return {
    street: heat.street[segName] - streetBefore,
    evidence: evidenceGain,
    identityFromEvent: Math.max(0, idGain - fameTax),
    identityFromFame: Math.min(fameTax, idGain),
    linkedPrior,
    linkRate,
  };
}

/**
 * M3 — the site's paper trail: attribution surface, not suspicion. A lease, power
 * bills, deliveries don't prove product exists; they attach known product evidence
 * to a person once evidence exists — so this feeds IDENTITY, the √(e·i) partner.
 * Called only when a batch is actually cooked (earned, never ambient — this is NOT
 * part of cookTick, which fires on every rolled day including idle ones).
 * Returns the identity actually added, for the cook log's attribution line.
 */
export function applyPaperTrail(heat: HeatState, amount: number): number {
  const before = heat.identity;
  heat.identity = clamp(heat.identity + amount, 0, 100);
  return heat.identity - before;
}

/**
 * The cook clock (§4.7.4): time advances when you run a batch (or Lay Low).
 * Street heat decays (slower once the pattern is noticed); evidence never ticks down.
 */
export function cookTick(heat: HeatState): void {
  const decay = caseTier(heat) >= 1 ? 0.10 : 0.15;
  for (const s in heat.street) heat.street[s] = Math.max(0, heat.street[s] * (1 - decay));
}

/** Lay Low: a full tick of cooling with nothing produced. Evidence is untouched. */
export function layLow(heat: HeatState): void {
  for (const s in heat.street) heat.street[s] = Math.max(0, heat.street[s] * 0.70);
}

/** Extra baseline exposure a deal carries in this market at current heat (§4.7.5). */
export function heatExposure(heat: HeatState, segName: string): number {
  const tier = caseTier(heat);
  return Math.min(25,
    (heat.street[segName] ?? 0) * 0.3 + (tier >= 2 ? 4 : 0) + (tier >= 3 ? 10 : 0));
}

/** Tier-4 raid check, rolled on the cook tick. rng injectable for tests. */
export function raidCheck(heat: HeatState, rng: () => number = Math.random): boolean {
  return caseTier(heat) === 4 && rng() < 0.5;
}

/**
 * A raid is a setback, never game over (§1.5): the prosecution plays its hand.
 * Evidence drops sharply, streets cool, identity mostly sticks — they still know
 * your face. Stock/cash consequences land in the career layer (UI).
 */
export function applyRaid(heat: HeatState): void {
  heat.evidence = Math.round(heat.evidence * 0.3);
  heat.identity = Math.round(heat.identity * 0.8);
  for (const s in heat.street) heat.street[s] *= 0.5;
  heat.seizuresBySignature = {}; // the old file was spent in court — chains restart
}
