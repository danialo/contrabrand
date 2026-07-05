# M3 Design Brief: Physical Constraints

*One page. Defines what physical systems may touch, what they are forbidden to become,
and the first playable slice. Implementation comes after this is agreed.*

> **Framing rule (binding):** M3 makes the existing production–market–risk loop more
> *embodied*. It does not create a second management game beside it. Every physical
> object must earn its place by changing a number the sim already runs on.
>
> **Guardrail (design lead sign-off, 2026-07-05):** equipment and space *amplify*
> product-making decisions, never replace them. Better gear → consistency / yield /
> precision. Better space → capacity / cleanliness / storage. Better operation → fixed
> cost / visibility / raid loss. The thesis, physicalized:
> **capability creates value; capability creates footprint.**

## Why now (from the vertical-slice debrief)

The core loop's calculator moments are all *missing constraints*: cooking is a free
button, stock has no place, the lab has no address, and a tier-3 warning has nothing
to threaten except cash. The raid hits an abstract "you." M3's job is to give the
player something physical to build — and therefore something physical to lose.

## What physical systems MAY touch (the allowed hooks)

Each system attaches ONLY to variables that already exist:

| System | May touch | Existing hook |
|---|---|---|
| Equipment | output variance (band), yield, process-event risk, trace | `computeProduct` band/yieldMult/trace |
| Lab space | batch capacity, **stock cap**, cleanliness ceiling, site visibility, raid losses, daily cost | batchUnits cap, stock, cleanliness clamp, exposure baseline, `applyRaid`, dayTick cash burn |
| Storage *(later)* | dedicated stash sites (off-site stock a raid can't reach), stability decay | stock, `applyRaid`, quality.stab |
| Staff *(later)* | throughput, Attended-without-you, identity risk, flipping | mode access, deals/day, identity pool |
| Suppliers *(later)* | ingredient cost, availability, contamination, purchase exposure | unitCost, quality.pur, street heat |
| Maintenance *(later)* | cleanliness drift, event risk | cleanliness, batch events |

## What physical systems are FORBIDDEN to become

- **No generic levels.** Never "Lab Level 2: +20% output." Every tier is a named
  tradeoff with a shadow, like ingredients (§2.3's design rule).
- **No new currencies.** Cash and time only. No materials, no research points.
- **No worker management.** No pathing, no schedules, no morale bars. When staff
  arrives, a hire is a *risk profile with a wage*, not an agent to babysit.
- **No territory map.** Markets stay segments, not tiles.
- **No new mandatory panel.** M3 adds choices to existing screens (a lab line in the
  action bar, an equipment choice on the cook) — not a base-building screen.

## First playable slice: Equipment + Space

Staff is juicier but imports people-complexity (loyalty, betrayal, delegation, UI).
Equipment and space attach cleanly to the batch engine that already exists.

**The playable question the slice must produce:**

> Do I upgrade the lab to make better, more consistent product — knowing a better lab
> is more expensive, more traceable, and more painful to lose in a raid?

That is the Contrabrand thesis in physical form: the same investment that builds the
product builds the target.

Sketch (numbers are placeholders; tune in play):

- **3 sites** — e.g. *Squat* (free, cleanliness cap ~55, tiny batches, low visibility,
  raid loses almost nothing), *Rented Workshop* (daily rent, decent caps, medium
  visibility), *Clean Suite* (heavy rent + buy-in, full caps, big batches — and a fat,
  visible, seizable asset). Rent burns on every dayTick: laying low finally costs
  what §4.7.6 always said it should.
- **2–3 equipment tiers per slot** (heat source, glassware) — variance (band) down,
  yield up, but precision gear raises trace: well-made product is *identifiable*
  product. Equipment is seizable in a raid.
- **Raid rewrite:** `applyRaid` takes the site — you lose stock, fines, AND the
  site-dependent share of gear. Tier-3 dread becomes concrete.

## Success criteria (playtest invariants, pinned before tuning)

1. The upgrade decision is a *heat* decision, not a power-up: total raid downside
   strictly increases with lab quality.
2. Rent makes time real: an idle week at the Clean Suite visibly bleeds cash.
3. The moderate-play contract holds unchanged: modest gear + modest site still
   sustains tier ≤ 1 indefinitely.
4. A squat-based scrappy career remains viable end-to-end (setback recovery path).
5. No new panel: everything renders into the existing product card / action bar.

## Banked, explicitly out of slice

Storage, staff, suppliers, maintenance (hooks listed above); market fog (segments
shouldn't all be perfectly known — debrief finding); multi-product stock (portfolio
play the drift system wants — debrief finding). Each waits for its own brief.
