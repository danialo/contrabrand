// Playtest S6 — the pure-chalk career. A 210-day human playtest built 100% Chalk Dust
// and "found a market for it": cosine is scale-invariant, so a do-nothing product's
// process-noise vector could point straight at a segment's preferred profile and read
// as demand. The fix: effect_fit = cosine × magnitude gate, where the gate keys on the
// RECIPE's deterministic magnitude (identity), never the rolled batch (noise).
// Core invariant: direction without magnitude is pretending noise is demand.

import { describe, expect, it } from "vitest";
import {
  EFFECT_REF, SEGMENTS, computeProduct, evalSegment, floodPressure, newMarket,
  recordSale, type Product, type Recipe,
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

const PURE_CHALK = recipe({ "Chalk Dust": 100 });
const HALO = recipe({ "Velvet Binder": 50, "Glass Bloom": 50 }, "Attended", 40, 85, 0);
// Deliberately mild but real: mostly binder, a whisper of stimulant. Magnitude ~12,
// well under EFFECT_REF — the "reduced but viable" band the gate must not kill.
const MILD = recipe({ "Velvet Binder": 80, "Spark Base": 20 }, "Attended", 40, 70, 0);

describe("S6: pure filler cannot find a market", () => {
  it("deterministic pure chalk: effectFit exactly 0 and zero units in every segment", () => {
    const p = computeProduct(PURE_CHALK, false)!;
    expect(p.effectMag).toBe(0);
    for (const seg in SEGMENTS) {
      const r = evalSegment(p, seg, newMarket());
      expect(r.effectFit).toBe(0);
      expect(r.estUnits).toBe(0);
    }
  });

  it("noisy pure chalk never sells, in any mode, however lucky the roll", () => {
    // 30 rolled batches per mode — before the gate, over half of these evals sold.
    for (const mode of ["Rushed", "Standard", "Attended"] as const) {
      for (let i = 0; i < 30; i++) {
        const p = computeProduct({ ...PURE_CHALK, mode }, true)!;
        for (const seg in SEGMENTS) {
          expect(evalSegment(p, seg, newMarket()).estUnits).toBe(0);
        }
      }
    }
  });

  it("filler cannot bypass glut: it never sells, so it never floods (noise is not identity)", () => {
    // Before the gate, each chalk batch's noise pointed a new way, so 10 straight
    // dumps into one segment still read novelty 0.90. Mirror the app's sell guard:
    // only a completed sale floods. Chalk never completes one.
    const m = newMarket();
    for (let i = 0; i < 10; i++) {
      const p = computeProduct({ ...PURE_CHALK, mode: "Rushed" }, true)!;
      const r = evalSegment(p, "The Desperate", m);
      if (r.purityOk && r.estUnits > 0) recordSale(m, "The Desperate", r.estUnits, p.effects);
    }
    expect(floodPressure(m, "The Desperate")).toBe(0);
  });

  it("flags inert product in the segment warnings", () => {
    const p = computeProduct(PURE_CHALK, false)!;
    const r = evalSegment(p, "The Desperate", newMarket());
    expect(r.warnings.join(" ")).toContain("inert");
  });
});

describe("S6: the gate is magnitude, not direction", () => {
  it("no low-magnitude product achieves meaningful effectFit, even aimed dead-on", () => {
    // Worst case for the gate: effects point EXACTLY along the segment's preferred
    // vector (cosine 1), so effectFit measures the gate alone.
    for (const segName in SEGMENTS) {
      const pref = SEGMENTS[segName].preferred;
      for (const mag of [0, 2, 5, 10]) {
        const scale = mag / Math.hypot(...pref);
        const p: Product = {
          effects: pref.map(v => v * scale), effectMag: mag,
          quality: { pot: 60, pur: 70, smooth: 50, stab: 50, addict: 20, tox: 10 },
          trace: 10, yieldMult: 1, batchUnits: 60, unitCost: 1, band: 0, cutFlag: false,
        };
        const r = evalSegment(p, segName, newMarket());
        expect(r.effectFit).toBeCloseTo(mag / EFFECT_REF, 5);
        expect(r.effectStrength).toBeCloseTo(mag / EFFECT_REF, 5);
      }
    }
  });

  it("effectFit rises monotonically with magnitude at fixed direction", () => {
    const pref = SEGMENTS["Grinders"].preferred;
    let prev = -1;
    for (const mag of [0, 5, 10, 15, 20, 40]) {
      const scale = mag / Math.hypot(...pref);
      const p: Product = {
        effects: pref.map(v => v * scale), effectMag: mag,
        quality: { pot: 60, pur: 70, smooth: 50, stab: 50, addict: 20, tox: 10 },
        trace: 10, yieldMult: 1, batchUnits: 60, unitCost: 1, band: 0, cutFlag: false,
      };
      const fit = evalSegment(p, "Grinders", newMarket()).effectFit;
      expect(fit).toBeGreaterThanOrEqual(prev);
      prev = fit;
    }
    expect(prev).toBeCloseTo(1, 9); // at magnitude ≥ REF and cosine 1, the gate costs nothing
  });
});

describe("S6: honest recipes survive the gate", () => {
  it("a weak-but-real recipe is reduced, not killed: viable in at least one segment", () => {
    const p = computeProduct(MILD, false)!;
    expect(p.effectMag).toBeGreaterThan(0);
    expect(p.effectMag).toBeLessThan(EFFECT_REF); // it IS in the gated band
    const viable = Object.keys(SEGMENTS).filter(seg => {
      const r = evalSegment(p, seg, newMarket());
      return r.purityOk && r.estUnits > 0 && r.marginPct > 0;
    });
    expect(viable.length).toBeGreaterThan(0);
  });

  it("Halo clears Connoisseurs untouched: full-strength gate, demand intact", () => {
    const p = computeProduct(HALO, false)!;
    const r = evalSegment(p, "Connoisseurs", newMarket());
    expect(r.effectStrength).toBe(1); // honest blend magnitude ~24 ≥ REF
    expect(r.purityOk).toBe(true);
    expect(r.estUnits).toBeGreaterThan(0);
    expect(r.marginPct).toBeGreaterThan(50);
  });
});
