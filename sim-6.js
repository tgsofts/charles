const Sim6 = (() => {
  let audioCtx = null;
  const state = {
    vot: 15,
    burst: 75,
    playSyll: "off",
    running: true,
    cursor: 0
  };

  function playVOTSyllable() {
    if (document.getElementById("btn-sound")?.textContent === "🔇") return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const burstTime = now + 0.08;
      const voiceStart = burstTime + state.vot / 1000;

      // Noise burst at release
      const bufSize = Math.floor(audioCtx.sampleRate * 0.025);
      const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (state.burst / 100);
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.35, burstTime);
      nGain.gain.exponentialRampToValueAtTime(0.001, burstTime + 0.025);
      noise.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(burstTime);

      // Voicing / Vowel /a/
      const osc = audioCtx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, voiceStart);
      const filt = audioCtx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(750, voiceStart);
      filt.Q.setValueAtTime(4, voiceStart);

      const vGain = audioCtx.createGain();
      vGain.gain.setValueAtTime(0.001, voiceStart);
      vGain.gain.exponentialRampToValueAtTime(0.32, voiceStart + 0.03);
      vGain.gain.exponentialRampToValueAtTime(0.001, voiceStart + 0.35);

      osc.connect(filt);
      filt.connect(vGain);
      vGain.connect(audioCtx.destination);
      osc.start(voiceStart);
      osc.stop(voiceStart + 0.36);
    } catch {}
  }

  function getControls(dict) {
    return [
      { key: "vot", label: dict.votLabel, min: -50, max: 100, step: 5, unit: "ms", val: state.vot },
      { key: "burst", label: dict.burstLevel, min: 20, max: 100, step: 5, unit: "%", val: state.burst },
      {
        key: "playSyll", label: dict.playSyllable, type: "toggle", val: state.playSyll,
        options: [{ value: "on", label: "🔊 " + dict.playSyllable }]
      }
    ];
  }

  function setParam(key, val) {
    if (key === "playSyll") {
      playVOTSyllable();
      return;
    }
    state[key] = parseFloat(val);
    playVOTSyllable();
  }

  function reset() {
    state.vot = 15;
    state.burst = 75;
    state.running = true;
    state.cursor = 0;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    let cls = dict.shortLag;
    if (state.vot < 0) cls = dict.preVoiced;
    else if (state.vot > 35) cls = dict.longLag;

    return [
      { label: dict.votLabel, value: `${state.vot > 0 ? "+" : ""}${state.vot} ms` },
      { label: dict.consonantClass, value: cls },
      { label: dict.burstLevel, value: `${state.burst}%` }
    ];
  }

  function update(dt) {
    if (state.running) {
      state.cursor = (state.cursor + dt * 0.45) % 1;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 65, gw = w - 130;
    // Timeline: -70ms to +150ms (span = 220ms)
    const msToX = (ms) => padL + ((ms + 70) / 220) * gw;
    const burstX = msToX(0);
    const voiceX = msToX(state.vot);

    // Axis ticks
    ctx.strokeStyle = "#cbd5e1";
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    for (let ms = -60; ms <= 140; ms += 20) {
      const x = msToX(ms);
      ctx.beginPath(); ctx.moveTo(x, 45); ctx.lineTo(x, 385); ctx.stroke();
      ctx.fillText(`${ms}ms`, x, 405);
    }

    // Track 1: Oral Air Pressure / Burst
    const y1 = 135;
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("1. Oral Burst Release (שחרור חסימת אוויר t = 0ms)", padL, y1 - 52);

    ctx.beginPath();
    ctx.strokeStyle = "#0891b2";
    ctx.lineWidth = 3;
    for (let x = 0; x <= gw; x++) {
      const px = padL + x;
      const dist = px - burstX;
      let y = y1;
      if (dist >= 0 && dist < 24) {
        y = y1 + (Math.sin(dist * 2.7) * (state.burst * 0.45) * (1 - dist / 24));
      }
      if (x === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    }
    ctx.stroke();

    // Track 2: Vocal Fold Vibration
    const y2 = 285;
    ctx.fillText(`2. Vocal Fold Vibration (תחילת רטט מיתרים: ${state.vot}ms)`, padL, y2 - 52);

    ctx.beginPath();
    ctx.strokeStyle = "#7c3aed";
    ctx.lineWidth = 3;
    for (let x = 0; x <= gw; x++) {
      const px = padL + x;
      let y = y2;
      if (px >= voiceX) {
        const ramp = Math.min(1, (px - voiceX) / 25);
        y = y2 - Math.sin((px - voiceX) * 0.35) * 36 * ramp;
      }
      if (x === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    }
    ctx.stroke();

    // VOT Highlight Region between burstX and voiceX
    const leftX = Math.min(burstX, voiceX);
    const spanW = Math.abs(voiceX - burstX);
    ctx.fillStyle = state.vot < 0 ? "rgba(16, 185, 129, 0.18)" : state.vot > 35 ? "rgba(239, 68, 68, 0.18)" : "rgba(59, 130, 246, 0.18)";
    ctx.fillRect(leftX, 55, spanW, 320);

    // Burst marker line
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(burstX, 55); ctx.lineTo(burstX, 375); ctx.stroke();

    // Animated sweep cursor
    if (state.running) {
      const sx = padL + state.cursor * gw;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, 50); ctx.lineTo(sx, 380); ctx.stroke();
    }
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

