// PURITY Milestone-0 sandbox — UI wiring. All game logic lives in sim.js.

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
    saleCounts: {},        // `${brand}|${segment}` → n, feeds slang stub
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

  const ingBox = $("ingredients");
  for (const ing in DATA.ingredients)
    ingBox.append(slider(ing, state.amounts[ing], 0, 100, v => (state.amounts[ing] = v)));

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

  // ---------- center: product card ----------
  const fmtBand = (v, band) => `${Math.max(0, v - band).toFixed(0)}–${Math.min(100, v + band).toFixed(0)}`;

  function renderProduct(expected, actual) {
    const p = actual || expected;
    $("streetRead").textContent = "street read: " + SIM.streetRead(p);
    const arch = SIM.archetypeRead(p);
    $("archRead").textContent = `known analog: ${arch.read} (d=${arch.dist})`;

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
    $("costLine").innerHTML =
      `unit cost <b>$${p.unitCost.toFixed(2)}</b> · yield ×${p.yieldMult.toFixed(2)} · traceability ${p.trace.toFixed(0)}`;

    const warns = [];
    if (p.quality.tox >= 50) warns.push("OD risk — bodies bring heat");
    if (p.trace >= 60) warns.push("highly traceable signature (Milestone 1)");
    if (p.cutFlag) warns.push("heavy cut — scandal risk");
    $("prodWarnings").innerHTML = warns.map(w => `<div class="warn">⚠ ${w}</div>`).join("");
  }

  // ---------- right: segments ----------
  function renderSegments(product) {
    const box = $("segments");
    box.innerHTML = "";
    if (!product) return;
    for (const segName in DATA.segments) {
      const r = SIM.evalSegment(product, segName, state.market);
      const div = document.createElement("div");
      div.className = "seg";
      const fits = `effect ${(r.effectFit * 100).toFixed(0)}% · quality ${(r.qualityFit * 100).toFixed(0)}% · ` +
                   `risk ${(r.riskFit * 100).toFixed(0)}% · novelty ${(r.novelty * 100).toFixed(0)}%`;
      const money = r.purityOk
        ? `sell <b>$${r.price.toFixed(2)}</b>/u · margin <b class="${r.marginPct > 0 ? "good" : "warn"}">${r.marginPct}%</b> · est ${r.estUnits}u → ~$${r.revenue}`
        : `<span class="warn">no sale</span>`;
      div.innerHTML = `<h3>${segName}</h3><div class="fits">${fits}</div><div>${money}</div>` +
        r.warnings.map(w => `<div class="warn">⚠ ${w}</div>`).join("");
      const btn = document.createElement("button");
      btn.textContent = `Sell batch to ${segName}`;
      btn.disabled = !state.actual || !r.purityOk || r.estUnits <= 0;
      btn.addEventListener("click", () => sell(segName, r));
      div.append(btn);
      box.append(div);
    }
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
    const expected = SIM.computeProduct(currentRecipe(), false);
    if (!expected) {
      $("genName").textContent = "— set a recipe —";
      $("segments").innerHTML = ""; $("stats").innerHTML = "";
      $("costLine").textContent = ""; $("prodWarnings").textContent = "";
      $("streetRead").textContent = ""; $("archRead").textContent = "";
      return;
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
  }

  $("brandName").addEventListener("input", () => ($("brandName").dataset.auto = "0"));
  $("reroll").addEventListener("click", () => {
    const expected = SIM.computeProduct(currentRecipe(), false);
    if (!expected) return;
    state.genName = NAMES.generate(state.amounts, expected);
    $("genName").textContent = "“" + state.genName + "”";
    if ($("brandName").dataset.auto !== "0") $("brandName").value = state.genName;
  });

  $("runBatch").addEventListener("click", () => {
    const actual = SIM.computeProduct(currentRecipe(), true);
    if (!actual) return;
    state.actual = actual;
    $("logBatch").disabled = false;
    $("flavor").textContent = "";
    refresh(true);
  });

  function sell(segName, evalResult) {
    SIM.recordSale(state.market, segName);
    const brand = $("brandName").value || state.genName;
    const key = brand + "|" + segName;
    state.saleCounts[key] = (state.saleCounts[key] || 0) + 1;
    const line = NAMES.slang(brand, segName, state.saleCounts[key]);
    $("flavor").textContent = line ||
      `Sold ~${evalResult.estUnits}u of “${brand}” to ${segName} for ~$${evalResult.revenue}.`;
    refresh(true);
  }

  $("shiftTrend").addEventListener("click", () => {
    SIM.shiftTrend(state.market);
    $("flavor").textContent = "The street's tastes shifted. Saturation reset.";
    refresh(true);
  });

  // ---------- notebook ----------
  $("logBatch").addEventListener("click", () => {
    if (!state.actual) return;
    const expected = SIM.computeProduct(currentRecipe(), false);
    const a = state.actual, q = a.quality;
    let bestSeg = "—", bestMargin = -1;
    for (const s in DATA.segments) {
      const r = SIM.evalSegment(a, s, state.market);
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
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.brand}</td><td class="dim">${row.gen}</td><td>${row.recipe}</td>` +
        `<td>${row.process}</td><td class="exp">${row.expected}</td><td class="actual">${row.actual}</td>` +
        `<td class="archline">${row.arch}</td><td>${row.best}</td>`;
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

  refresh(false);
})();
