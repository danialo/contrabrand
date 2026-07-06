# CONTRABRAND — Design Doc (v0.9)

> **STATUS: M3 + M3.5 (Demand Access: channels + standing orders) built · next:
> M3.5 playtest.** The M3 playtest (F1–F10, logged in local process notes) converged on one
> bottleneck — production rewards scale, diversity, and precision; demand only paid
> for cheap volume into the deepest segment — and M3.5 (`M3.5-SPEC.md`, approved
> with redlines) is the counterweight: *reputation buys access; access creates
> commitments; commitments justify capability.* Three channels earned via rep +
> fame + a proven product family; trust-gated order sizes; specs checked against
> the ROLLED batch (gear variance is contract reliability now); premium channels
> reject the cheap-volume monoculture by pinned test. 147 invariants green.
> The M3 slice (`M3-BRIEF.md` + `M3-SPEC.md`, both sign-off'd) physicalizes the thesis —
> capability creates value; capability creates footprint: 3 sites (rent burns on every
> rolled day; caps on batch/stock/cleanliness; paper-trail identity per cook), 2×3 gear
> tiers (variance/yield up, forensic trace up), raids take everything on site (loss is
> player-authored), anti-death baseline (tier-0 gear free). 126 invariants green,
> including the negative criterion: upgrade never replaces formulate (full rig cannot
> sell pure chalk — the S6 guard).
> Thesis chain implemented under 126 invariants: *invent → identity → market fit → brand
> memory → exposure → investigation → drift → adaptation.* M2.5a killed the playtest
> exploits (deals cost time, rep is volume-fair, glutted markets refuse); M2.5b made the
> sim explain itself (case-file panel, price/exposure factor breakdowns, identity
> attribution, market memory) and resolved **S5**: tier-4 threshold 80→70 — the raid is
> reachable when hunted (harness reaches it day 22); the §4.7.5 warrant clock stays
> banked until a playtest reads the raid as random. (Playtest logs are kept as local process notes, outside the repo.)
> **S6 resolved** (first external playtest, the pure-chalk career): effect_fit now gates
> on the recipe's deterministic effect magnitude (`EFFECT_REF`, §2.4) — filler + lucky
> noise can no longer read as product-market fit. S5's raid verdict came back "natural":
> warrant clock stays banked, now with a human vote behind it.
> **Resume with M3** — brief agreed in `M3-BRIEF.md`: physical constraints on the
> existing engine, first slice Equipment + Space ("a better lab is a bigger target"),
> never a parallel management game. Staff/storage/suppliers/fog are banked there.
> Re-run `npx tsx scripts/halo-arc.ts` after any sim change; `npm test` guards the rest.

*Working title. A production-first drug-manufacturing simulation.*

> **The one design claim to defend:** the game is fun because *recipe invention, branding,
> market fit, and margin are all the same system.* Everything below is in service of that.

## 1. The Thesis — why this one is different

Production/crafting drug sims (*Schedule I*, *Weedcracker*, *Drug Dealer Simulator*)
nail the tactile satisfaction of *making* something but treat quality as a single
number and let the surrounding world go inert. Everything downstream — price, heat,
customers — is disconnected from *how* you actually made the batch.

**Our core bet: product identity.** Your product is not "Meth (87%)." It's a thing with
an emergent identity — an effect profile, a quality profile, and a *signature* the market
recognizes, the cops can trace, and your own choices created. Production isn't a slot
machine that spits out a quality roll; it's a craft you master, and the mastery is legible
in the world.

If we get one thing right: **a player should be able to look at two of their own batches
and understand *why* they came out different — and immediately want to adjust the next one.**

## 1.5 Locked design decisions

| Axis | Decision | Consequence |
|------|----------|-------------|
| **Tone** | Stylized & satirical | Dark comedy, GTA-ish wink. Systems are game-y; the darkness is *played with*. Cops, customers, and the market are all fair game for satire. |
| **Structure** | Persistent career | One long game. Busts and bad batches *hurt* but you recover and grow an operation. Setback, not restart. |
| **Fidelity** | Game-y abstraction, **fully fictional chemistry** | We invent the ingredients, effects, and processes. Legibility & fun over realism. No real-world how-to. A creative unlock, not a constraint. |

**The fictional-ingredient rule:** ingredients are **fictionalized components with gameplay
traits, not synthesis logic.** Never "cocaine-like alkaloid + solvent + cutting agent."
Instead: *Spark Base* (cheap dirty stimulant), *Velvet Binder* (safety stabilizer), *Glass
Bloom* (traceable euphoria spike). The mapping to real chemistry is deliberately severed —
components carry *economic and effect traits*, never a recipe. This keeps the fantasy
readable (*Borderlands* chems, not a lab manual) and is the whole ballgame for tone *and*
content-safety.

**The permanent legibility test (locked 2026-07-05, from the M3 playtest protocol):**
player confusion is classified by the *kind of question* it produces, and every new
system must pass it before shipping.

- **Diagnosis questions = success.** The system is visible enough to reason about:
  *"Why is this dangerous now?" · "Why did this price drop?" · "Why is the case file
  linking this variant?" · "Why is rent hurting me so much?"* The player is
  interrogating the machine.
- **Permission questions = failure.** The machine failed to expose its verbs:
  *"What am I supposed to do?" · "Can I fix this?" · "Is there a way to reduce heat?"
  · "Does moving sites matter?"* The player cannot see the action space.

Good design provokes diagnosis; bad design provokes permission. This is the M2.5b
clarity contract (every number decomposes into its causes) restated from the player's
side of the glass — the numbers must explain themselves, AND the verbs must advertise
themselves.

## 2. The Three Layers

The whole design is three stacked layers. Everything else hangs off these:

1. **Ingredient vectors** — components push *multiple axes at once*, and every good
   ingredient carries a *shadow* (§2.3).
2. **Emergent drug identity** — a recipe's "center of gravity" yields an effect profile, a
   quality profile, a nearest archetype, and a **brand signature** — plus an auto-generated
   street name (§2.3, §2.6).
3. **Market fit, not raw power** — sell price is *fit to current demand*, so no drug is
   universally optimal (§2.4).

Between layers 2 and 3 sits the **process** (§3): it's how the player actually *plays* the
creation loop instead of solving a spreadsheet.

## 2.1 The Quality Profile (the spine)

Product quality is **not a scalar**. Every batch carries six independent quality stats,
0–100, *plus* a separately-derived Brand Signature:

| Stat | What it drives |
|------|----------------|
| **Potency** | Price ceiling, high-end demand, OD risk |
| **Purity** | Safety, fewer bad-batch events, premium/wealthy demand |
| **Smoothness** | The *experience* — onset/comedown; drives loyalty & word-of-mouth |
| **Stability** | Batch-to-batch consistency; drift tolerance (§2.5); shelf life |
| **Addictiveness** | Repeat-purchase rate (↑ revenue) **and** heat/scandal (↓ trust) — a temptation stat |
| **Toxicity** | OD/bad-batch risk — **not just a punishment; an economic temptation (§2.2)** |

### Brand Signature — a *derived* identity, not a rolled stat

Signature is computed from the drug's whole identity, not diced per batch:

```
brand_signature = f(rarity, distinctiveness, player_naming, market_history)
```

The load-bearing double-edged mechanic:

- **Upside:** a strong, stable signature builds *brand*. Customers ask for it by name, pay
  a premium, stay loyal.
- **Downside:** it's forensically **traceable**. Law enforcement links seized batches to
  each other and to you. The more distinctive and consistent, the longer the paper trail.

Central tension of the whole game: **standardize for brand, or vary to stay untraceable —
you can't max both.**

## 2.2 The temptation stats (the ugly economy)

The design's moral/economic engine. Some stats are **not simply "bad."** They pay you now
and cost you later, and the *systems* judge the player — never a tutorial pop-up.

- **Toxicity** — high toxicity often *raises short-term margin* (cheap toxic ingredients
  are cheap, and desperate markets don't care). But it drives OD incidents, scandal, bodies
  the cops notice, and brand collapse. **Low toxicity is a long-term brand investment.**
- **Addictiveness** — juices repeat-purchase revenue, but attracts heat and eventually
  scandal that torches trust in premium markets.
- **Cut ratio** (§3.3) — filler is free money per unit, until reputation and safety crater.

The player can become a ruthless street poisoner or a premium underground chemist. Both are
*valid strategies the systems reward differently* — that's the point.

## 2.3 The Ingredient Matrix (the generative core) ★

**No fixed drug list.** There is a set of **ingredients**, each a vector, and *drugs are
emergent* from how you combine them. Real drugs aren't hardcoded — they're *discoverable
points* in this space. The player's core creative act is **inventing a recipe**, letting the
world name it, branding it. This one system is the **drug designer**, the **signature/brand**
mechanic, the **notebook progression**, and the **cost→margin economy** at once.

### Ingredient schema

```ts
Ingredient {
  name: string
  role: "base" | "reagent" | "binder" | "cut"

  cost: number          // per unit
  availability: number  // rare → pricier, spikier supply
  legalityHeat: number  // buying lots of this flags you
  traceability: number  // how strongly it stamps a forensic signature

  effects: {            // the felt profile → who wants it (−100..100)
    stimulant: number
    euphoria: number
    psychedelic: number
    sedative: number
  }

  quality: {            // contribution to the Quality Profile (§2.1), +/-
    potency: number
    purity: number
    smoothness: number
    stability: number
    addictiveness: number
    toxicity: number
  }

  marketTags: string[]  // "party", "street", "boutique", "wellness"…

  synergies: { [ingredient: string]: number }  // combos that punch above cost
  clashes:   { [ingredient: string]: number }  // combos that curdle
}
```

### Every good ingredient carries a shadow

The design rule that creates real decisions: **no ingredient is "just good."** Each strong
upside is stapled to a downside.

```
Glass Bloom
  + euphoria   + potency   + brand distinctiveness
  − expensive  − traceable  − unstable if overused
```

### How a recipe becomes a drug (emergent identity — layer 2)

A recipe is **ingredients + ratios + process (§3)**. Everything else is its *center of gravity*:

```
Effect Profile   = weighted average of ingredient effect vectors
Quality Profile  = weighted average of the six quality stats (then modified by process, §3)
Archetype        = nearest recognition anchor — a *world-facing* read, NOT a target (§4.5)
Brand Signature  = f(rarity, distinctiveness, player_naming, market_history)
Street Name      = auto-generated from the above (§2.6), player-overridable

unit_cost        = Σ(ingredient.cost · qty) + process_cost + heat_premium
```

The player never picks "make cocaine." They make something like:

```
Stimulant 72   Euphoria 61   Sedative 4   Psychedelic 11
Potency 68     Purity 52     Toxicity 34  Traceability 48
→ Street read: "bright stimulant/euphoric — a 'party upper'"
→ Known analog: near Chromite/Fizzlewhip boundary
→ Proposed name: "Glassrush"   [Accept / Edit brand / Mark experimental]
```

**The player discovers the category through play.** That's the magic.

### Why it doesn't collapse into one god-recipe

Four forces pull against each other so there's *no solved answer*:

1. **Cheap ⇄ dirty** — cheap ingredients carry toxicity/instability/low purity.
2. **Hot effect ⇄ saturation** — chase a trend and so does everyone; demand for that
   profile decays as the market floods (§2.4).
3. **Potency ⇄ danger** — cranking potency raises toxicity/OD risk → bodies, heat.
4. **Signature ⇄ traceability** — a distinctive recipe earns brand premium but is
   forensically linkable. Your best-seller is your biggest liability.

### Worked example — two recipes, same effect-space

*(illustrative)*

| | **"Gutter" (cheap & dirty)** | **"Halo" (premium craft)** |
|---|---|---|
| Base | Spark Base (cheap, high stim, toxic) | Glass Bloom (pricey, euphoric, potent) |
| Binder/cut | Chalk Dust (nasty filler) | Velvet Binder (stabilizer) |
| unit_cost | **$4** | **$19** |
| potency / purity / toxicity | 70 / 30 / **high** | 85 / 90 / low |
| Best buyer | Grinders / Desperate | Connoisseurs |
| **margin** | **$8 (67%)** | **$27 (59%)** |
| catch | OD events, bad rep, cops notice bodies | high capital, rare input, strong signature = traceable |

Both viable, for different players and moments. That's the matrix working. A third player
lands *between* them and invents something nobody's named.

### Discovery & the "real drugs" answer

- Players start with a few ingredients and **discover recipes** by experimenting (this IS
  the Lab Notebook, §5). Hit a novel *stable* combo → the world names it → it's your brand.
- We **seed known archetypes as coordinates to rediscover** (the coke-like, the downer, the
  psychedelic) so the world feels grounded without a hardcoded list or any real synthesis.
- New ingredients = infinite content, zero new systems.

## 2.4 The Market & Demand Model (market fit, not raw power — layer 3)

Sell price is **fit to current demand**, not raw power. The market is a set of **customer
segments** (who manifest geographically as **districts**), and each is modeled as three
distinct things — never collapsed into a "vibe":

| Layer | Meaning | Mechanic |
|-------|---------|----------|
| **Needs** | why they buy at all — the effect they're seeking | `effect_fit` |
| **Preferences** | what they reward with price/loyalty when needs are met | `quality_fit` (weight vector) |
| **Requirements** | non-negotiables; failing one means NO sale at any price | `purity_floor`, toxicity cliff |

A drug's value is *entirely relative to whose needs it serves, where, right now* — and
**nothing guarantees a buyer.** A product that meets no segment's requirements dies unsold.
That is a valid, intended outcome: the market owes the player nothing. (Corollary for us as
designers: a segment gets added when a plausible unserved *need* exists in the world — as
with The Numb — never to guarantee some product a home.)

### Segments / districts (satirical demand sources)

| Segment / district | Craves | Price sensitivity | Loyalty | Cares about purity/tox? | Volume | Heat |
|--------------------|--------|-------------------|---------|-------------------------|--------|------|
| **Connoisseurs** (Uptown) | clean, high-potency, distinctive | low (will pay) | **high** | **very** | small | low |
| **Grinders** (gig/college) | cheap stimulant + euphoria | **high** | low | barely | **large** | med |
| **Wellness Crowd** (suburb) | smooth sedation, "clean" | medium | medium | high | medium | low |
| **The Desperate** (burnout) | potency at any cost | very high | none | **not at all** | medium | **high** |
| **The Numb** (numb-out) | sedation + potency | very high | low | barely | medium | **high** |

*(The Numb was added when the Milestone-0 sandbox surfaced the "Gravemilk hole": dirty
downers had big margins and zero buyers. The Desperate stays potency-at-any-cost rather
than absorbing every ugly market need — the sandbox's first tuning finding doing its job.)*

Add a segment → you've added a market without touching any other system.

### Segment fit — one interpretable chain (not one black-box score)

`profile_match` was quietly doing six jobs. Split it: demand is a **chain of legible
modifiers**, each answering exactly *one* question. Never let one formula answer more.

```
segment_fit(drug, seg) =
    effect_fit     // "does this feel like what they want?"  cosine(drug.effects, seg.preferred_effects)
                   //   × magnitude gate (S6): clamp(|recipe effects| / EFFECT_REF, 0, 1) —
                   //   direction without magnitude is pretending noise is demand. The gate
                   //   keys on the recipe's DETERMINISTIC magnitude, never the rolled batch:
                   //   identity is the recipe; process noise is variance, not identity.
  · quality_fit    // "does it meet their standards?"        Σ seg.quality_weights · drug.quality
  · risk_fit       // "do they tolerate the danger?"         soft cliff on toxicity (below)
  · price_fit      // "can/will they pay?"                   f(unit_price, seg.elasticity)
  · brand_fit      // "do they trust/recognize it?"          f(signature_rep, seg.loyalty)
  · novelty_fit    // "is this profile fresh…                decays with familiarity
  · saturation_fit //  …or flooded?"                         falls as matching supply rises

segment_demand(drug, seg) = segment_fit(drug, seg) · seg.appetite

sell_price(drug, seg) =
    base_market_value
  · effect_fit · quality_fit · potency_mod · brand_fit · novelty_fit · scarcity_mod
  − scandal_penalty − saturation_penalty
```

**`risk_fit` is a soft cliff, not a linear penalty** — segments don't mildly dislike
toxicity, they *flee* past a threshold:

```
risk_fit = 1 − sigmoid((toxicity − seg.tox_threshold) / seg.tox_softness)

                tox_threshold  tox_softness   → behavior at toxicity 45
  Connoisseurs        20            6            hard no
  Grinders            55           15            acceptable
  The Desperate       90           25            barely cares
```

This pulls "the Desperate tolerate poison; Connoisseurs won't touch it" **out** of a fuzzy
`risk_tolerance: 0.95` and makes it explicit and tunable. Likewise **`quality_fit` uses a
per-segment quality-*weight* vector** (Connoisseurs weight purity/smoothness high and
toxicity strongly negative; the Desperate weight potency high and barely price purity) — so
the model *directly* expresses the §2.4 claim: **there is no "good drug," only products that
meet a segment's needs, match its preferences, and clear its requirements.** Full schema in
Appendix A2.

### Saturation & novelty decay — why hot profiles cool off

Each segment has finite appetite per window, and it **remembers what flooded in, per
profile**: recent supply is stored as effect-profiles with volume weights, and a product's
novelty is computed against that memory (similarity² × weight). Your glut craters products
*like* yours; an unrelated line in the same segment stays fresh — but near-identical
tweaks still compete, so there's no dodging saturation with cosmetic recipe changes.
The clearing price sags with novelty, then recovers as the market digests (the cook
clock). Chase the trend and you race everyone to the bottom; find an *underserved*
profile and you print money until others notice.

## 2.5 Recipe Drift & Tolerances (the killer mechanic)

A recipe isn't a guaranteed item — it's a **reproducible process with tolerances.** The
notebook records a *target with a band*, and each recipe has a tolerance window:

```
Recipe: "Halo"
  Spark Base    35–45%
  Velvet Binder 20–30%
  Glass Bloom   10–15%
  Neutral Bulk  remainder
```

Stay inside tolerance → the batch is recognizably **Halo** (brand consistency). Drift too
far → it *mutates into a new named product*:

```
Halo → Pale Halo → Static Halo → [new unnamed product]
```

This one mechanic gives us, nearly for free:

- **Brand consistency** & premium-recipe protection
- **Quality variance** & batch scandals ("Cracked Halo" got someone hurt)
- **Counterfeit mechanics** (rivals approximate your Halo → "Faux Halo")
- **Player-authored product evolution** — the notebook becomes a *genealogy*

```
Original: Halo
  Cheaper variant:   Gutter Halo
  Safer variant:     Soft Halo
  Stronger variant:  Halo Rush
  Botched batch:     Cracked Halo
  Counterfeit:       Faux Halo
```

## 2.6 The Naming System (the world names your drug)

**Default: the system generates a street name; the player may override.** The system names
the drug based on **what the world would call it, not what the lab would call it.** Three
distinct names coexist:

```
Generated Name : what the system proposes        ("Glassrush")
Brand Name     : what the player calls it         ("Halo")
Street Name    : what the market calls it over time ("Angel Zip")
[Police Name]  : how law enforcement tracks it     ("Blue Halo Variant")
```

You can *try* to brand something "Halo," but if it's cheap and toxic the street may start
calling it "Bad Halo" or "Grave Halo." That's brand-reputation feedback **without a pop-up.**

### Name generation — a weighted grammar (not pure random)

Names are assembled from token pools, biased by the drug's identity:

```
Name Pool  = dominant-ingredient tokens + secondary-ingredient tokens
           + effect tokens + quality tokens + danger tokens
           + district-slang tokens + lineage tokens
Name Pattern = [modifier][root] | [root][suffix]
             | [ingredient image]+[effect image] | [street adj]+[archetype noun]
             | [lineage modifier]+[parent brand]
```

**Ingredient-derived roots** (each ingredient contributes imagery/slang tokens):

```
Spark Base    → spark, zip, volt, bright, rush
Velvet Binder → velvet, silk, hush, soft, glide
Glass Bloom   → glass, bloom, prism, shine, halo
Grave Salt    → grave, bone, ash, dusk, sink
Neon Spores   → neon, spore, fuzz, dream, color
Chalk Dust    → chalk, dust, pale, cut, powder
```

**Effect/quality bias the *style*** — so the *same ingredients* name differently by quality:

```
Spark Base + Glass Bloom + Velvet Binder
  high purity, low toxicity → Halo Rush · Prism Velvet · Brightline · Glass Verve
  low purity, high toxicity → Glassbite · Static Bloom · Shatterzip · Bad Halo
```

**Market slang mutation** — districts rename things, giving cultural texture: lab output
"Halo Rush" becomes *Halo* (club), *Rushies* (college), *White Flash* (poor district),
*Prism* (luxury), *HR-variant stimulant* (police reports).

**Lineage inheritance** — modifying an existing drug inherits its name (§2.5), so the
notebook reads as a family tree.

### Where naming stops being cosmetic

```
Batch Result
  Generated street read: "Glassrush"    Known archetype: near Chromite
  Dominant traits: stimulant, euphoric, unstable
  Cost $14/unit · Expected sell $31/unit · Margin 54%
  [ Accept name ] [ Edit brand ] [ Mark experimental ]

…after selling:
  Club buyers shortened "Glassrush" to "Rush."
  Two dealers now ask for "Rush" by name.
  Police reports are tracking a new "glass stimulant."
```

## 3. Production & Batch Process (the missing middle) ★

Without this layer the game is just *pick ingredients → see margin → sell* — good as a
prototype, thin as a game. Process is the **missing middle**:

```
Pick ingredients → choose process → manage batch risk → emergent result → name/brand/sell
```

### §3.1 Purpose

Process turns a *theoretical recipe* into a *variable batch*. It is the player's main control
surface for yield, consistency, safety, and **production heat**. Critically, it answers the
key fork: **how much does player skill shape the final product *after* the recipe is chosen?**
(Not a full cooking minigame yet — a batch pipeline with controllable parameters.)

### §3.2 Batch stages

Every product runs the same pipeline, and each stage modifies the *same* core stats
(potency, purity, stability, toxicity, yield, traceability, heat, time) — keeping process
unified with the matrix rather than a bolt-on system:

```
Source → Prep → Process → Stabilize/Cut → Package → Test → Log(notebook) → Distribute
```

### §3.3 Process parameters (abstract fictional knobs)

Each knob is a tradeoff, never a free win:

| Knob | + | − |
|------|---|---|
| **Intensity** | potency, yield speed | stability, +toxicity risk, +bad-batch chance |
| **Duration** | purity, stability | time, opportunity cost, +heat exposure |
| **Cleanliness** | purity, premium appeal | cost, slower throughput |
| **Precision** | hits target tolerance (§2.5) | needs skill/attention |
| **Cut Ratio** | yield, short-term margin | −potency, −trust, +scandal risk |
| **Stabilization** | safety, shelf life | cost, sometimes dulls effect |
| **Packaging** | brand, connoisseur appeal | +traceability, +heat if distinctive |

Process is where the player decides whether *this* batch is cheap street volume, boutique
premium, risky trend-chasing, or long-term brand building.

### §3.4 Production modes (a player-role choice, not a system toggle)

The set-and-forget vs. active-tending question is resolved as **three modes**, letting
different builds emerge:

| Mode | Feel | Fits |
|------|------|------|
| **Rushed** | fast, cheap, volatile | emergencies, desperate markets, volume grinders |
| **Standard** | moderate time, predictable | the default workhorse; delegable to crew |
| **Attended** | needs player attention/skilled staff, allows mid-batch correction, higher ceiling | premium & experimental products |

A street-volume player runs many Rushed batches; a premium player runs few Attended ones; a
network boss delegates Standard batches and personally attends only high-value experiments.

### §3.5 Batch events (where tending earns its keep)

During production the game throws abstract events; the player picks a response, and every
response preserves the moral/economic tension:

```
Events: temperature drift · impurity bloom · ingredient separation · yield collapse ·
        contamination warning · unexpected potency spike · signature marker detected

Impurity Bloom
  A) Filter it     − yield        + purity + trust
  B) Stabilize it  − cost − time  + safety
  C) Push through  + yield        − purity + toxicity + scandal risk
```

That's gameplay — the same greed-vs-trust fork as the macro economy, at batch scale.

### §3.6 Output variance (recipe target vs. actual batch)

The batch is **not an exact result** — the recipe defines the *target*, the process
determines how tightly you hit it:

```
Good process   = narrow variance      Rushed process   = high variance
Bad process    = wide variance        Attended process = player can correct variance

Halo Recipe v1
  Expected:  Stim 68–74 · Euph 52–61 · Purity 48–58 · Toxicity 22–36
  Last batch: Stim 71 · Euph 55 · Purity 51 · Toxicity 31 · Yield 84 units
```

This is what makes a recipe feel *real*: a reproducible process with tolerances, not a
guaranteed item — and it's the mechanical basis for drift (§2.5).

### §3.7 Equipment & staff hooks (left ready, not yet specced)

Process is built so later progression attaches naturally:

```
Equipment modifies constraints:  better mixer (+stability, +batch size) ·
  cleaner workspace (+purity, −contamination events) · packaging station (+brand,
  +traceability if overused) · cheap burner (−setup cost, +volatility)

Staff modifies attention:  novice cook (cheap, mistake-prone) · careful technician
  (+purity/stability) · volume runner (+yield/speed) · artist chemist (+novelty/signature,
  +traceability)
```

### Why process comes before law enforcement

Heat needs something concrete to measure. Until production exists, law enforcement is
abstract mush. Process gives heat its inputs:

```
ingredient source heat + production heat + distribution heat + toxicity/scandal heat
  + signature traceability + market-segment exposure + rival snitching
```

→ *Rushed dirty batch sold to the Desperate* = high volume, high incident risk, street-heat
spike. *Premium distinctive drug sold to Connoisseurs* = low incident risk, high
traceability, **investigation** risk if the signature repeats. Far better than a generic
wanted meter — and it's why LE is specced *after* this.

## 4. Materials, the Lab, and Hazards

**Sourcing feeds cost + heat.** Ingredients vary in availability and `legalityHeat`; buying
in bulk flags you. Substitutions (can't get X? use Y) change yield, signature, and heat —
sourcing is a mini risk-game feeding *into* production, not a separate errand.

**The lab as a space you build.**
- Utilities are detectable — **power spikes** and **smell/heat signature** mean a bigger,
  greedier operation is louder.
- **Ventilation, contamination, maintenance** — equipment degrades; residue builds;
  cross-contamination bleeds one product's signature into another. A clean lab is a real
  competitive advantage.
- **Hazards as real failure states** — fire, toxic exposure, explosion; probability rises
  with sloppiness and greed (pushing Intensity/yield past safe limits).
- **Multiple sites** later — distribute risk vs. eat logistics overhead.

## 4.5 Ingredients & archetype seeds (fictional, matrix-driven)

Per §2.3 there is **no fixed drug list**. What we author is a **starter ingredient set**
(each with its shadow) and a few **archetype coordinates** to rediscover.

**Starter ingredients:**

| Ingredient | Role | Trait | The shadow |
|-----------|------|-------|-----------|
| **Spark Base** | base | stimulant vector, common, cheap | dirty, high toxicity, high street demand |
| **Velvet Binder** | binder | safety/purity stabilizer, mid-cost | lowers volatility but can dull effect |
| **Glass Bloom** | base | euphoria spike, distinctive | rare, expensive, very traceable, unstable if overused |
| **Grave Salt** | base | sedation vector, cheap | dangerous, high overdose risk |
| **Neon Spores** | base | psychedelic vector, low addiction, high novelty | volatile profile, niche demand |
| **Chalk Dust** | cut | bulk filler, dirt cheap | reduces quality, increases scandal risk |

**Six archetype anchors to rediscover** (emergent, not menu items). Four covers the
prototype, but we design the *space* around six anchors so the topology isn't overweighted
toward party/stimulant products — the last two name the dirty-sedative and clean-boutique
corners:

| Nickname | Roughly | Leans on | Satirizes |
|----------|---------|----------|-----------|
| **Chromite** | stimulant + euphoria, high price, high heat | Glass Bloom + Spark Base | brand snobs, loyal high-end |
| **Lull** | sedative + smoothness, steady demand, scandal-prone | Grave Salt + Velvet Binder | "self-care" wellness posers |
| **Verve** | stimulant + purity, premium productivity drug | Spark Base + heavy stabilization | corporate/gig productivity culture |
| **Fizzlewhip** | euphoria + psychedelia, trend-sensitive party drug | Neon Spores + Glass Bloom | disposable party-trend chasers |
| **Gravemilk** | sedative + toxicity + cheap — the ugly street downer | Grave Salt + Chalk Dust | low-end desperation, high scandal/heat |
| **Silkline** | smoothness + purity + low potency — boutique wellness crossover | Velvet Binder + Glass Bloom | low-volume, high-trust, low-excitement luxury |

Naming/lore is the **satire surface** (news chyron: *"Is LULL in YOUR child's self-care
routine?"*).

### Archetypes are recognition anchors, not recipes ★

The hard rule: **archetypes are the world's way of saying "this belongs to a family," not
the player's way of picking a target from a menu.** If the UI shows `Nearest archetype:
Chromite, 84%` on batch one, players treat archetypes as recipes to solve and the discovery
game dies. So archetypes are *hidden recognition anchors* whose precision **unlocks through
play**.

```ts
Archetype {
  name
  effect_anchor: number[]      // fixed anchor in effect space
  quality_anchor: number[]     // and in quality space
  public_label: string         // vague street read shown early ("bright upper")
  hidden_until_discovered: bool
  satire_surface: string
}

// Effect similarity is DIRECTION-primary: family identity is "what kind of drug is
// this" (the vector's direction); strength is a variant trait, not a different family.
// A weak psychedelic is still a psychedelic. (Playtest finding: pure euclidean let the
// mild central anchor swallow anything diluted — 10% binder flipped a clear Fizzlewhip
// into Silkline.)
direction_dist     = (1 − cosine(drug.effects, archetype.effect_anchor)) / 2
magnitude_dist     = normalized_euclidean(drug.effects, archetype.effect_anchor)
effect_distance    = 0.65 · direction_dist + 0.35 · magnitude_dist
quality_distance   = normalized_euclidean(drug.quality, archetype.quality_anchor)
archetype_distance = 0.70 · effect_distance + 0.30 · quality_distance
```

Effect weighted over quality (0.70/0.30) keeps "Gutter Chromite" and "Halo Chromite" in the
*same family* (variants) rather than unrelated drugs, while still letting quality distinguish
them — enabling the lineage names from §2.5 (Gutter/Halo/Cracked/False Chromite). Anchor
coordinates: **Appendix A4**.

**Recognition precision unlocks in four UI layers** (via experimentation, market feedback,
or notebook skill) — so the player discovers the map without the UI spoiling the coordinates:

| Layer | Example | When |
|-------|---------|------|
| 1 · **Street read** | "bright upper", "dirty downer", "soft wellness sedative" | immediately |
| 2 · **Boundary language** | "near the party-upper family", "crossing into psychedelic territory" | some exposure |
| 3 · **Archetype hint** | "Chromite-like", "Lull-adjacent" | repeated production |
| 4 · **Notebook classification** | "Chromite family · 0.18 from known anchor" | mastery / notebook skill |

## 4.6 Deal-Level Exposure ★

**Heat is accumulated pressure; exposure is immediate transaction risk.** They are different
mechanics and must not be one meter.

```
Heat     → "How much attention has the operation attracted over time?"   (slow scalar)
Exposure → "How likely is THIS specific deal to go wrong right now?"      (per-deal event)
```

Every distribution action rolls exposure — the chance this handoff is observed, interrupted,
recorded, compromised, or later linked to you.

```
deal_exposure =
    location_visibility + authority_presence + witness_density + camera_density
  + buyer_risk + deal_size + product_conspicuousness + district_heat_modifier
  − cover_quality − dealer_skill − relationship_trust
```

### The score splits into three *distinct* consequences

The core design move — these are not the same event, and collapsing them loses the game:

| Output | Question | Sample outcomes |
|--------|----------|-----------------|
| **Interruption** | Does the deal go bad *right now*? | sale fails · product lost · buyer trust drops · chase/flee · arrest attempt |
| **Identification** | Does someone learn *who* was involved? | future surveillance · buyer can flip later · crew member burned · brand tied to your identity |
| **Evidence** | Does the deal create *provable/linkable* proof? | product seized · branded package recovered · footage exists · **signature gets linked** (§2.1) |

> A cop seeing "something weird" ≠ a cop knowing it was you ≠ a cop able to *prove* it later.

### Conspicuousness ties exposure back to the core

Product conspicuousness = `packaging_distinctiveness + brand_signature + street_fame +
scandal_reputation + archetype_popularity + batch_size`. So **"Halo" sells better because
people ask for it by name — and that's exactly why the handoff is easier to recognize.** This
is the §2.1 signature tension made physical: brand equity *is* transaction-level exposure.

### Location & buyer as risk surfaces

```ts
Location { authority_presence, witness_density, camera_density,
           escape_difficulty, buyer_quality, volume_bonus, cover_quality }
Buyer    { segment, trust, panic, reliability, informant_risk,
           violence_risk, price_sensitivity, relationship_depth }   // values partly hidden
```

Buyer risk is shown as **reads, not numbers** — "regular", "new face", "too eager", "known
loudmouth", "premium repeat", "desperate and unstable" — which is where player judgment lives.

| Location | Upside | Exposure profile |
|----------|--------|------------------|
| **Street Corner** | high volume, fast | witnesses + patrol risk, low buyer trust |
| **Club Bathroom** | party demand, brand spread | security, crowd, camera-adjacent |
| **Parking Lot** | flexible, mid-volume | camera/vehicle risk, patrol swings |
| **Private Loft** | premium buyers, low visibility | high *identity* risk if buyer flips |
| **Dorm / Gig Housing** | grinder demand, fast spread | chaotic witnesses, authority bursts |
| **Suburban House** | wellness demand, quiet | neighbor suspicion if repeated |
| **Warehouse Drop** | bulk movement | high deal size → high *evidence* if hit |

### Resolution — a weighted event table, not a deterministic cliff

Exposure bands seed probabilities; they don't fire a fixed event:

```
0–20 Clean · 21–35 Suspicious Glance · 36–50 Buyer Spooked · 51–65 Interrupted
66–80 Product/Buyer Compromised · 81–95 Dealer Identified · 96+ Sting/Arrest

e.g. Exposure 58 →  45% clean-but-tense · 25% buyer spooked · 20% authority approaches
                     · 8% product lost · 2% dealer identified
```

### Player responses (consequence choices, not twitch play)

```
A patrol officer notices the handoff:
  A) Abort        − sale, − buyer trust        + identity preserved
  B) Play casual  skill check → clean exit OR questioning
  C) Let buyer walk with it   sale may complete, + identification + evidence risk if stopped
  D) Run          escape check, + suspicion, possible product loss
  E) Burn contact + identity protected, − buyer chain, − rep in that micro-market
```

### How exposure feeds heat *without becoming* heat

```
Exposure ≠ heat. Exposure EVENTS may generate heat as a consequence.
  Clean sale        → no heat change
  Buyer spooked     → small local suspicion, no evidence
  Product seized    → + street heat, + evidence, possible signature link
  Dealer identified → + investigation risk, contact chain compromised
  Sting revealed    → immediate legal event, high evidence, setback
```

Heat stays the accumulated-pressure system; exposure is the per-action event generator that
*feeds* it.

**The line that matters most:** *a high-margin sale is not automatically a good sale.* The
player chooses not only who wants the product (§2.4), but **where** the handoff happens, **how
visible** it is, **how much** is moving, and **whether the buyer can expose them.**

### Minimal prototype (Milestone 1)

3 locations (Street Corner / Club Bathroom / Private Loft) · 3 buyers (Regular / New Face /
Desperate Stranger) · 3 deal sizes · one conspicuousness value · one exposure score → 5
outcomes. Enough to prove distribution choices create interesting risk without building the
empire layer.

**Deal sizes are wholesale-shaped** (first playtest tuning): Bulk = one buyer/channel taking
weight to redistribute — more units now, but a wholesale discount (×0.78), a bigger footprint
(exposure ×1.35, evidence ×1.8), and possible brand dilution. Small earns a retail premium
(×1.10) at low exposure (×0.75). Bulk into a *premium/loyal* segment means a **connected
buyer**: steeper discount (further ×0.9) and higher identity risk (×1.3) — they can move it
quietly, but now someone knows you. Intended feel: *"I can dump this now, but I'm giving up
price control and creating a bigger footprint."* Invariants pinned in `tests/exposure.test.ts`.

## 4.7 Heat & Investigation ★

*(Specced after M1 playtesting proved its absence: "small batches have no tax," "I never
get arrested," "seizure doesn't sting." Every consequence currently dead-ends into a
counter that just counts. This system is where the counters come for you.)*

**Exposure asks: does THIS deal go wrong? Heat asks: when does the world come for you?**

### §4.7.1 Three pools, three different clocks

The §4.6 deltas feed three pools with *different dynamics* — never one meter:

| Pool | Scope | Grows from | Decays? | What it answers |
|------|-------|-----------|---------|-----------------|
| **Street heat** | per segment/district | deal deltas in that market, deal *count* (pattern) | **yes** — fades with time | "how hot is this market right now?" |
| **Evidence** | global | seizures, stings, recovered product; **multiplied by signature linking** | **no** — evidence doesn't evaporate | "what can they prove?" |
| **Identity** | global | identified events, flipped buyers, repeat-buyer patterns, fame | barely | "who does the case point at?" |

**The load-bearing interaction: `case_strength = √(evidence · identity)`.** Both are
required for the hammer — *they need proof AND a target.*

> **Why the geometric mean (intentional, playtest-ratified):** it preserves the
> both-pools gate (either pool at 0 → case 0) while keeping thresholds tunable. Raw
> product made escalation too brittle (tier 4 needed ~90×90 — the ladder never fired);
> arithmetic mean would let one pool carry the case alone. √(e·i) means once they have
> both, pressure rises fast enough to matter. Thresholds: 10 / 25 / 50 / 80.

This creates two viable outlaw archetypes *for free*:
- **Famous but unproven** — high identity, low evidence. They know it's you; they can't
  prove it. You live under surveillance and harassment, but no warrant comes.
- **Proven but anonymous** — high evidence, low identity. They have a case against *an
  unknown cook*. The file is thick; the name is blank.

The player who lets both climb is the player who gets raided.

### §4.7.2 Signature linking (the §2.1 shadow finally lands)

Every seizure records the batch's signature. **Seizures with matching signatures link**,
and linked evidence compounds:

```
evidence += seizure_value · (1 + 0.5 · prior_linked_seizures)
```

A consistent, distinctive product builds a case *superlinearly* — the third seized batch
of "the blue" is worth more to the prosecutor than the first, because it proves an
*operation*, not an incident. This is the signature tension made mechanical at last:
brand consistency sells (M2) and convicts (here), from the same number.

**Breaking the chain:** materially change the recipe/process → new signature → future
seizures don't link to the old file. The old evidence *stays* (nothing evaporates) but
stops compounding. Cost: it's a new product — brand equity and notebook lineage reset.

### §4.7.3 The small-batch tax (closing the playtest hole)

Street heat grows with **deal count, not just deal outcomes**: every completed handoff is
a witness, a pattern, a corner regular who noticed. Many small clean sales = many
sightings = pattern recognition, even with zero bad outcomes:

```
street_heat += 0.5 per completed deal in that market   (+ outcome deltas · 3)
identity    += 1 per N repeat sales of a famous product (fame ≥ 8)
```

So the size triangle extends into heat: **Small taxes street/pattern** (many rolls, many
sightings), **Bulk taxes evidence** (weight in one place). Neither is free; they're
differently priced. Exclusively-small careers stay *safer*, not *safe*.

### §4.7.4 The cook clock (minimal time model)

Heat needs a clock; the game's natural heartbeat is the cook. **Time advances when you
run a batch** (and via an explicit *Lay Low* action = pass time producing nothing):

- Street heat decays ~15% per tick, per market
- Market saturation/novelty recovers per tick (fixes "flooded markets stay dead")
- Evidence never ticks down. Identity fades only trivially.

*Lay Low* is the pressure valve with a real cost: no production, no revenue, rent/burn
still due (cash drains). Laying low is spending money to buy cold.

### §4.7.5 The investigation ladder

`case_strength` maps to tiers; each tier changes the *world*, not a number:

| Tier | Name | What changes |
|------|------|--------------|
| 0 | Unnoticed | nothing — sustainable indefinitely with moderate play |
| 1 | Pattern noticed | police name appears for your product; street heat decays slower |
| 2 | Active investigation | sting probability up; an undercover buyer enters the buyer pool ("too eager") |
| 3 | Case building | surveillance: baseline exposure +10 everywhere; a flipped buyer names you (identity jumps) |
| 4 | Warrant | **raid event**: lose stock + a cash fine/asset hit; arrest attempt |

**Arrest attempt ≠ game over** (persistent career, §1.5). It resolves as a consequence
event: lawyer up (heavy cash burn, case partially suppressed), lose the lab (assets gone,
identity retained), or take the setback (downtime, fines). After any bust, **evidence
drops sharply** — the prosecution played its hand; the file starts thinner. The career
continues, poorer and warier.

> **Tune-test candidate (do not change before play):** tier-4 raid is currently a flat
> 50% per cook. If playtests read it as random rather than earned, replace with an
> escalating **warrant clock** — cook 1: 20%, cook 2: 35%, cook 3: 50%, cook 4+: 70%;
> Lay Low nudges the clock back slightly (never the case). More "pushing my luck"
> texture, same ceiling.
>
> **S5 resolution (M2.5b):** the tier-4 threshold dropped 80→70. Playtest evidence:
> deliberate overreach peaked at case ~62–69, so the hammer was unfindable even when
> hunted. At 70 the harness reaches the warrant (and eats the raid) two reckless deals
> past the old peak — earned, never ambient (moderate play still caps at tier ≤1,
> invariant-pinned). The warrant clock above stays banked per its own rule.

### §4.7.6 Pressure-release valves (anti-doom-spiral)

Selling must stay tempting (§4.6's rule). Every pool has a counter-move with a price:

| Valve | Relieves | Costs |
|-------|----------|-------|
| Lay low (pass time) | street heat | production downtime, cash burn |
| Move markets | street heat (local) | worse fit/prices elsewhere, new-market unknowns |
| Break signature chain | evidence *growth* | brand equity, lineage, loyal customers |
| Burn a brand / retire a name | identity accumulation | fame premium (once M2 lands) |
| Bust (involuntary) | evidence (sharply) | cash, assets, downtime |

Nothing erases evidence voluntarily. The file is the one thing you can't buy back.

### §4.7.7 Behavioral invariants (the test list)

- A career of *exclusively clean small sales* still accumulates street heat and, with
  fame, identity — the small-drip tax exists.
- Identified-but-never-seized → high identity, low evidence → harassment events, **no
  warrant**. Seized-but-never-identified → the reverse. Only the product reaches tier 4.
- Consistent-signature seizures grow evidence strictly faster than mixed-signature ones.
- Breaking the chain stops linkage compounding but never reduces the pool.
- Laying low reduces street heat, never evidence.
- After a bust, case tier drops by at least two tiers — the career is recoverable.
- **Anti-doom check:** moderate play (Regular buyers, Normal sizes, occasional lay-low)
  sustains tier ≤ 1 indefinitely. The hammer is earned, never ambient.

## 5. Progression — knowledge, not just numbers

1. **The Lab Notebook (the real progression artifact)** — you *discover* recipes by
   experimenting: change a parameter, run a batch, log the result with its tolerance band
   (§3.6). It becomes a **genealogy** of your product line (§2.5). Progression is literally
   *"I now understand this,"* not *"my number went up."*
2. **Character skill** — reduces variance, unlocks Attended-mode finesse and dangerous
   high-ceiling techniques.
3. **Reputation/brand** — attaches to a product's *signature* per market; grows with
   consistency, dies with a bad/OD batch.

## 6. Interconnection — the thesis in action

```
                 ┌─────────────────────────────┐
   PRODUCTION →  │  Effect + Quality Profile    │
   (the heart)   │  + Signature + Yield + Heat  │
                 └───────────┬─────────────────┘
        ┌────────────┬───────┴───────┬──────────────┐
        ▼            ▼               ▼              ▼
   Market Fit     Brand & Name    Law Enforce-   Hazard &
   (§2.4 demand   (§2.6 street    ment Heat      Scandal
   match, not     slang, brand    (§3 process +  (toxicity/
   raw power)     reputation)     signature)     addictiveness)
```

Distribution & territory stay **deliberately lighter** — enough to give production
consequences and feed demand back up. Production is the heart; everything else exists to
make production *choices* matter.

## 7. Scope & Build Order

The genre's graveyard is full of games that built the empire layer before proving the core
was fun. We do the opposite.

- **Milestone 0 — the real core loop** *(prototype / balance sandbox)*
  ```
  Choose ingredients → choose ratios → choose process mode → adjust 2–3 process knobs →
  resolve batch → see generated drug (+ name) → see actual stats vs expected →
  sell into one segment → log result
  ```
  **Sharpened ship gate:** *Does changing the process create meaningful, readable, tempting
  tradeoffs **after** the recipe is chosen?* i.e. can the player form a hypothesis
  ("lower Spark Base, add Velvet Binder → lose potency, gain a safe premium for Uptown"),
  test it, get a **surprising-but-understandable** result ("margin fell on the street but
  rose Uptown because safety and brand mattered more there"), and immediately want to adjust
  the next batch? **If yes, the core is alive.**
- **Milestone 1 — Consequence.** Signature, heat byproducts (§3), a minimal law-enforcement
  pressure model driven by process, not a generic wanted meter.
- **Milestone 2 — The market.** Full segment/district demand, saturation, novelty decay,
  brand reputation, drift & lineage (§2.5).
- **Milestone 2.5 — Clarity Pass.** *(Not polish. Clarity.)* The engine is now complex
  enough that the UI must teach the player what the sim knows. Scope, refined by the
  feature-complete playtest's friction findings:
  1. **Product Family panel** (highest value) — the lineage tree with per-segment rep,
     evidence links, saturation, inherited-equity %, per variant
  2. Case-file panel by family/signature
  3. Market memory panel
  4. "Why this price?" breakdown · 5. "Why this exposure?" breakdown
  6. Better post-sale narrative summaries
  Pass condition for the core: *"I know why this is happening, and I'm making hard
  choices."* Fail: *"I'm just managing too many counters."*
- **Milestone 3 — Space & risk.** Lab build-out, equipment/staff hooks (§3.7), hazards.
  **Framing rule:** M3 attaches *physical constraints to the existing engine* — equipment
  → process variance, cleanliness → purity/events, staff → attention/throughput, site →
  exposure & raid consequences. It must make existing decisions more *embodied*, never
  add a parallel management game.
- **Later — Empire.** Delegation, rivals, territory — only if the core has earned it.

### Milestone 0 as a balance sandbox

Build the toy to *answer questions*, not to be pretty. The sandbox — 6 ingredients, 3
markets, 4 effect axes, 6 quality stats, recipe builder, product card, margin report,
"sell batch" + "shift market trend" buttons — must show:

1. Can players predict outcomes well enough to feel smart?
2. Are outcomes surprising enough to feel like discovery?
3. Do different markets reward different products?
4. Does "cheap & dirty" ever win? Does "clean & premium" ever win?
5. Does novelty eventually decay?
6. Does brand identity create attachment?
7. Does changing *process* (not just ingredients) create tempting tradeoffs?

## 8. Tech stack — deferred, but leaning

- **Web (React/TS)** — strong fit if the core presentation is UI/data-driven (notebook,
  parameter dials, batch results, market screens). Plays to existing strengths, trivial to
  playtest, and the whole Milestone-0 loop is a systems-and-numbers game with good UI.
  **Recommended for the prototype.**
- **Godot** — if the fantasy demands a spatial lab you walk through. Better for later
  build-out milestones; heavier to start.
- Keep the **simulation model engine-agnostic** (pure typed core) so the presentation layer
  can be swapped without rewriting the game.

## 9. Open questions (remaining)

Tone, structure, fidelity **locked** (§1.5). Set-and-forget vs. tending **resolved** as
production modes (§3.4). Naming **resolved** as system-generated + override (§2.6).
Market matching **resolved** as the `segment_fit` chain (§2.4). Archetype recognition
**resolved** as hidden 6-anchor clustering surfaced in four UI layers (§4.5). Still open:

- **Time model:** **resolved** as the cook clock (§4.7.4) — time advances per batch
  cooked (or explicit Lay Low). Heat decay and market recovery both hang off it.
- **Law-enforcement / heat model:** **specced** as §4.7 (three pools, signature linking,
  investigation ladder). Next build.
- **How much to seed vs. discover:** start with one ingredient set and invent outward, or
  unlock ingredients over time?

## Appendix A — Concrete starter numbers (for tuning)

Not final — a starting point so the model is inspectable and balance-testable. Effect axes
are `[stimulant, euphoria, psychedelic, sedative]`, −100..100.

### A1. Ingredients

| Ingredient | Role | cost | avail | legalHeat | trace | effect [stim,eup,psy,sed] | pot | pur | smooth | stab | addict | tox |
|-----------|------|-----:|------:|----------:|------:|---------------------------|----:|----:|-------:|-----:|-------:|----:|
| Spark Base | base | 3 | 85 | 3 | 2 | [ +50, +20, 0, −10 ] | +35 | −15 | −10 | −5 | +20 | +8 |
| Velvet Binder | binder | 6 | 60 | 1 | 2 | [ 0, 0, 0, +10 ] | 0 | +20 | +25 | +20 | −5 | −6 |
| Glass Bloom | base | 15 | 25 | 6 | 9 | [ +15, +45, +5, 0 ] | +40 | +15 | +10 | −10 | +10 | +2 |
| Grave Salt | base | 2 | 70 | 4 | 3 | [ −20, +10, 0, +50 ] | +25 | −5 | −15 | 0 | +15 | +12 |
| Neon Spores | base | 9 | 40 | 5 | 6 | [ +5, +15, +55, +5 ] | +20 | +5 | +5 | −8 | −10 | +4 |
| Chalk Dust | cut | 0.5 | 99 | 0 | 1 | [ 0, 0, 0, 0 ] | −25 | −30 | −10 | +3 | 0 | +5 |

### A2. Segments

Schema (replaces the old scalar `risk_tolerance`):

```ts
Segment {
  preferred_effects: number[]              // [stim, eup, psy, sed]
  quality_weights: { [stat]: number }      // dot with drug.quality → quality_fit
  appetite, elasticity, loyalty: number
  tox_threshold, tox_softness: number      // the risk_fit soft cliff
  purity_floor: number                     // hard reject below this purity
  scandal_sensitivity: "low" | "med" | "high"
}
```

| Segment | preferred [stim,eup,psy,sed] | appetite | elasticity | loyalty | tox_thr | tox_soft | purity_floor | scandal_sens |
|---------|------------------------------|---------:|-----------:|--------:|--------:|---------:|-------------:|:------------:|
| Connoisseurs | [ +30, +40, +10, 0 ] | 20 | 0.2 | 0.9 | 20 | 6 | 65 | high |
| Grinders | [ +60, +30, 0, −10 ] | 100 | 0.8 | 0.2 | 55 | 15 | 15 | med |
| Wellness Crowd | [ −20, +15, +10, +50 ] | 45 | 0.5 | 0.5 | 35 | 10 | 40 | high |
| The Desperate | [ +50, +20, 0, +10 ] | 40 | 0.9 | 0.05 | 90 | 25 | 0 | low |
| The Numb | [ −25, +15, 0, +65 ] | 45 | 0.85 | 0.15 | 80 | 20 | 5 | low |

**quality_weights** (dot with the drug's six quality stats):

| Segment | potency | purity | smoothness | stability | addictiveness | toxicity |
|---------|--------:|-------:|-----------:|----------:|--------------:|---------:|
| Connoisseurs | .25 | .35 | .25 | .15 | −.10 | −.50 |
| Grinders | .40 | .05 | .10 | .10 | .20 | −.10 |
| Wellness Crowd | .05 | .30 | .35 | .20 | −.15 | −.35 |
| The Desperate | .55 | .00 | .00 | .05 | .15 | −.05 |
| The Numb | .35 | .05 | .15 | .05 | .20 | −.05 |

### A3. Balance sanity checks (now a real test suite: `tests/balance.test.ts`)

- **No god recipe, sharpened by the sandbox:** specialists get hard-rejected somewhere; a
  balanced generalist may sell a *trickle* everywhere, but in every segment some specialist
  out-earns it. "No god recipe" means dominance is impossible, not that generalists starve.
- The cheap Gutter recipe (Spark Base + Chalk Dust) sells to Grinders/Desperate but is
  *rejected* by Connoisseurs — `risk_fit` collapses once toxicity clears their tox_threshold
  (20), and it fails their purity_floor (65).
- **Soft-cliff check:** a drug at toxicity 45 clears Grinders/Desperate but is a hard no for
  Connoisseurs — the sigmoid, not a linear penalty, produces that split.
- Flooding one segment drops its clearing price by a meaningful margin within a few cycles.
- At least two *distinct* recipes clear >50% margin aimed at different segments.
- **Process check:** for a fixed recipe, switching Rushed→Attended and moving 2–3 knobs
  visibly repositions the product across segments (the Milestone-0 ship gate).
- **Recognition check:** the six "obvious" ingredient pairs in A4 each classify to their
  intended archetype family — legible, not overfit.
- **Gravemilk-hole check:** dirty downers have at least one viable buyer (The Numb), The
  Numb rejects Gutter uppers, and The Desperate still prefers uppers to downers.

### A4. Archetype anchors (recognition coordinates)

Makes `archetype_distance` (§4.5) runnable end-to-end. Same scales as A1/A2:
`effect_anchor [stim, eup, psy, sed]` on −100..100, `quality_anchor [pot, pur, smooth, stab,
addict, tox]` on 0..100 (a *target read*, not a recipe).

| Archetype | effect [stim,eup,psy,sed] | quality [pot,pur,smooth,stab,addict,tox] | Corner it names |
|-----------|---------------------------|------------------------------------------|-----------------|
| **Chromite** | [ 70, 60, 5, −10 ] | [ 75, 55, 45, 45, 60, 35 ] | strong, valuable euphoric upper |
| **Lull** | [ −20, 25, 5, 75 ] | [ 45, 65, 80, 70, 35, 25 ] | smooth wellness sedative |
| **Verve** | [ 80, 25, 0, −20 ] | [ 65, 80, 55, 75, 45, 15 ] | clean productivity stimulant |
| **Fizzlewhip** | [ 20, 65, 75, 0 ] | [ 60, 50, 70, 35, 30, 30 ] | fun, volatile psychedelic trend |
| **Gravemilk** | [ −30, 20, 0, 80 ] | [ 70, 20, 25, 35, 65, 80 ] | dirty, cheap, toxic downer |
| **Silkline** | [ 5, 35, 15, 35 ] | [ 35, 90, 90, 85, 10, 5 ] | boutique clean, low-excitement crossover |

> **These are recognition anchors, not hidden recipes.** They are never exposed as goals — a
> player reaches "Chromite-like" through many ingredient/process paths. The anchor is only how
> the *world classifies a batch that already exists*. Because quality contributes just 30% of
> the distance, one family holds cheap, premium, botched, counterfeit, and drifted variants.

**Milestone-0 legibility target** (don't overfit — just confirm obvious products read right):

```
Spark Base + Glass Bloom        → Chromite-ish
Grave Salt + Velvet Binder      → Lull-ish
Spark Base + high stabilization → Verve-ish
Neon Spores + Glass Bloom       → Fizzlewhip-ish
Grave Salt + Chalk Dust         → Gravemilk-ish
Velvet Binder + Glass Bloom     → Silkline-ish
```
