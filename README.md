# CONTRABRAND

A production-first drug-manufacturing simulation. **Fully fictional chemistry** — invented
ingredients with gameplay traits, never synthesis logic. See [DESIGN.md](DESIGN.md).

> **The one design claim:** the game is fun because *recipe invention, branding, market
> fit, and margin are all the same system.*

## Layout

```
DESIGN.md            the design doc (v0.8) — source of truth
src/sim/             simulation core — pure TypeScript, engine-agnostic, no DOM
  ingredients.ts     Appendix A1 (all tuning lives in these data files)
  segments.ts        Appendix A2 (+ The Numb, first sandbox tuning finding)
  archetypes.ts      Appendix A4 recognition anchors
  recipe.ts          blend: ingredients+ratios → center of gravity
  process.ts         §3 knobs, modes, variance → Product
  market.ts          §2.4 segment_fit chain, saturation, trends
  naming.ts          §2.6 generated street names + slang
  exposure.ts        §4.6 deal-level exposure (M1): locations, buyer reads, resolveDeal
src/ui/              sandbox UI (vanilla JS, deliberately ugly)
tests/               A3 balance + §4.6 exposure invariants (39 tests)
```

## Run it

```bash
npm install
npm test            # A3 balance invariants (25 tests)
npm run build:sim   # rebuild src/ui/sim.bundle.js after touching src/sim/
```

Then open `src/ui/index.html` in a browser. No server needed.

## The Milestone-0 ship gate

> Can the player change ingredients/process, get a readable emergent product, sell it
> into a segment, and immediately want to tune the next batch?

Status: **provisionally passed.** Alive if testers say *"what if I stabilize this and
push it Uptown?"* — dead if they say *"I just pick the highest margin row."*

## Rules of the road

- **Tune data, not logic.** Balance lives in `src/sim/{ingredients,segments,archetypes}.ts`.
  If `npm test` breaks after a tuning pass, a *design claim* broke — that's the point.
- The UI consumes the sim only through the bundle; the sim never touches the DOM.
- Milestone order (DESIGN.md §7): M0 invention loop ✅ → hardening ✅ → M1 selling gets
  risky (§4.6 exposure, minimal) ✅ → M2 market memory/brand → M3 lab/space/crew. §4.7
  heat model stays stubbed; exposure emits heat *deltas* it will later consume.

## The Milestone-1 playable question

> Does selling a great batch create an interesting risk choice?

Selling now goes through a deal: pick **where** (Street Corner / Club Bathroom / Private
Loft), **who** (Regular / New Face / Desperate Stranger), and **how much** (Small / Normal /
Bulk). Every venue upside has a shadow — fast money risks interruption, the quiet loft
knows your face, bulk moves weight but makes evidence. Outcomes land on a post-sale result
card; heat deltas accumulate as stub counters for §4.7.
