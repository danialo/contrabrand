# M4 Design Brief: The Following (Demand Creation)

*One page. Commissioned off D1 — the M3.5 exam failure: "I've only ever seen demand
fall." Defines what demand growth may touch, what it is forbidden to become, and the
first playable slice. Implementation after sign-off.*

> **Framing rule (binding): demand is created, not found.** Every demand mechanism to
> date is static or decaying — appetite constant, novelty decaying, trends resetting.
> M4 adds the one curve that can rise: people who seek YOUR product. Quality
> compounds it; addictiveness compounds it faster; and grown demand is grown
> exposure. The thesis in one line: *you don't find customers, you make them — and
> everyone you make can describe you.*

## The object: a FOLLOWING

Per brand, per segment: the people who now ask for this product by name. The demand
mirror of flood memory — flood is supply pressure that decays; following is demand
pull that **grows** on completed sales and decays only slowly (dependents don't
churn; addiction outlasts fashion — followings survive trend shifts).

**Growth per sale** feeds on units moved × product quality fit × an addiction term
that reuses the segment's own `addict` weight — so Grinders and The Numb are
farmable, Wellness barely, and **Psychonauts negatively**: hooking the one crowd
that punishes addiction shrinks the following. The data already encodes who can be
made dependent; no new knobs.

**What a following does:** adds to effective appetite for that brand in that segment
— demand that RISES over weeks of good supply. It feeds fame (asked for by name).
It does not resist glut: flooding still refuses short-term; the following raises
the ceiling, never grants immunity.

**The shadow (non-negotiable):** a following is an exposure surface. Bigger
following → faster fame (with its identity pattern tax) → and the new consequence:
**casualty events** — chance per sale scaling with toxicity × following size. A
casualty is the segment's scandal profile made real: rep crash in that segment,
street heat spike, following drop, and a case-file line ("a name came up in an ER").
Dirty product sold to a big dependent following is the most profitable and most
self-destructive posture in the game. That is the point.

**Burning the brand orphans the following.** They ask for a dead name. (Family
variants inherit a fraction — lineage is real.)

## Allowed hooks (existing numbers only)

| Touch | Existing hook |
|---|---|
| Effective appetite per brand/segment | `evalSegment` estUnits path (beside brandPull) |
| Growth per completed sale | `recordBrandSale` (already sees recipe, seg, moved) |
| Addiction term | segment `weights.addict` × product `quality.addict` |
| Fame coupling | `brandFame` (already taxed via identity) |
| Casualty events | segment `scandal` + `quality.tox` + street heat + rep |
| Slow decay / trend survival | dayTick; explicitly NOT cleared by `shiftTrend` |

## Forbidden shapes

- **Not a resource.** A following is never spent, fed, assigned, or clicked. It is a
  consequence with a number, not a pet.
- **No karma meter.** The game shows casualties and consequences; it never scores
  morality.
- **No customer agents.** Aggregate number per brand×segment — no individuals, no
  pathing, nothing managed.
- **No glut immunity.** Saturation still binds; growth raises ceilings, not floors.
- **No new panel.** Renders as one line on segment cards ("a following of ~40 asks
  for Halo here") and inside existing fame/case-file lines.

## First playable slice

Following per brand×segment: growth on sale, slow decay, appetite add, fame
coupling, casualty events. Nothing else.

**The playable question:** *do I keep my product clean and grow slowly, or crank
addictiveness and toxicity to farm a following fast — knowing every casualty burns
rep, heats the street, and points at me?*

## Success invariants (pinned before tuning)

1. **The anti-D1 pin:** sustained quality sales make demand RISE — estUnits for a
   served brand×segment is strictly higher after N weeks than on day one.
2. Addictive product grows a following faster than clean product — with the sign
   flipped for Psychonauts (per their weights).
3. The shadow scales: expected casualty cost rises monotonically with tox ×
   following size; a casualty damages rep, heat, and the following itself.
4. Glut still refuses: a maximal following cannot force a sale into a GLUTTED
   profile.
5. Burning a brand collapses its following (variants inherit ≤ half).
6. Moderate-play contract unchanged; followings survive trend shifts.

## Banked, explicitly out of slice

Following-gated channel orders (the festival plug wants this) · rival suppliers
competing for followings · fog/short-con interactions · following migration between
segments · territory anything.
