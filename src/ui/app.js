// CONTRABRAND Milestone-0 sandbox — UI wiring. All game logic lives in sim.js.

(() => {
  const $ = id => document.getElementById(id);
  const QLABEL = { pot: "potency", pur: "purity", smooth: "smoothness", stab: "stability", addict: "addictive", tox: "toxicity" };
  const ELABEL = ["stimulant", "euphoria", "psychedelic", "sedative"];

  const state = {
    amounts: {}, mode: "Standard", intensity: 50, cleanliness: 50, cutRatio: 0,
    market: SIM.newMarket(),
    actual: null,          // last rolled batch (null until Run Batch)
    genName: null,
    notebook: [],
    brands: SIM.newBrandBook(), // M2-lite: the market remembers your product
    deal: { location: "Street Corner", buyer: "New Face", size: "Normal" },
    heatState: SIM.newHeat(), // §4.7 — three pools, three clocks
    clock: SIM.newClock(),    // M2.5a — deals cost time; days are when the world moves
    prevTier: 0,
    sales: [],
    stock: 0,   // units remaining in the current rolled batch
    cash: SIM.STARTING_CASH, // cooking SPENDS, selling earns; a seized batch is sunk cost
    // M3 — the physical operation. Site + gear shape every cook; a raid takes what's
    // on site. Tier-0 gear is free (anti-death): you can always scrounge jars.
    site: SIM.DEFAULT_SITE,
    gear: SIM.newFreeLoadout(),
    gearOwned: { heat: [true, false, false], glass: [true, false, false] },
    paperTrail: 0, // cumulative identity from the lab's paper — attributed in the case file
    cookedSig: null, // signature of the batch in stock — same-sig cooks stack, others write off
    channels: SIM.newChannelBook(), // M3.5 — earned demand: channels + standing orders
  };
  for (const ing in DATA.ingredients) state.amounts[ing] = 0;
  state.amounts["Spark Base"] = 40; // something on screen at load

  // ---------- left panel ----------
  function slider(labelText, value, min, max, oninput) {
    const row = document.createElement("div");
    row.className = "row";
    const label = document.createElement("label");
    label.textContent = labelText;
    const input = document.createElement("input");
    input.type = "range"; input.min = min; input.max = max; input.value = value;
    const val = document.createElement("span");
    val.className = "val"; val.textContent = value;
    input.addEventListener("input", () => { val.textContent = input.value; oninput(+input.value); refresh(false); });
    row.append(label, input, val);
    return row;
  }

  // Ingredient dossiers (playtest legibility: "what does this BUY?"). Potency is the
  // only universal price stat; everything else is conditional value — say so up front.
  const ING_HINTS = {
    "Spark Base": "Cheap, potent stimulant. Raises price everywhere; dirty and addictive. The anonymous commodity — lowest trace in the game.",
    "Velvet Binder": "The key to premium: buys purity floors and smoothness, calms toxicity. Dilutes potency — it's admission, not markup.",
    "Glass Bloom": "Expensive euphoric potency. Raises price everywhere — and trace: the most identifiable ingredient you can touch.",
    "Grave Salt": "The sedative base — The Numb and Wellness demand are built on it. Cheap, with a toxic shadow.",
    "Neon Spores": "The psychedelic axis — Psychonauts pay well for it. The only ingredient that LOWERS addictiveness.",
    "Chalk Dust": "Filler. Stretches units, dilutes what the product even is. Nobody pays for nothing (yet).",
  };
  const ingBox = $("ingredients");
  for (const ing in DATA.ingredients) {
    const row = slider(ing, state.amounts[ing], 0, 100, v => (state.amounts[ing] = v));
    row.title = ING_HINTS[ing] ?? "";
    ingBox.append(row);
  }

  const modesBox = $("modes");
  for (const m of ["Rushed", "Standard", "Attended"]) {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio"; radio.name = "mode"; radio.checked = m === state.mode;
    radio.addEventListener("change", () => { state.mode = m; refresh(false); });
    label.append(radio, " " + m);
    modesBox.append(label);
  }

  const knobsBox = $("knobs");
  knobsBox.append(
    slider("Intensity", state.intensity, 0, 100, v => (state.intensity = v)),
    slider("Cleanliness", state.cleanliness, 0, 100, v => (state.cleanliness = v)),
    slider("Cut Ratio %", state.cutRatio, 0, 60, v => (state.cutRatio = v)),
  );

  // ---------- M3: the lab (site + gear — choices on existing screens, no new panel)
  const cookCtx = () => ({ site: DATA.sites[state.site], gear: state.gear });

  /** Rent burns on EVERY rolled day — cook, deals, lay-low. Idle time bleeds. */
  function chargeRent() {
    const rent = DATA.sites[state.site].rent;
    if (rent > 0) state.cash -= rent;
    return rent;
  }

  // M3.5: the channel world moves on the same clock — deadlines expire, offers land.
  const CHANNEL_BY_SEG = {};
  for (const cn in DATA.channels) CHANNEL_BY_SEG[DATA.channels[cn].segment] = DATA.channels[cn];

  function channelNews() {
    const news = SIM.tickChannels(state.channels, state.brands, state.clock.day)
      .map(n => `<b style="color:#e8c66a">${n}</b>`); // D3: channel news is an EVENT — paint it
    // the trend hazard rolls on the same world clock — tastes drift on their own schedule
    if (SIM.trendTick(state.market)) {
      news.push(`<b style="color:#8fd3e8">🌀 The street's tastes shifted — old gluts forgotten, old fits gone stale. Re-read your markets.</b>`);
    }
    return news.length ? " " + news.join(" ") : "";
  }

  const labBox = $("lab");
  function renderLab() {
    labBox.innerHTML = "";
    const siteRow = document.createElement("div");
    siteRow.className = "row";
    const siteLabel = document.createElement("label");
    siteLabel.textContent = "Site";
    const siteSel = document.createElement("select");
    for (const name in DATA.sites) {
      const s = DATA.sites[name];
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name === state.site
        ? name
        : `${name} — move-in $${s.buyIn}, rent $${s.rent}/day`;
      siteSel.append(opt);
    }
    siteSel.value = state.site;
    siteSel.addEventListener("change", () => moveSite(siteSel.value));
    siteRow.append(siteLabel, siteSel);
    labBox.append(siteRow);

    const site = DATA.sites[state.site];
    const info = document.createElement("div");
    info.className = "dim";
    info.innerHTML = `${site.blurb}<br>` +
      `batch cap ${site.batchCap}u · stock cap ${site.stockCap}u · cleanliness cap ${site.cleanCap}` +
      (site.rent ? ` · rent $${site.rent}/day` : "") +
      (site.paperTrail ? ` · <span class="warn">paper trail +${site.paperTrail}/cook identity</span>` : "");
    labBox.append(info);

    for (const slot of SIM.GEAR_SLOTS) {
      const row = document.createElement("div");
      row.className = "row";
      const l = document.createElement("label");
      l.textContent = SIM.SLOT_LABELS[slot];
      const sel = document.createElement("select");
      DATA.equipment[slot].forEach((tier, i) => {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = state.gearOwned[slot][i] ? tier.name : `${tier.name} — $${tier.cost}`;
        sel.append(opt);
      });
      sel.value = state.gear[slot];
      sel.addEventListener("change", () => buyOrEquip(slot, +sel.value, sel));
      row.append(l, sel);
      labBox.append(row);
    }
  }

  function moveSite(name) {
    if (name === state.site) return;
    const s = DATA.sites[name];
    if (state.cash < s.buyIn) {
      $("flavor").textContent = `Can't afford the move-in — $${s.buyIn.toLocaleString()} needed, $${state.cash.toLocaleString()} on hand.`;
      renderLab(); return;
    }
    if (state.stock > s.stockCap) {
      $("flavor").textContent = `Your ${state.stock}u won't fit — ${name} holds ${s.stockCap}u. Sell down first.`;
      renderLab(); return;
    }
    state.cash -= s.buyIn;
    state.site = name;
    // moving day: the lab packs into boxes — a full day passes, and the new rent starts
    SIM.dayTick(state.clock, state.heatState, state.market);
    chargeRent();
    $("flavor").innerHTML = `Moving day — Day ${state.clock.day}. ${s.blurb}.` + channelNews();
    renderLab(); renderHeat(); refresh(true);
  }

  function buyOrEquip(slot, idx, sel) {
    const tier = DATA.equipment[slot][idx];
    if (!state.gearOwned[slot][idx]) {
      if (state.cash < tier.cost) {
        $("flavor").textContent = `Can't afford the ${tier.name} — $${tier.cost.toLocaleString()}.`;
        sel.value = state.gear[slot];
        return;
      }
      state.cash -= tier.cost;
      state.gearOwned[slot][idx] = true;
      $("flavor").textContent = `Bought the ${tier.name}. ${tier.blurb}.`;
    } else {
      $("flavor").textContent = `Swapped in the ${tier.name}. ${tier.blurb}.`;
    }
    state.gear[slot] = idx;
    renderLab(); renderHeat(); refresh(true);
  }

  // ---------- center: product card ----------
  const fmtBand = (v, band) => `${Math.max(0, v - band).toFixed(0)}–${Math.min(100, v + band).toFixed(0)}`;

  function renderProduct(expected, actual) {
    const p = actual || expected;
    $("streetRead").textContent = "Street read: " + SIM.streetRead(p);
    const arch = SIM.archetypeRead(p);
    $("archRead").textContent = `Known analog: ${arch.read} (d=${arch.dist})`;

    let html = "";
    ELABEL.forEach((name, i) => {
      const e = expected.effects[i], a = actual ? actual.effects[i] : null;
      html += `<div class="statrow"><span class="k">${name}</span>` +
        `<span class="n exp">${e.toFixed(0)}</span>` +
        `<span class="n actual">${a === null ? "" : a.toFixed(0)}</span>` +
        `<span class="bar"><i style="width:${Math.abs((a ?? e)) / 2 + 50 * Math.sign(a ?? e) > 0 ? (((a ?? e) + 100) / 2) : (((a ?? e) + 100) / 2)}%"></i></span></div>`;
    });
    html += `<div class="statrow dim"><span class="k"></span><span class="n exp">expected</span><span class="n actual">actual</span><span style="flex:1"></span></div>`;
    SIM.QKEYS.forEach(k => {
      const e = expected.quality[k], a = actual ? actual.quality[k] : null;
      html += `<div class="statrow"><span class="k">${QLABEL[k]}</span>` +
        `<span class="n exp">${fmtBand(e, expected.band)}</span>` +
        `<span class="n actual">${a === null ? "" : a.toFixed(0)}</span>` +
        `<span class="bar"><i style="width:${(a ?? e)}%${k === "tox" ? ";background:#c05b5b" : ""}"></i></span></div>`;
    });
    $("stats").innerHTML = html;
    const site = DATA.sites[state.site];
    const capNote = p.batchUnits === site.batchCap ? ` <span class="dim">(site cap)</span>` : "";
    const stockStr = actual
      ? (state.stock > 0
          ? `stock <b>${state.stock}u</b>/${site.stockCap}`
          : `<span class="warn">SOLD OUT — run a new batch</span>`)
      : `batch ~${p.batchUnits}u${capNote} (~$${Math.round(p.unitCost * p.batchUnits).toLocaleString()} to cook)`;
    $("costLine").innerHTML =
      `unit cost <b>$${p.unitCost.toFixed(2)}</b> · ${stockStr} · yield ×${p.yieldMult.toFixed(2)} · traceability ${p.trace.toFixed(0)}`;

    const warns = [];
    if (state.cleanliness > site.cleanCap)
      warns.push(`cleanliness capped at ${site.cleanCap} (${state.site}) — you can't run clean in filth`);
    if (p.quality.tox >= 50) warns.push("OD risk — bodies bring heat");
    if (p.trace >= 60) warns.push(`highly traceable signature (${p.trace.toFixed(0)}) — every deal is conspicuous`);
    else if (p.trace >= 40) warns.push(`distinctive signature (${p.trace.toFixed(0)}) — batches can be linked`);
    if (p.cutFlag) warns.push("heavy cut — scandal risk");
    $("prodWarnings").innerHTML = warns.map(w => `<div class="warn">⚠ ${w}</div>`).join("");
  }

  // ---------- right: segments ----------
  function renderSegments(product) {
    const box = $("segments");
    box.innerHTML = "";
    if (!product) { $("bestMarket").textContent = ""; return; }
    const curBrand = $("brandName").value || state.genName || "";
    const drift = driftInfo();
    const repMult = drift ? drift.mult : 1;
    // "which of these five cards matters?" — answer it once, at the product (L-class)
    let best = null;
    for (const segName in DATA.segments) {
      const rawRep = SIM.brandRep(state.brands, curBrand, segName);
      const rep = rawRep * repMult;
      const r = SIM.evalSegment(product, segName, state.market, rep);
      const bringable = Math.min(r.estUnits, state.actual ? state.stock : product.batchUnits);
      const realRev = Math.round(bringable * r.price);
      if (r.purityOk && r.estUnits > 0 && (!best || realRev > best.realRev)) best = { segName, r, realRev };
      const div = document.createElement("div");
      div.className = "seg";
      const fits = `effect ${(r.effectFit * 100).toFixed(0)}% · quality ${(r.qualityFit * 100).toFixed(0)}% · ` +
                   `risk ${(r.riskFit * 100).toFixed(0)}% · novelty ${(r.novelty * 100).toFixed(0)}%`;
      // L10: the projection is clamped to what YOU can bring — the segment's appetite
      // applied to units you don't have was steering formulation decisions wrong.
      const bring = Math.min(r.estUnits, state.actual ? state.stock : product.batchUnits);
      const money = r.purityOk
        ? `sell <b>$${r.price.toFixed(2)}</b>/u · margin <b class="${r.marginPct > 0 ? "good" : "warn"}">${r.marginPct}%</b> · ` +
          `wants ${r.estUnits}u/deal${bring < r.estUnits ? ` · you can bring ${bring}u` : ""} → ~$${Math.round(bring * r.price)}/deal`
        : `<span class="warn">no sale</span>`;
      let dealLine = "";
      // L4: "why this price?" — the factors ARE the price (invariant-pinned in the sim)
      if (r.priceParts) {
        const pp = r.priceParts;
        dealLine += `<div class="dim">price = $${pp.base} base × ${pp.elasticity.toFixed(2)} wallet` +
          ` × ${pp.fit.toFixed(2)} want-it × ${pp.potency.toFixed(2)} potency` +
          ` × ${pp.novelty.toFixed(2)} novelty × ${pp.brand.toFixed(2)} brand</div>`;
      }
      // L8/S4: market memory — the glut is per-profile, and it's not a bug
      const pressure = SIM.floodPressure(state.market, segName);
      if (pressure > 0.15) {
        dealLine += `<div class="dim">market memory: recent supply ≈${(pressure * 100).toFixed(0)}% of appetite` +
          ` — novelty is per-profile; similar products share the glut</div>`;
      }
      if (r.purityOk && state.actual && state.stock > 0) {
        const pv = SIM.previewDeal(product,
          { price: r.price, estUnits: r.estUnits, stock: state.stock },
          state.deal, { loyalty: DATA.segments[segName].loyalty });
        // += not = (L9): this line used to OVERWRITE the price breakdown and market
        // memory whenever stock was in hand — hiding the brand factor exactly when
        // the player was actually selling.
        dealLine += `<div class="dim">this deal (${state.deal.size}): ~${pv.brought}u @ $${pv.unitPrice.toFixed(2)}/u` +
          (pv.stockLimited ? ` <span class="warn">(deal capacity ${pv.demandUnits}u — you have ${pv.brought}u)</span>` : "") + `</div>`;
      }
      const localHeat = state.heatState.street[segName] ?? 0;
      const heatMod = SIM.heatExposure(state.heatState, segName);
      if (heatMod >= 1) {
        dealLine += `<div class="warn">street heat ${localHeat.toFixed(0)} → +${heatMod.toFixed(0)} exposure here</div>`;
      }
      // L6: never show a scaled rep without saying so — "rep 0" when raw was 12 reads as a bug.
      // L9: never hide rep at 0 either — a factor worth up to +50% price / +30% demand
      // must be on screen BEFORE it exists, or the player can't know it's buildable.
      const loyalty = DATA.segments[segName].loyalty;
      if (rawRep > 0) {
        const slang = SIM.streetName(state.brands, curBrand, segName);
        const scaled = repMult < 1
          ? ` <span class="dim">(raw ${rawRep.toFixed(0)} × ${repMult} ${repMult === 0 ? "— too far off-recipe" : "variant"})</span>`
          : "";
        dealLine += `<div class="archline">brand rep ${rep.toFixed(0)}${scaled}` +
          ` → price ×${(1 + loyalty * (rep / 100) * 0.5).toFixed(2)} · demand ×${(1 + loyalty * (rep / 100) * 0.3).toFixed(2)}` +
          (slang ? ` · they call it “${slang}”` : "") + `</div>`;
      } else if (curBrand) {
        dealLine += `<div class="archline" style="opacity:.65">brand rep 0 — “${curBrand}” means nothing here yet` +
          (loyalty >= 0.5
            ? ` <span class="dim">(loyal crowd: rep pays up to +${Math.round(loyalty * 50)}% price, +${Math.round(loyalty * 30)}% demand)</span>`
            : ` <span class="dim">(disloyal crowd: rep barely pays here)</span>`) + `</div>`;
      }
      div.innerHTML = `<h3>${segName}</h3><div class="fits">${fits}</div><div>${money}</div>` + dealLine +
        r.warnings.map(w => `<div class="warn">⚠ ${w}</div>`).join("");
      const btn = document.createElement("button");
      btn.textContent = state.actual && state.stock <= 0 ? "Sold out" : `Sell batch to ${segName}`;
      btn.disabled = !state.actual || !r.purityOk || r.estUnits <= 0 || state.stock <= 0;
      btn.addEventListener("click", () => sell(segName, r));
      div.append(btn);
      // M3.5: the segment's deep pool — channel state renders on the existing card
      const chDef = CHANNEL_BY_SEG[segName];
      if (chDef) div.append(renderChannelBlock(chDef, product));
      box.append(div);
    }
    // L11: "best market" was revenue-myopic — for premium products it recommended
    // the dominated strategy (dump into the deep pool) and hid the investment lane.
    // If this product could open a LOCKED channel, say where the apprenticeship is.
    let invest = "";
    if (product) {
      let bestInv = null;
      for (const cn in DATA.channels) {
        const def = DATA.channels[cn];
        const st = state.channels[cn];
        const un = SIM.channelUnlocked(def, state.brands);
        if (un.unlocked || st.offer || st.active) continue;
        if (!SIM.checkSpec(product, def.baseReqs).pass) continue;
        if (!bestInv || def.payMult > bestInv.payMult) bestInv = def;
      }
      if (bestInv && (!best || bestInv.segment !== best.segName)) {
        invest = `<br>Investment market: <b>${bestInv.segment}</b> — on-profile sales there ` +
          `unlock the ${bestInv.name} <b>($${Math.round(bestInv.payMult * 26)}/u)</b>`;
      }
    }
    $("bestMarket").innerHTML = (best
      ? `Best money today: <b>${best.segName}</b> — $${best.r.price.toFixed(2)}/u · ` +
        `margin ${best.r.marginPct}% · ~$${best.realRev} for your ${state.actual ? "stock" : "batch"}`
      : `<span class="warn">No market will touch this product right now.</span>`) + invest;
  }

  // ---------- M3.5: channels + standing orders (on the segment cards, no new panel)
  function specLinesHtml(specProduct, reqs) {
    const spec = SIM.checkSpec(specProduct, reqs);
    return spec.lines.map(l =>
      `<span class="${l.pass ? "good" : "warn"}">${l.pass ? "✓" : "✗"} ${l.label} <span class="dim">(${l.actual})</span></span>`
    ).join(" · ");
  }

  function renderChannelBlock(def, product) {
    const st = state.channels[def.name];
    const el = document.createElement("div");
    el.className = "channel";
    const specProduct = state.actual || product; // the batch you'd actually hand over

    if (st.active) {
      const o = st.active;
      const daysLeft = o.dueDay - state.clock.day;
      const enough = state.actual && state.stock >= o.units;
      const spec = state.actual ? SIM.checkSpec(state.actual, o.reqs) : null;
      // F11: surplus quality is paid — show what THIS batch would actually earn
      const po = SIM.orderPayout(specProduct, o, def);
      const payLine = po.mult !== 1
        ? ` → <b class="${po.mult > 1 ? "good" : "warn"}">$${Math.round(o.units * o.unitPrice * po.mult).toLocaleString()}</b> ` +
          `<span class="dim">(quality ×${po.mult.toFixed(2)})</span>`
        : "";
      el.innerHTML =
        `<div><b>&#128230; ${def.name}</b> — committed: <b>${o.units}u @ $${o.unitPrice}/u</b> ` +
        `= $${Math.round(o.units * o.unitPrice).toLocaleString()}${payLine} · ` +
        `<span class="${daysLeft <= 1 ? "warn" : "dim"}">due day ${o.dueDay} (${daysLeft}d left)</span></div>` +
        `<div>${specLinesHtml(specProduct, o.reqs)}</div>` +
        (po.lines.length ? `<div class="dim">${po.lines.join(" · ")}</div>` : "") +
        `<div class="dim">stock ${state.stock}/${o.units}u needed · trust ${st.trust}</div>`;
      const btn = document.createElement("button");
      const dirty = spec && !spec.pass;
      // settling: this relationship accepts it, a stranger wouldn't — and it costs
      const settling = spec && spec.pass && state.actual &&
        !SIM.checkSpec(state.actual, o.entryReqs).pass;
      btn.textContent = dirty ? "Deliver anyway (FAILS their spec)"
        : settling ? `Deliver ${o.units}u (they'll settle — trust burns)`
        : `Deliver ${o.units}u`;
      btn.disabled = !enough;
      btn.title = !state.actual ? "cook the product first"
        : !enough ? `need ${o.units}u on hand — you have ${state.stock}`
        : dirty ? "they will assay it, refuse it, and remember being insulted"
        : settling ? "only your name gets this accepted — they'll take it, and think less of you" : "";
      if (dirty) btn.style.borderColor = "#c05b5b";
      else if (settling) btn.style.borderColor = "#b8863b";
      btn.addEventListener("click", () => deliverOrder(def.name));
      el.append(btn);
      return el;
    }

    if (st.offer) {
      const o = st.offer;
      el.innerHTML =
        `<div><b>&#128203; ${def.name}</b> offers: <b>${o.units}u @ $${o.unitPrice}/u</b> ` +
        `= $${Math.round(o.units * o.unitPrice).toLocaleString()} · ${o.deadlineDays} days once accepted · trust ${st.trust}</div>` +
        `<div>${specLinesHtml(specProduct, o.reqs)}</div>` +
        `<div class="dim">${def.blurb}</div>`;
      const btn = document.createElement("button");
      btn.textContent = "Accept the order";
      btn.addEventListener("click", () => {
        SIM.acceptOrder(state.channels, def.name, state.clock.day);
        $("flavor").textContent =
          `Committed: ${o.units}u to the ${def.name} by day ${state.clock.day + o.deadlineDays}. A missed deadline is remembered.`;
        refresh(true); renderHeat();
      });
      el.append(btn);
      return el;
    }

    const un = SIM.channelUnlocked(def, state.brands);
    const salesOut = Math.max(1, Math.ceil((def.unlockRep - un.repNow) / 9));
    const parts = [`rep ${Math.round(un.repNow)}/${def.unlockRep} <span class="dim">(~${salesOut} on-profile sales out)</span>`];
    if (def.unlockFame > 0) parts.push(`fame ${un.fameNow}/${def.unlockFame}`);
    if (def.needsFamily && !un.familyOk) parts.push(`<span class="warn">needs a proven family that meets their standards</span>`);
    el.innerHTML = `<div class="dim">&#128274; ${def.name} — buys in weight at ` +
      `<b>$${Math.round(def.payMult * 26)}/u</b> contract (+quality bonuses), doesn't know you yet · ${parts.join(" · ")}</div>`;
    return el;
  }

  function deliverOrder(chName) {
    const def = DATA.channels[chName];
    const st = state.channels[chName];
    const order = st.active;
    const product = state.actual;
    if (!def || !order || !product || state.stock < order.units) return;
    const brand = $("brandName").value || state.genName;

    const res = SIM.fulfillOrder(state.channels, chName, product, state.brands, brand,
      { fame: brandFame(brand) });
    if (!res) return;

    if (res.pay > 0) { state.stock -= order.units; state.cash += res.pay; }
    else if (res.unitsLost > 0) { state.stock -= res.unitsLost; } // ambush: gone, unpaid
    // rejection: unitsReturned — the stock stays yours

    // heat lands through the same signature system as retail (family-aware)
    const drift = driftInfo();
    const inFamily = drift && drift.d < 0.30;
    const hr = SIM.applyDeal(state.heatState, def.segment, res.heatDelta, {
      completed: res.pay > 0,
      signature: inFamily ? drift.anchorSig : SIM.signatureKey(currentRecipe()),
      fame: brandFame(brand),
      trace: product.trace,
      linkScale: inFamily ? Math.max(0.4, 1 - drift.d * 2) : 1,
    });

    // one handoff, one deal slot — commitments cost the same time everything does
    if (SIM.dealTick(state.clock, state.heatState, state.market)) {
      const rent = chargeRent();
      res.read.push(`The day turns — Day ${state.clock.day}.` + (rent ? ` Rent −$${rent}.` : "") + channelNews());
    }

    state.sales.unshift({
      brand, segment: def.segment,
      deal: `${chName} — standing order`,
      exposure: "—",
      outcome: res.outcome,
      bad: res.pay === 0,
      moved: res.unitsLost > 0 ? `0u (−${res.unitsLost} lost)` : res.pay > 0 ? `${order.units}u` : "0u (returned)",
      revenue: res.pay,
      heat: `+${res.heatDelta.street.toFixed(1)}/+${res.heatDelta.evidence.toFixed(1)}/+${res.heatDelta.identity.toFixed(1)}`,
    });

    $("saleResultWrap").style.display = "block";
    $("saleResult").innerHTML =
      `<h2>Standing Order: “${brand}” → ${chName}</h2>` +
      `<div><b>${res.outcome}</b>` + (res.pay > 0 ? ` · <b>$${res.pay.toLocaleString()}</b>` : "") +
      (res.trustDelta ? ` · trust ${res.trustDelta > 0 ? "+" : ""}${res.trustDelta}` : "") +
      (res.repDamage ? ` · <span class="warn">rep −${res.repDamage} with ${def.segment}</span>` : "") + `</div>` +
      res.read.map(l => `<div class="dim" style="margin-top:4px">${l}</div>`).join("") +
      `<div class="warn" style="margin-top:4px">${heatAttribution(hr, def.segment)}</div>` +
      `<div class="dim" style="margin-top:2px">stock remaining: ${state.stock}u</div>`;
    renderSalesHistory();
    renderNotebook();
    renderHeat();
    announceTier();
    refresh(true);
  }

  // ---------- deal setup (§4.6) ----------
  function fillDealSelect(id, options, key) {
    const sel = $(id);
    for (const name in options) {
      const opt = document.createElement("option");
      opt.value = name; opt.textContent = name;
      sel.append(opt);
    }
    sel.value = state.deal[key];
    sel.addEventListener("change", () => { state.deal[key] = sel.value; refresh(true); });
  }
  fillDealSelect("dealLocation", DATA.locations, "location");
  fillDealSelect("dealBuyer", DATA.buyers, "buyer");
  fillDealSelect("dealSize", DATA.dealSizes, "size");

  function brandFame(brand) {
    return SIM.brandFame(state.brands, brand);
  }

  // §2.5 drift: where does the current recipe sit relative to the brand it's named after?
  function driftInfo() {
    const brand = $("brandName").value || state.genName;
    if (!brand) return null;
    const anchor = SIM.brandAnchor(state.brands, brand);
    if (!anchor) return null; // new name — no anchor yet, first sale sets it
    const d = SIM.driftDistance(currentRecipe(), anchor);
    return {
      brand, d,
      mult: SIM.repMultiplier(d),
      lineage: SIM.lineageName(brand, currentRecipe(), anchor),
      anchorSig: SIM.signatureKey(anchor),
    };
  }

  function renderDrift() {
    const info = driftInfo();
    const el = $("driftLine");
    if (!info) { el.innerHTML = ""; return; }
    if (info.d < 0.10) {
      el.innerHTML = `<span class="good">on-recipe for “${info.brand}” — full brand equity</span>`;
    } else if (info.d < 0.30) {
      el.innerHTML = `<span class="warn">drifted ${info.d.toFixed(2)} from “${info.brand}” — ` +
        `sells as “${info.lineage}” (60% brand premium, weaker evidence link)</span>`;
    } else {
      el.innerHTML = `<span class="warn">too far from “${info.brand}” (${info.d.toFixed(2)}) — ` +
        `selling under this name will damage it</span>`;
    }
  }

  function renderDealHint() {
    const p = state.actual || SIM.computeProduct(currentRecipe(), false, cookCtx());
    if (!p) { $("dealHint").textContent = ""; return; }
    const loc = DATA.locations[state.deal.location];
    const buyer = DATA.buyers[state.deal.buyer];
    const brand = $("brandName").value || state.genName || "";
    const risks = SIM.dealRisks(p, state.deal, brandFame(brand));
    // L5: "why 63?" — every term of the §4.6 model, signed. Street heat is per-segment
    // and shows on the segment cards; this is the venue/buyer/product baseline.
    const ep = risks.parts;
    const terms = [`venue ${ep.venue}`, `buyer ${ep.buyer}`, `product ${ep.product.toFixed(1)}`];
    if (ep.fame > 0) terms.push(`<span class="warn">fame ${ep.fame}</span>`);
    terms.push(`− skill ${ep.skill}`, `− trust ${ep.trust}`);
    $("dealHint").innerHTML =
      `${loc.blurb} · buyer: ${buyer.blurb}<br>` +
      `exposure <b class="${risks.exposure > 50 ? "warn" : "good"}">${risks.exposure.toFixed(0)}</b>` +
      ` = (${terms.join(" + ").replace(/\+ −/g, "−")}) × ${ep.sizeMult} size`;
  }

  function renderHeat() {
    const h = state.heatState;
    const tier = SIM.caseTier(h);
    const tierColor = tier >= 3 ? "#e07a5f" : tier >= 1 ? "#e8c66a" : "#7ed07e";
    $("heatStub").innerHTML =
      `<b style="color:${tierColor}">${SIM.TIER_NAMES[tier]}</b> ` +
      `<span class="dim">(case ${SIM.caseStrength(h).toFixed(0)}) · ` +
      `evidence ${h.evidence.toFixed(0)} · identity ${h.identity.toFixed(0)}</span>`;
    const rent = DATA.sites[state.site].rent;
    // M3.5: live commitments belong in the vital signs — a deadline is a debt
    const commits = Object.entries(state.channels)
      .filter(([, s]) => s.active)
      .map(([n, s]) => `${s.active.units}u ${DATA.channels[n].segment} due d${s.active.dueDay}`);
    $("wallet").innerHTML =
      `Day ${state.clock.day} <span class="dim">(${state.clock.dealsToday}/${SIM.DEALS_PER_DAY} deals)</span> · ` +
      `${state.site}${rent ? ` <span class="dim">rent $${rent}/day</span>` : ""} · ` +
      `&#128176; $${state.cash.toLocaleString()} &nbsp; &#128230; ` +
      (state.actual ? `${state.stock}u in stock` : `no batch cooked`) +
      (commits.length ? ` &nbsp;&#128203; <span class="warn">${commits.join(" · ")}</span>` : "");
    $("layLow").disabled = state.cash < 150;
    renderCaseFile();
  }

  // L2+L3: the case file was the game's most important strategic object and a private
  // variable. Burn-vs-ride gets made HERE — fame, linked seizures, and which signature
  // the file points at all have to be on screen.
  function renderCaseFile() {
    const h = state.heatState;
    const tier = SIM.caseTier(h);
    const tierColor = tier >= 3 ? "#e07a5f" : tier >= 1 ? "#e8c66a" : "#7ed07e";
    const brand = $("brandName").value || state.genName || "";
    const fame = brandFame(brand);
    const drift = driftInfo();
    const curSig = SIM.signatureKey(currentRecipe());
    const famSig = drift ? drift.anchorSig : null;

    const caseLine =
      `<b style="color:${tierColor}">${SIM.TIER_NAMES[tier]}</b> — case ${SIM.caseStrength(h).toFixed(0)}/100 ` +
      `<span class="dim">= √(evidence ${h.evidence.toFixed(0)} × identity ${h.identity.toFixed(1)}) · warrant at 70</span>`;

    const fameLine = fame > 0
      ? `“${brand}” fame <b>${fame}</b>/15 — asked for by name, so every deal is +${fame} exposure` +
        (fame >= 8 ? ` · <span class="warn">pattern tax: each famous sale +0.3 identity</span>` : "")
      : `“${brand}” fame 0 — nobody asks for it by name yet`;

    // M3: the lab's paper trail — attribution surface, not suspicion. It proves
    // nothing by itself; it attaches evidence to a person once evidence exists.
    const ptLine = state.paperTrail > 0.01
      ? `<div>lab paper trail: <b>+${state.paperTrail.toFixed(1)}</b> identity — ` +
        `a lease, power bills, deliveries. Paper attaches the file to a person.</div>`
      : "";

    const sigs = Object.entries(h.seizuresBySignature).sort((a, b) => b[1] - a[1]);
    const fileLines = sigs.length === 0
      ? `<div class="dim">No seized product on file. Seizures of matching signatures land here — and compound.</div>`
      : sigs.map(([sig, n]) => {
          const mark = sig === curSig
            ? ` <b class="warn">← your current product</b>`
            : sig === famSig ? ` <b class="warn">← your brand family</b>` : "";
          return `<div>&#128193; <b>${n}</b> linked seizure${n > 1 ? "s" : ""} — ` +
            `signature <span class="dim">${sig}</span>${mark}</div>`;
        }).join("");

    $("caseFile").innerHTML =
      `<h2>The case against you (§4.7 — evidence never decays)</h2>` +
      `<div>${caseLine}</div>` +
      `<div style="margin-top:4px">${fameLine}</div>` + ptLine +
      `<div style="margin-top:6px">${fileLines}</div>`;
  }

  function announceTier() {
    const tier = SIM.caseTier(state.heatState);
    if (tier > state.prevTier) {
      const lines = [
        "", "The precinct has a name for your product now.",
        "Word is someone's asking questions. New faces feel too eager.",
        "You're being watched. Every handoff feels heavier.",
        "They have a warrant. The next cook might get a knock.",
      ];
      $("flavor").textContent = `⚠ ${SIM.TIER_NAMES[tier]}: ${lines[tier]}`;
    }
    state.prevTier = tier;
  }

  // L1: every point attributed to its source — silent pool growth reads as a bug.
  // Shared by retail sales and standing-order deliveries (M3.5).
  function heatAttribution(hr, segName) {
    const heatLines = [];
    if (hr.street > 0.01)
      heatLines.push(`street +${hr.street.toFixed(1)} — ${segName} saw the handoff`);
    if (hr.evidence > 0.01)
      heatLines.push(`evidence +${hr.evidence.toFixed(1)} — seizure #${hr.linkedPrior + 1} on this signature` +
        (hr.linkedPrior > 0 ? ` <b>(file compounding ×${(1 + hr.linkRate * hr.linkedPrior).toFixed(1)})</b>` : ""));
    if (hr.identityFromEvent > 0.01)
      heatLines.push(`identity +${hr.identityFromEvent.toFixed(1)} — someone can put a name to your face`);
    if (hr.identityFromFame > 0.01)
      heatLines.push(`identity +${hr.identityFromFame.toFixed(2)} — the fame tax: a product asked for by name points at its maker`);
    return heatLines.length
      ? heatLines.map(l => `⚠ ${l}`).join("<br>")
      : "no heat created";
  }

  function renderSaleResult(res, brand, segName, hr) {
    $("saleResultWrap").style.display = "block";
    const heatStr = heatAttribution(hr, segName);
    $("saleResult").innerHTML =
      `<h2>Sale Result: “${brand}” → ${segName}</h2>` +
      `<div><b>${res.outcome}</b> · exposure ${res.risks.exposure.toFixed(0)} · ` +
      `moved ${res.moved}u · revenue <b>$${res.revenue}</b>` +
      (res.moved > 0 ? ` · margin ${res.marginPct}%` : "") + `</div>` +
      res.read.map(l => `<div class="dim" style="margin-top:4px">${l}</div>`).join("") +
      `<div style="margin-top:6px">` +
      res.consequences.map(c =>
        `<div class="${c.startsWith("-") ? "warn" : c.startsWith("+") ? "good" : "dim"}">${c}</div>`).join("") +
      `</div><div class="warn" style="margin-top:4px">${heatStr}</div>` +
      `<div class="dim" style="margin-top:2px">stock remaining: ${state.stock}u` +
      (state.stock <= 0 ? ` — <span class="warn">batch gone, cook another</span>` : "") + `</div>`;
  }

  function renderSalesHistory() {
    const tbody = $("salesHistory").querySelector("tbody");
    tbody.innerHTML = "";
    state.sales.forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${s.brand}</td><td>${s.segment}</td><td class="dim">${s.deal}</td>` +
        `<td>${s.exposure}</td><td class="${s.bad ? "warn" : "good"}">${s.outcome}</td>` +
        `<td>${s.moved}</td><td>$${s.revenue}</td><td class="dim">${s.heat}</td>`;
      tbody.append(tr);
    });
  }

  // ---------- actions ----------
  function currentRecipe() {
    return {
      amounts: { ...state.amounts }, mode: state.mode,
      intensity: state.intensity, cleanliness: state.cleanliness, cutRatio: state.cutRatio,
    };
  }

  function refresh(keepActual) {
    if (!keepActual) { state.actual = null; $("logBatch").disabled = true; }
    const expected = SIM.computeProduct(currentRecipe(), false, cookCtx());
    if (!expected) {
      $("genName").textContent = "— set a recipe —";
      $("segments").innerHTML = ""; $("stats").innerHTML = "";
      $("costLine").textContent = ""; $("prodWarnings").textContent = "";
      $("streetRead").textContent = ""; $("archRead").textContent = "";
      $("runBatch").disabled = true;
      $("runBatch").textContent = "⚡ Run Batch";
      return;
    }
    // The button knows what it costs and greys out when the cook is blocked —
    // can't afford it, or the site has no room for it (M3).
    {
      const btn = $("runBatch");
      const site = DATA.sites[state.site];
      const cookCost = Math.round(expected.unitCost * expected.batchUnits);
      const sig = SIM.signatureKey(currentRecipe());
      const carried = state.actual && state.cookedSig === sig ? state.stock : 0;
      const over = SIM.overCapacity(site, carried, expected.batchUnits);
      btn.textContent = `⚡ Run Batch ($${cookCost.toLocaleString()})`;
      btn.disabled = cookCost > state.cash || over > 0;
      btn.title = cookCost > state.cash
        ? `needs $${cookCost.toLocaleString()} — you have $${state.cash.toLocaleString()}. Shrink the sliders or cheapen the recipe.`
        : over > 0
          ? `no room: projected stock ${carried + expected.batchUnits}/${site.stockCap} — sell down or move somewhere bigger`
          : "";
    }
    if (!state.genName || !keepActual) {
      state.genName = NAMES.generate(state.amounts, expected);
      $("genName").textContent = "“" + state.genName + "”";
      if (!$("brandName").value || $("brandName").dataset.auto === "1") {
        $("brandName").value = state.genName;
        $("brandName").dataset.auto = "1";
      }
    }
    renderProduct(expected, state.actual);
    renderSegments(state.actual || expected);
    renderDealHint();
    renderDrift();
    renderCaseFile(); // recipe/brand edits move the "← your product" markers live
  }

  $("brandName").addEventListener("input", () => { $("brandName").dataset.auto = "0"; refresh(true); });

  $("burnBrand").addEventListener("click", () => {
    const brand = $("brandName").value || state.genName;
    if (!brand) return;
    if (SIM.burnBrand(state.brands, brand)) {
      $("flavor").textContent =
        `“${brand}” is dead. The rep, the fame, the street names — gone. The case file it built is not.`;
    } else {
      $("flavor").textContent = `“${brand}” has no reputation to burn.`;
    }
    refresh(true);
  });
  $("reroll").addEventListener("click", () => {
    const expected = SIM.computeProduct(currentRecipe(), false, cookCtx());
    if (!expected) return;
    state.genName = NAMES.generate(state.amounts, expected);
    $("genName").textContent = "“" + state.genName + "”";
    if ($("brandName").dataset.auto !== "0") $("brandName").value = state.genName;
  });

  $("runBatch").addEventListener("click", () => {
    const site = DATA.sites[state.site];
    const preview = SIM.computeProduct(currentRecipe(), false, cookCtx());
    if (!preview) return;
    // Stock accumulates ONLY for the same product signature — leftover units of a
    // different recipe are written off, never silently rebadged as the new product
    // (multi-product stock is banked; rebadging would be a free-money exploit).
    const sig = SIM.signatureKey(currentRecipe());
    const carried = state.actual && state.cookedSig === sig ? state.stock : 0;
    // M3 redline: the stock cap pressures PLANNING — an over-capacity cook is blocked
    // before any time or money is spent, never silently discarded after.
    const over = SIM.overCapacity(site, carried, preview.batchUnits);
    if (over > 0) {
      $("flavor").textContent =
        `Projected stock ${carried + preview.batchUnits}/${site.stockCap} — over capacity by ${over}u. ` +
        `Sell down, shrink the batch, or move somewhere bigger.`;
      return;
    }
    const cookCost = Math.round(preview.unitCost * preview.batchUnits);
    if (cookCost > state.cash) {
      $("flavor").textContent =
        `Can't afford this cook — $${cookCost.toLocaleString()} needed, $${state.cash.toLocaleString()} on hand. Shrink the batch or cheapen the recipe.`;
      return;
    }
    // The cook clock (§4.7.4): a full day passes — streets cool, markets digest, and if
    // there's a warrant out, cooking is when they hit the lab.
    SIM.dayTick(state.clock, state.heatState, state.market);
    chargeRent();
    const chNews = channelNews();
    if (SIM.raidCheck(state.heatState)) {
      // M3: a raid takes everything ON SITE — stock, gear, fine. The loss is
      // player-authored: it equals what you chose to concentrate in one place.
      const losses = SIM.raidLosses(state.gear, state.stock,
        state.actual ? state.actual.unitCost : 0, state.cash);
      const seizedGear = SIM.GEAR_SLOTS
        .filter(s => state.gear[s] > 0)
        .map(s => DATA.equipment[s][state.gear[s]].name);
      state.cash = Math.max(0, state.cash - losses.fine);
      state.stock = 0;
      state.actual = null;
      state.gear = SIM.newFreeLoadout(); // anti-death: you can always scrounge jars
      state.gearOwned = { heat: [true, false, false], glass: [true, false, false] };
      SIM.applyRaid(state.heatState);
      state.prevTier = SIM.caseTier(state.heatState);
      $("saleResultWrap").style.display = "block";
      $("saleResult").innerHTML =
        `<h2 style="color:#e07a5f">&#128680; RAID — ${state.site}</h2>` +
        `<div>They hit the lab mid-cook. Everything on site went out the door in boxes:</div>` +
        `<div class="warn">− ${losses.stockLost}u of product ($${losses.stockValue.toLocaleString()} sunk)</div>` +
        (seizedGear.length
          ? `<div class="warn">− ${seizedGear.join(", ")} — $${losses.gearValue.toLocaleString()} of gear, seized</div>`
          : `<div class="dim">− no gear worth taking (scavenged kit survives by being worthless)</div>`) +
        `<div class="warn">− $${losses.fine.toLocaleString()} in fines and lawyers</div>` +
        `<div class="dim" style="margin-top:4px">The prosecution played its hand — the case file thins out. They still know your face.` +
        (site.rent ? ` The rent, insultingly, keeps burning.` : "") + `</div>` +
        `<div class="good" style="margin-top:4px">The career continues. Back to scrounged jars — cook smarter.</div>`;
      $("flavor").textContent = "";
      renderLab();
      refresh(false);
      renderHeat();
      return;
    }
    const actual = SIM.computeProduct(currentRecipe(), true, cookCtx());
    state.cash -= cookCost;
    state.actual = actual;
    const writtenOff = state.stock - carried;
    state.stock = carried + actual.batchUnits; // same-signature stock accumulates (M3)
    state.cookedSig = sig;
    // M3: the paper trail — cooking at a named address attaches the file to a person.
    const pt = SIM.applyPaperTrail(state.heatState, site.paperTrail);
    state.paperTrail += pt;
    $("logBatch").disabled = false;
    $("flavor").innerHTML = `Cooked ${actual.batchUnits}u for $${cookCost.toLocaleString()}.` +
      (writtenOff > 0 ? ` Wrote off ${writtenOff}u of the old product.` : "") +
      (site.rent ? ` Rent −$${site.rent}.` : "") +
      (pt > 0 ? ` Paper trail +${pt} identity — the ${state.site} has your name near it.` : "") +
      chNews;
    refresh(true);
    renderHeat();
    announceTier();
  });

  $("layLow").addEventListener("click", () => {
    if (state.cash < 150) return;
    state.cash -= 150;
    const streetBefore = { ...state.heatState.street };
    const pressureBefore = {};
    for (const s in DATA.segments) pressureBefore[s] = SIM.floodPressure(state.market, s);
    SIM.layLow(state.heatState);
    SIM.dayTick(state.clock, state.heatState, state.market);
    const rent = chargeRent(); // M3: laying low finally costs what §4.7.6 said it should
    const cooled = Object.entries(streetBefore)
      .filter(([, v]) => v >= 1)
      .map(([s, v]) => `${s} ${v.toFixed(0)}→${state.heatState.street[s].toFixed(0)}`)
      .join(" · ");
    const recovered = Object.entries(pressureBefore)
      .filter(([, v]) => v > 0.15)
      .map(([s]) => s).join(", ");
    $("flavor").innerHTML =
      (cooled ? `Laid low. Streets cooled: ${cooled}.` : "Laid low. The streets were already cold.") +
      (recovered ? ` Markets breathing again: ${recovered}.` : "") +
      (rent ? ` Rent −$${rent} — the ${state.site} bleeds even when idle.` : "") +
      " The file doesn't shrink." + channelNews();
    renderHeat();
    refresh(true);
  });

  function sell(segName, evalResult) {
    const brand = $("brandName").value || state.genName;
    const product = state.actual;
    if (!product) return;

    // §4.6: the deal is a choice, then a roll — not a free action.
    const res = SIM.resolveDeal(product,
      { price: evalResult.price, estUnits: evalResult.estUnits, stock: state.stock },
      state.deal,
      { fame: brandFame(brand), loyalty: DATA.segments[segName].loyalty,
        heatMod: SIM.heatExposure(state.heatState, segName) });

    // consequences land (§4.7: the deltas get consumed)
    state.stock = Math.max(0, state.stock - res.moved - res.unitsLost);
    state.cash += res.revenue;
    // §2.5 meets §4.7: family variants share the brand's case file at reduced link
    // strength; a genuinely different product starts its own (weaker) chain.
    const drift = driftInfo();
    const inFamily = drift && drift.d < 0.30;
    const heatReport = SIM.applyDeal(state.heatState, segName, res.heatDelta, {
      completed: res.moved > 0,
      signature: inFamily ? drift.anchorSig : SIM.signatureKey(currentRecipe()),
      fame: brandFame(brand),
      trace: product.trace, // distinctive product → seizures link harder
      linkScale: inFamily ? Math.max(0.4, 1 - drift.d * 2) : 1,
    });

    if (res.moved > 0) {
      SIM.recordSale(state.market, segName, res.moved, product.effects); // floods THIS profile
      const repBefore = SIM.brandRep(state.brands, brand, segName);
      const fameBefore = brandFame(brand);
      const brandEvents = SIM.recordBrandSale(state.brands, brand, segName, {
        recipe: currentRecipe(),
        size: state.deal.size,
        moved: res.moved,
        fit: evalResult.effectFit, // F13 progress credit — wanted product builds the name faster
      });
      res.read.push(...brandEvents);
      // F14: prestige velocity is the premium lane's PAY — show it like money.
      const repGain = SIM.brandRep(state.brands, brand, segName) - repBefore;
      const fameNow = brandFame(brand);
      if (repGain > 0.05) {
        let prestige = `&#128200; +${repGain.toFixed(1)} ${segName} rep` +
          (fameNow > fameBefore ? ` · fame ${fameNow}` : "");
        const chDef = CHANNEL_BY_SEG[segName];
        if (chDef) {
          const st = state.channels[chDef.name];
          const un = SIM.channelUnlocked(chDef, state.brands);
          if (!un.unlocked && !st.offer && !st.active) {
            const pct = Math.round(Math.min(1, un.repNow / chDef.unlockRep) * 100);
            prestige += ` · <b>${chDef.name} ${pct}% unlocked</b> ($${Math.round(chDef.payMult * 26)}/u)`;
          }
        }
        res.read.push(prestige);
      }
    }

    // deals cost time (M2.5a): every handoff — clean or blown — burns part of the day
    if (SIM.dealTick(state.clock, state.heatState, state.market)) {
      const rent = chargeRent(); // M3: the day rolled, the rent burns
      res.read.push(`The day turns — Day ${state.clock.day}.` +
        (rent ? ` Rent −$${rent}.` : "") + ` Streets cool a little; markets digest.` + channelNews());
    }

    state.sales.unshift({
      brand, segment: segName,
      deal: `${state.deal.location} / ${state.deal.buyer} / ${state.deal.size}`,
      exposure: res.risks.exposure.toFixed(0),
      outcome: res.outcome,
      bad: res.heatDelta.street + res.heatDelta.evidence + res.heatDelta.identity > 0,
      moved: res.unitsLost > 0 ? `${res.moved}u (−${res.unitsLost} lost)` : `${res.moved}u`,
      revenue: res.revenue,
      heat: `+${res.heatDelta.street}/+${res.heatDelta.evidence}/+${res.heatDelta.identity}`,
    });

    renderSaleResult(res, brand, segName, heatReport);
    renderSalesHistory();
    renderNotebook(); // keep the Revenue column live as money comes in
    renderHeat();
    $("flavor").textContent = "";
    announceTier();
    refresh(true);
  }

  // ---------- notebook ----------
  $("logBatch").addEventListener("click", () => {
    if (!state.actual) return;
    const expected = SIM.computeProduct(currentRecipe(), false, cookCtx());
    const a = state.actual, q = a.quality;
    let bestSeg = "—", bestMargin = -1;
    const nbBrand = $("brandName").value || state.genName || "";
    for (const s in DATA.segments) {
      const r = SIM.evalSegment(a, s, state.market, SIM.brandRep(state.brands, nbBrand, s));
      if (r.purityOk && r.revenue > 0 && r.marginPct > bestMargin) { bestMargin = r.marginPct; bestSeg = `${s} (${r.marginPct}%)`; }
    }
    const arch = SIM.archetypeRead(a);
    const recipeStr = Object.entries(state.amounts).filter(([, v]) => v > 0)
      .map(([k, v]) => `${k.split(" ")[0]} ${v}`).join(", ");
    state.notebook.push({
      brand: $("brandName").value || state.genName,
      gen: state.genName,
      recipe: recipeStr,
      process: `${state.mode} I${state.intensity} C${state.cleanliness} K${state.cutRatio}`,
      expected: `pot ${fmtBand(expected.quality.pot, expected.band)} · pur ${fmtBand(expected.quality.pur, expected.band)} · tox ${fmtBand(expected.quality.tox, expected.band)}`,
      actual: `pot ${q.pot.toFixed(0)} · pur ${q.pur.toFixed(0)} · tox ${q.tox.toFixed(0)} · $${a.unitCost.toFixed(2)}/u`,
      arch: arch.read,
      best: bestSeg,
      snapshot: currentRecipe(),
    });
    renderNotebook();
    $("flavor").textContent = `Logged “${$("brandName").value || state.genName}” to the notebook.`;
  });

  function renderNotebook() {
    const tbody = $("notebook").querySelector("tbody");
    tbody.innerHTML = "";
    state.notebook.forEach(row => {
      // real money, not a projection: what this brand has actually earned to date
      const revenue = state.sales.filter(s => s.brand === row.brand)
        .reduce((a, s) => a + s.revenue, 0);
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.brand}</td><td class="dim">${row.gen}</td><td>${row.recipe}</td>` +
        `<td>${row.process}</td><td class="exp">${row.expected}</td><td class="actual">${row.actual}</td>` +
        `<td class="archline">${row.arch}</td><td>${row.best}</td>` +
        `<td class="good">$${revenue.toLocaleString()}</td>`;
      const td = document.createElement("td");
      const btn = document.createElement("button");
      btn.textContent = "Load";
      btn.addEventListener("click", () => loadRecipe(row.snapshot));
      td.append(btn); tr.append(td); tbody.append(tr);
    });
  }

  function loadRecipe(snap) {
    Object.assign(state.amounts, snap.amounts);
    state.mode = snap.mode; state.intensity = snap.intensity;
    state.cleanliness = snap.cleanliness; state.cutRatio = snap.cutRatio;
    // rebuild left panel to reflect loaded values
    ingBox.innerHTML = "";
    for (const ing in DATA.ingredients)
      ingBox.append(slider(ing, state.amounts[ing], 0, 100, v => (state.amounts[ing] = v)));
    knobsBox.innerHTML = "";
    knobsBox.append(
      slider("Intensity", state.intensity, 0, 100, v => (state.intensity = v)),
      slider("Cleanliness", state.cleanliness, 0, 100, v => (state.cleanliness = v)),
      slider("Cut Ratio %", state.cutRatio, 0, 60, v => (state.cutRatio = v)),
    );
    [...modesBox.querySelectorAll("input")].forEach((r, i) =>
      (r.checked = ["Rushed", "Standard", "Attended"][i] === state.mode));
    $("flavor").textContent = "Recipe loaded from notebook. Tweak and run.";
    refresh(false);
  }

  renderLab();
  renderHeat();
  refresh(false);
})();
