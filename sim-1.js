const Sim1 = (() => {
  let audioCtx = null;
  const state = {
    freq: 1000,
    db: 20,
    ear: "right",
    tone: "off",
    running: true,
    phase: 0
  };

  function triggerPureTone() {
    if (document.getElementById("btn-sound")?.textContent === "🔇") return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(state.freq, audioCtx.currentTime);
      const amp = Math.max(0.005, Math.min(0.28, (state.db + 10) / 380));
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(amp, audioCtx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.58);
    } catch {}
  }

  function getControls(dict) {
    return [
      { key: "freq", label: dict.freq, min: 250, max: 8000, step: 250, unit: "Hz", val: state.freq },
      { key: "db", label: dict.level, min: -10, max: 110, step: 5, unit: "dB HL", val: state.db },
      {
        key: "ear", label: dict.ear, type: "toggle", val: state.ear,
        options: [
          { value: "right", label: dict.rightEar },
          { value: "left", label: dict.leftEar }
        ]
      },
      {
        key: "tone", label: dict.playTone, type: "toggle", val: state.tone,
        options: [
          { value: "on", label: "🔊 " + dict.playTone }
        ]
      }
    ];
  }

  function setParam(key, val) {
    if (key === "tone") {
      state.tone = "off";
      triggerPureTone();
      return;
    }
    if (key === "freq" || key === "db") {
      state[key] = parseFloat(val);
      triggerPureTone();
    } else {
      state[key] = val;
    }
  }

  function reset() {
    state.freq = 1000;
    state.db = 20;
    state.ear = "right";
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    let sev = dict.sevNormal;
    if (state.db > 85) sev = dict.sevProfound;
    else if (state.db > 65) sev = dict.sevSevere;
    else if (state.db > 40) sev = dict.sevMod;
    else if (state.db > 20) sev = dict.sevMild;

    let access = dict.audible;
    if (state.db > 55) access = dict.inaudible;
    else if (state.db > 30) access = dict.partial;

    return [
      { label: dict.freq, value: `${state.freq} Hz` },
      { label: dict.severity, value: sev },
      { label: dict.audibility, value: access }
    ];
  }

  function update(dt) {
    if (state.running) state.phase += dt * 4;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 75, padR = 45, padT = 35, padB = 45;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    const freqs = new Array(250, 500, 1000, 2000, 4000, 8000);
    const freqToX = (f) => {
      const idx = Math.log2(f / 250) / Math.log2(8000 / 250);
      return padL + idx * gw;
    };
    const dbToY = (d) => padT + ((d + 10) / 120) * gh;

    // Normal zone shading
    ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
    ctx.fillRect(padL, dbToY(-10), gw, dbToY(20) - dbToY(-10));

    // Grid
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "right";

    for (let d = -10; d <= 110; d += 10) {
      const y = dbToY(d);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + gw, y);
      ctx.stroke();
      if (d % 20 === 0 || d === -10) ctx.fillText(`${d} dB`, padL - 10, y + 4);
    }

    ctx.textAlign = "center";
    freqs.forEach((f) => {
      const x = freqToX(f);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + gh);
      ctx.stroke();
      ctx.fillText(f >= 1000 ? `${f / 1000}kHz` : `${f}Hz`, x, padT - 12);
    });

    // Speech Banana polygon
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(freqToX(250), dbToY(25));
    ctx.bezierCurveTo(freqToX(500), dbToY(20), freqToX(2000), dbToY(18), freqToX(6000), dbToY(25));
    ctx.bezierCurveTo(freqToX(7000), dbToY(45), freqToX(3000), dbToY(52), freqToX(1000), dbToY(55));
    ctx.bezierCurveTo(freqToX(450), dbToY(52), freqToX(250), dbToY(42), freqToX(250), dbToY(25));
    ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
    ctx.fill();
    ctx.strokeStyle = "rgba(234, 179, 8, 0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Phoneme markers inside speech banana
    const phonemes = [
      { label: "m / n / u", f: 320, d: 35 },
      { label: "a / o", f: 850, d: 42 },
      { label: "g / k / r", f: 1600, d: 36 },
      { label: "p / t / ʃ", f: 3000, d: 34 },
      { label: "s / f / θ", f: 5200, d: 32 }
    ];
    ctx.font = "bold 12px sans-serif";
    phonemes.forEach((p) => {
      const px = freqToX(p.f);
      const py = dbToY(p.d);
      const missed = state.db > p.d + 5 && Math.abs(Math.log2(state.freq / p.f)) < 1.2;
      ctx.fillStyle = missed ? "#dc2626" : "#854d0e";
      ctx.fillText(p.label, px, py);
    });

    // Current threshold marker
    const cx = freqToX(state.freq);
    const cy = dbToY(state.db);
    const pulse = state.running ? Math.sin(state.phase) * 4 : 0;

    ctx.strokeStyle = state.ear === "right" ? "#ef4444" : "#2563eb";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 14 + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = state.ear === "right" ? "rgba(239,68,68,0.28)" : "rgba(37,99,235,0.28)";
    ctx.stroke();

    ctx.strokeStyle = state.ear === "right" ? "#ef4444" : "#2563eb";
    if (state.ear === "right") {
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 7);
      ctx.lineTo(cx + 7, cy + 7);
      ctx.moveTo(cx + 7, cy - 7);
      ctx.lineTo(cx - 7, cy + 7);
      ctx.stroke();
    }
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
