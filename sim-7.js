const Sim7 = (() => {
  const state = {
    age: 24,
    richness: 75,
    running: true,
    pulse: 0
  };

  function getControls(dict) {
    return [
      { key: "age", label: dict.ageMonths, min: 6, max: 60, step: 2, unit: "m", val: state.age },
      { key: "richness", label: dict.inputRichness, min: 30, max: 100, step: 5, unit: "%", val: state.richness }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
  }

  function reset() {
    state.age = 24;
    state.richness = 75;
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function calcVocab(age, richness) {
    const factor = 0.65 + (richness / 100) * 0.55;
    if (age < 10) return Math.round(age * 0.4);
    const raw = 2600 / (1 + Math.exp(-0.14 * (age - 31)));
    return Math.round(raw * factor);
  }

  function calcMLU(age, richness) {
    const factor = 0.8 + (richness / 100) * 0.3;
    const base = Math.max(1.0, (age / 12) * 1.05);
    return Math.min(5.5, base * factor).toFixed(1);
  }

  function getMetrics(dict) {
    const vocab = calcVocab(state.age, state.richness);
    const mlu = calcMLU(state.age, state.richness);
    let stage = "מלמול (Babbling)";
    if (state.age >= 48) stage = "סיפור ומשפטים מורכבים";
    else if (state.age >= 30) stage = "משפטים בני 3–4 מילים";
    else if (state.age >= 18) stage = "פרץ לקסיקלי וצירופים";
    else if (state.age >= 11) stage = "מילים ראשונות";

    return [
      { label: dict.vocabSize, value: `~${vocab}` },
      { label: dict.mluScore, value: `${mlu}` },
      { label: dict.milestoneStage, value: stage }
    ];
  }

  function update(dt) {
    if (state.running) state.pulse += dt * 4;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 75, padR = 50, padT = 40, padB = 50;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    const ageToX = (a) => padL + ((a - 6) / 54) * gw;
    const vocabToY = (v) => padT + gh - (Math.min(3200, v) / 3200) * gh;

    // Grid
    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "right";
    for (let v = 0; v <= 3000; v += 600) {
      const y = vocabToY(v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + gw, y); ctx.stroke();
      ctx.fillText(`${v}`, padL - 10, y + 4);
    }

    ctx.textAlign = "center";
    for (let a = 6; a <= 60; a += 6) {
      const x = ageToX(a);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + gh); ctx.stroke();
      ctx.fillText(`${a}m`, x, padT + gh + 20);
    }

    // Typical reference band (50% vs 100% richness)
    ctx.beginPath();
    for (let a = 6; a <= 60; a += 2) {
      const x = ageToX(a), y = vocabToY(calcVocab(a, 100));
      if (a === 6) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let a = 60; a >= 6; a -= 2) {
      const x = ageToX(a), y = vocabToY(calcVocab(a, 45));
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(99, 102, 241, 0.12)";
    ctx.fill();

    // Active growth curve
    ctx.beginPath();
    ctx.strokeStyle = "#4f46e5";
    ctx.lineWidth = 3.5;
    for (let a = 6; a <= 60; a += 1) {
      const x = ageToX(a), y = vocabToY(calcVocab(a, state.richness));
      if (a === 6) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current age point
    const cx = ageToX(state.age);
    const cy = vocabToY(calcVocab(state.age, state.richness));
    const r = 9 + (state.running ? Math.sin(state.pulse) * 2.5 : 0);

    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(79, 70, 229, 0.25)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#4338ca";
    ctx.fill();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

