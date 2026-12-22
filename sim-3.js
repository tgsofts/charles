const Sim3 = (() => {
  let audioCtx = null;
  const state = {
    f0: 140,
    pressure: 7,
    tension: 55,
    listen: "off",
    running: true,
    phase: 0
  };

  function playGlottalPulse() {
    if (document.getElementById("btn-sound")?.textContent === "🔇") return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      osc.type = state.tension > 75 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(state.f0, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(state.tension > 75 ? 2400 : 1100, now);

      const vol = Math.min(0.35, 0.04 + state.pressure * 0.018);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    } catch {}
  }

  function getControls(dict) {
    return [
      { key: "f0", label: dict.f0Label, min: 80, max: 360, step: 5, unit: "Hz", val: state.f0 },
      { key: "pressure", label: dict.pressureLabel, min: 2, max: 16, step: 1, unit: "cmH₂O", val: state.pressure },
      { key: "tension", label: dict.tensionLabel, min: 20, max: 100, step: 5, unit: "%", val: state.tension },
      {
        key: "listen", label: dict.playTone, type: "toggle", val: state.listen,
        options: [{ value: "on", label: "🎙️ " + dict.playTone }]
      }
    ];
  }

  function setParam(key, val) {
    if (key === "listen") {
      playGlottalPulse();
      return;
    }
    state[key] = parseFloat(val);
    playGlottalPulse();
  }

  function reset() {
    state.f0 = 140;
    state.pressure = 7;
    state.tension = 55;
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    let reg = dict.maleRange;
    if (state.f0 > 255) reg = dict.childRange;
    else if (state.f0 > 165) reg = dict.femaleRange;

    let mode = dict.voiceModal;
    if (state.tension > 78) mode = dict.voicePressed;
    else if (state.tension < 38 || state.pressure < 4) mode = dict.voiceBreathy;

    return [
      { label: dict.f0Label, value: `${state.f0} Hz` },
      { label: dict.pitchClass, value: reg },
      { label: dict.voiceType, value: mode }
    ];
  }

  function update(dt) {
    if (state.running) state.phase += dt * (state.f0 * 0.14);
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // Left side: Superior view of Vocal Folds
    const cx = 230, cy = 220;
    const foldLen = 145 - (state.f0 - 80) * 0.14;
    const amp = (state.pressure / 16) * (1.25 - state.tension / 130) * 26;
    const gap = Math.max(0, Math.sin(state.phase) * amp + (state.tension < 38 ? 6 : 0));

    // Laryngeal ring
    ctx.beginPath();
    ctx.arc(cx, cy, 130, 0, Math.PI * 2);
    ctx.fillStyle = "#fce7f3";
    ctx.fill();
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Glottal dark opening
    ctx.beginPath();
    ctx.moveTo(cx, cy - foldLen / 2);
    ctx.quadraticCurveTo(cx - gap, cy, cx, cy + foldLen / 2);
    ctx.quadraticCurveTo(cx + gap, cy, cx, cy - foldLen / 2);
    ctx.fillStyle = "#1e1b4b";
    ctx.fill();

    // Left and right vocal folds
    ctx.lineWidth = 10;
    ctx.strokeStyle = state.tension > 78 ? "#dc2626" : "#db2777";
    ctx.beginPath();
    ctx.moveTo(cx, cy - foldLen / 2);
    ctx.quadraticCurveTo(cx - gap - 6, cy, cx - 8, cy + foldLen / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy - foldLen / 2);
    ctx.quadraticCurveTo(cx + gap + 6, cy, cx + 8, cy + foldLen / 2);
    ctx.stroke();

    // Right side: Acoustic glottal waveform
    const wx = 420, wy = 220, ww = 330, wh = 120;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.strokeRect(wx, wy - wh, ww, wh * 2);

    ctx.beginPath();
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 3;
    const cycles = (state.f0 / 80) * 2.2;
    for (let x = 0; x <= ww; x++) {
      const t = (x / ww) * Math.PI * 2 * cycles - state.phase;
      const wave = state.tension > 78
        ? Math.sin(t) + 0.45 * Math.sin(2 * t) + 0.25 * Math.sin(3 * t)
        : Math.sin(t) + 0.2 * Math.sin(2 * t);
      const y = wy - wave * (state.pressure * 4.5);
      if (x === 0) ctx.moveTo(wx + x, y); else ctx.lineTo(wx + x, y);
    }
    ctx.stroke();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
