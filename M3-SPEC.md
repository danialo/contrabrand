# M3 Slice Spec — Equipment + Space

*Concrete numbers for the first playable, under M3-BRIEF.md's framing rule and the
sign-off guardrail: capability creates value; capability creates footprint. Every
number here is a starting point for play-tuning; every BEHAVIOR is a pinned test.*

## Sites (3, named tradeoffs — never levels)

| | **Mom's Basement** | **Rented Workshop** | **Clean Suite** |
|---|---|---|---|
| Buy-in | $0 | $250 | $1,800 |
| Rent / day | $0 | $35 | $110 |
| Batch cap (units/cook) | 45 | 90 | 160 |
| Stock cap (units on site) | 60 | 150 | 300 |
| Cleanliness cap (clamps the slider) | 55 | 85 | 100 |
| Paper trail (identity / cook) | 0 | +0.05 | +0.15 |
| Blurb | "nobody's name on anything — including the lease you don't have" | "a landlord, a schedule, a neighbor who notices vans" | "deliveries, power bills, a lease — a fat, seizable fact with your name near it" |

- **Rent burns on every `dayTick`** — cook days, deal days, and Lay Low days alike.
  Laying low at the Suite finally costs what §4.7.6 always said it should.
- **Paper trail** is the site's visibility hook, and it is **attribution surface, not
  suspicion** (design-lead phrasing): paper does not prove product exists; it helps
  attach known product evidence to a person once evidence exists. That is why it feeds
  the **identity** pool per cook (attributed in the cook log, M2.5b contract) — it
  enters the √(evidence × identity) model and feels slow until paired with evidence,
  then suddenly relevant. Earned (you chose the site and chose to cook), never ambient
  — idle days add nothing. *Deliberate deviation from the brief's "exposure baseline"
  hook: deal exposure belongs to the sale venue, and street pools are per-segment; a
  lab's footprint belongs in the case file.*
- **Stock cap pressures production PLANNING, not post-cook overflow** (redline,
  2026-07-05): the cook button previews `projected stock: 72 / 60 — over capacity by
  12u` and an over-capacity cook is **blocked** (no silent discard, no time spent).
  Sell down or move up — the decision happens before the cook, deliberately. This is
  the storage system folded into space per the design lead's guardrail; dedicated
  off-site stashes stay banked.
- **Moving sites** costs one `dayTick` (pack the lab) plus the new buy-in. Gear moves
  with you. Downgrading is always available — that's the setback-recovery path.

## Equipment (2 slots × 3 tiers, each with a shadow)

**Slot: heat source** — buys consistency, costs anonymity.

| | cost | batch variance (sigma ×) | trace |
|---|---|---|---|
| Scavenged Hotplate | $0 | ×1.0 | +0 |
| Lab Burner | $220 | ×0.7 | +6 |
| Precision Thermal Rig | $850 | ×0.45 | +14 |

**Slot: glassware** — buys yield, costs anonymity.

| | cost | yield × | quality | trace |
|---|---|---|---|---|
| Scrounged Jars | $0 | ×1.0 | — | +0 |
| Standard Glass | $140 | ×1.10 | — | +4 |
| Signature Column Set | $600 | ×1.22 | pur +4 | +10 |

- Trace adds are the thesis, and the causal chain matters (redline): precision gear
  produces more **consistent** product → consistent product shares a stronger forensic
  signature → stronger signatures link seizures faster. It is never "nice equipment is
  illegal evidence by itself." Halo at trace 55 hits 79 with the full rig — linkRate
  0.53 → 0.67, so the case file compounds a third faster for the same seizures.
- Sigma multiplier interacts with mode: a Precision Rig makes Rushed (σ9 → σ4) nearly
  as tight as bare-handed Standard. Gear buys back process risk — for a price the
  case file remembers.
- Equipment is **seized in a raid** (see below) and must be re-bought.

## Raid rewrite (career layer + one sim helper)

`applyRaid(heat)` keeps its heat semantics unchanged. New pure helper for the career
layer and tests:

```
raidLosses(site, gear, stock, unitValue, cash) = {
  stockLost:  all units on site,
  gearLost:   all installed equipment (replacement cost),
  fine:       max(200, 25% of cash),
}
```

Everything on site is taken — no per-site seizure percentages. Mom's Basement "loses almost
nothing" **emergently**, because a squat holds 60 cheap units and $0 of gear, not
because the raid is gentler there. You keep the site itself (the rent keeps burning
through the raid — insult to injury, and correct).

**Anti-death rule (redline):** a raid is a setback, never a hard stop. Tier-0 gear in
both slots is free ("Scavenged Hotplate", "Scrounged Jars") — after a raid the loadout
reverts to it automatically; you can always scrounge jars. Downgrading to Mom's Basement is
always available. Pinned invariant: after a full raid wipe, a minimal squat cook is
still affordable and the career can climb back.

## Sim API changes (all optional-arg, nothing existing breaks)

- `src/sim/sites.ts`, `src/sim/equipment.ts` — pure data, tuned there only (§2.3 rule).
- `computeProduct(recipe, noise, opts?: { site?, gear? })` — clamps cleanliness to the
  site cap, applies sigma/yield/quality/trace from gear, caps batchUnits at the site.
- `cookTick(heat, site?)` — adds the site's paper trail to identity (attributed).
- `siteDailyCost(site)` — rent; the career layer (UI/harness) subtracts it on dayTick.
- `raidLosses(...)` — above. Sim stays pure; cash stays in the career layer.

## UI (no new panel — the binding rule)

- Action bar: current site + rent/day + day counter (one line, existing bar).
- Cook card: gear picker as two dropdowns beside the mode picker; cleanliness slider
  shows its site clamp ("capped 55 — Mom's Basement"); batch/stock caps on the cook button.
- Case-file panel (existing): paper-trail identity shows as its own attributed line.
- Raid card (existing sale-result slot): itemized losses — stock, gear by name, fine.

## Pinned tests before tuning (the brief's 5, made concrete)

1. **Raid downside strictly increases with lab quality:** losses(Squat, no gear) <
   losses(Workshop, mid gear) < losses(Suite, full rig) for the same stock ratio.
2. **Rent makes time real:** 7 Lay Low days at the Suite cost $770; at Mom's Basement, $0.
3. **Moderate-play contract unchanged:** the existing 40-week loop, run at the
   Workshop with mid gear, still never leaves tier ≤ 1.
4. **Squat career viable end-to-end:** from $250 cash (post-raid floor), 10 days of
   squat play with free gear ends cash-positive — the recovery path is real.
5. **Shadow invariants:** gear trace adds are strictly positive above tier 1; sigma
   multipliers strictly decrease across tiers; cleanliness 100 at Mom's Basement produces
   exactly the purity of cleanliness 55; paper trail accrues only on cook, never idle.

6. **Negative criterion (redline — the S6 guard):** M3 must not change the primary
   verb from *formulate* to *upgrade*. A better site or gear improves the economics
   and risk profile of an already sensible product; it can never make a nonsensical
   product viable. Pinned: pure chalk cooked on the full rig at the Clean Suite still
   sells zero units everywhere — gear touches yield/variance/trace/quality, never
   `effectMag`.
7. **Anti-death:** tier-0 gear costs $0 in both slots; from a post-raid wipe (free
   gear, empty stock), a minimal squat cook is affordable and recovery is playable.

(Brief criterion #5 — "no new panel" — is a review checklist item on the UI diff,
not a unit test.)

## Out of slice (unchanged from brief)

Off-site storage/stashes, staff, suppliers, maintenance, market fog, multi-product
stock, and the short-con/placebo archetype (banked at S6 resolution).
