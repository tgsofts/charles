const Sim4 = (() => {
  const state = {
    delay: 100,
    rate: 120,
    metro: "off",
    running: true,
    time: 0,
    lastBeat: -1
  };

  function getControls(dict) {
    return [
      { key: "delay", label: dict.delayLabel, min: 0, max: 250, step: 10, unit: "ms", val: state.delay },
      { key: "rate", label: dict.rateLabel, min: 60, max: 220, step: 10, unit: "spm", val: state.rate },
      {
        key: "metro", label: dict.metronomeLabel, type: "toggle", val: state.metro,
        options: [
          { value: "on", label: dict.on },
          { value: "off", label: dict.off }
        ]
      }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "metro" ? val : parseFloat(val);
  }

  function reset() {
    state.delay = 100;
    state.rate = 120;
    state.metro = "off";
    state.running = true;
    state.time = 0;
    state.lastBeat = -1;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    const idealDelay = 110;
    const ratePenalty = Math.max(0, (state.rate - 135) * 0.45);
    const dafBonus = state.delay > 0 ? Math.max(0, 28 - Math.abs(state.delay - idealDelay) * 0.2) : 0;
    const fluency = Math.min(99, Math.max(40, Math.round(72 - ratePenalty + dafBonus)));

    return [
      { label: dict.delayLabel, value: `${state.delay} ms` },
      { label: dict.syllablesPerMin, value: `${state.rate}` },
      { label: dict.fluencyIndex, value: `${fluency}%` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.time += dt;
    const beatInterval = 60 / state.rate;
    const beatIdx = Math.floor(state.time / beatInterval);
    if (beatIdx !== state.lastBeat) {
      state.lastBeat = beatIdx;
      if (state.metro === "on") SoundFX.pop(520);
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 60, gw = w - 120;
    const ySpeech = 145;
    const yEcho = 290;

    // Labels
    ctx.font = "bold 14px sans-serif";
    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "left";
    ctx.fillText("🗣️ Speech Output (הפקת דיבור)", padL, ySpeech - 55);
    ctx.fillText(`🎧 Auditory Feedback (משוב מושהה: ${state.delay}ms)`, padL, yEcho - 55);

    const freq = (state.rate / 60) * 1.6;
    const delayShift = (state.delay / 250) * 95;

    // Speech wave
    ctx.beginPath();
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3.5;
    for (let x = 0; x <= gw; x++) {
      const env = Math.max(0, Math.sin((x / gw) * Math.PI * freq * 2 - state.time * freq * 4));
      const carrier = Math.sin(x * 0.14 - state.time * 18);
      const y = ySpeech - env * carrier * 42;
      if (x === 0) ctx.moveTo(padL + x, y); else ctx.lineTo(padL + x, y);
    }
    ctx.stroke();

    // Delayed feedback wave
    ctx.beginPath();
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 3;
    for (let x = 0; x <= gw; x++) {
      const sx = x - delayShift;
      const env = sx < 0 ? 0 : Math.max(0, Math.sin((sx / gw) * Math.PI * freq * 2 - state.time * freq * 4));
      const carrier = Math.sin(sx * 0.14 - state.time * 18);
      const y = yEcho - env * carrier * 38;
      if (x === 0) ctx.moveTo(padL + x, y); else ctx.lineTo(padL + x, y);
    }
    ctx.stroke();

    // Delay arrow indicator
    if (state.delay > 0) {
      const ax = padL + 180;
      ctx.strokeStyle = "#64748b";
      ctx.setLineDash(new Array(5, 5));
      ctx.beginPath();
      ctx.moveTo(ax, ySpeech + 15);
      ctx.lineTo(ax + delayShift, yEcho - 15);
      ctx.stroke();
      ctx.setLineDash(new Array());
    }
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
