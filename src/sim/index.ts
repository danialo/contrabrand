// PURITY simulation core — engine-agnostic (DESIGN.md §8). This module is the game
// model; any UI (vanilla sandbox today, React/Godot later) consumes it unchanged.

export * from "./ingredients";
export * from "./segments";
export * from "./archetypes";
export * from "./recipe";
export * from "./process";
export * from "./market";
export * from "./naming";

import { INGREDIENTS, QKEYS } from "./ingredients";
import { SEGMENTS } from "./segments";
import { ARCHETYPES, archetypeRead } from "./archetypes";
import { computeProduct } from "./process";
import { evalSegment, newMarket, recordSale, shiftTrend } from "./market";
import { generateName, slangLine, streetRead } from "./naming";

// --- Compatibility shims for the vanilla sandbox UI (src/ui/app.js).
// The UI predates the TS extraction and consumes DATA/SIM/NAMES globals;
// the esbuild bundle exposes these under the PURITY global.
export const DATA = { ingredients: INGREDIENTS, segments: SEGMENTS, archetypes: ARCHETYPES };
export const SIM = { QKEYS, computeProduct, evalSegment, archetypeRead, streetRead, newMarket, recordSale, shiftTrend };
export const NAMES = { generate: generateName, slang: slangLine };
