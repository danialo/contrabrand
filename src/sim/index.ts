// CONTRABRAND simulation core — engine-agnostic (DESIGN.md §8). This module is the game
// model; any UI (vanilla sandbox today, React/Godot later) consumes it unchanged.

export * from "./ingredients";
export * from "./segments";
export * from "./archetypes";
export * from "./recipe";
export * from "./process";
export * from "./market";
export * from "./naming";
export * from "./exposure";
export * from "./heat";
export * from "./brand";
export * from "./clock";

import { INGREDIENTS, QKEYS } from "./ingredients";
import { SEGMENTS } from "./segments";
import { ARCHETYPES, archetypeRead } from "./archetypes";
import { computeProduct } from "./process";
import { evalSegment, floodPressure, newMarket, noveltyFor, recordSale, shiftTrend, tickMarket } from "./market";
import { generateName, slangLine, streetRead } from "./naming";
import { BUYERS, DEAL_SIZES, LOCATIONS, dealRisks, previewDeal, resolveDeal } from "./exposure";
import {
  TIER_NAMES, applyDeal, applyRaid, caseStrength, caseTier, cookTick,
  heatExposure, layLow, newHeat, raidCheck, signatureKey,
} from "./heat";
import {
  brandAnchor, brandFame, brandRep, burnBrand, driftDistance, lineageName,
  newBrandBook, recordBrandSale, repMultiplier, streetName,
} from "./brand";
import { DEALS_PER_DAY, dayTick, dealTick, newClock } from "./clock";

// --- Compatibility shims for the vanilla sandbox UI (src/ui/app.js).
// The UI predates the TS extraction and consumes DATA/SIM/NAMES globals;
// the esbuild bundle exposes these under the CONTRABRAND global.
export const DATA = {
  ingredients: INGREDIENTS, segments: SEGMENTS, archetypes: ARCHETYPES,
  locations: LOCATIONS, buyers: BUYERS, dealSizes: DEAL_SIZES,
};
export const SIM = {
  QKEYS, computeProduct, evalSegment, archetypeRead, streetRead,
  newMarket, recordSale, shiftTrend, tickMarket, noveltyFor, floodPressure,
  dealRisks, previewDeal, resolveDeal,
  TIER_NAMES, newHeat, applyDeal, cookTick, layLow, heatExposure,
  caseStrength, caseTier, raidCheck, applyRaid, signatureKey,
  newBrandBook, recordBrandSale, brandRep, brandFame, streetName, burnBrand,
  brandAnchor, driftDistance, repMultiplier, lineageName,
  DEALS_PER_DAY, newClock, dealTick, dayTick,
};
export const NAMES = { generate: generateName, slang: slangLine };
