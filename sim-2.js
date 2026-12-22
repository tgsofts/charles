const Sim2 = (() => {
  let audioCtx = null;
  const state = {
    f1: 500,
    f2: 1500,
    voice: "off",
    running: true,
    phase: 0
  };

  function synthVowel() {
    if (document.getElementById("btn-sound")?.textContent === "🔇") return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const src = audioCtx.createOscillator();
      src.type = "sawtooth";
      src.frequency.setValueAtTime(145, now);

      const filt1 = audioCtx.createBiquadFilter();
      filt1.type = "bandpass";
      filt1.frequency.setValueAtTime(state.f1, now);
      filt1.Q.setValueAtTime(8, now);

      const filt2 = audioCtx.createBiquadFilter();
      filt2.type = "bandpass";
      filt2.frequency.setValueAtTime(state.f2, now);
      filt2.Q.setValueAtTime(10, now);

      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.35, now + 0.06);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      src.connect(filt1);
      src.connect(filt2);
      filt1.connect(master);
      filt2.connect(master);
      master.connect(audioCtx.destination);

      src.start(now);
      src.stop(now + 0.72);
    } catch {}
  }

  function getControls(dict) {
    return [
      { key: "f1", label: dict.f1Label, min: 250, max: 900, step: 10, unit: "Hz", val: state.f1 },
      { key: "f2", label: dict.f2Label, min: 700, max: 2500, step: 20, unit: "Hz", val: state.f2 },
      {
        key: "voice", label: dict.synthVoice, type: "toggle", val: state.voice,
        options: [{ value: "on", label: "🗣️ " + dict.synthVoice }]
      }
    ];
  }

  function setParam(key, val) {
    if (key === "voice") {
      synthVowel();
      return;
    }
    state[key] = parseFloat(val);
    synthVowel();
  }

  function reset() {
    state.f1 = 500;
    state.f2 = 1500;
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getNearestVowel() {
    const ref = [
      { sym: "/i/ (חיריק)", f1: 280, f2: 2300 },
      { sym: "/e/ (צירה)", f1: 420, f2: 2050 },
      { sym: "/a/ (פתח)", f1: 760, f2: 1220 },
      { sym: "/o/ (חולם)", f1: 460, f2: 880 },
      { sym: "/u/ (שורוק)", f1: 310, f2: 870 },
      { sym: "/ə/ (שווא)", f1: 500, f2: 1500 }
    ];
    let best = ref[0], minDist = Infinity;
    ref.forEach((v) => {
      const d = Math.hypot((state.f1 - v.f1) / 300, (state.f2 - v.f2) / 900);
      if (d < minDist) { minDist = d; best = v; }
    });
    return best.sym;
  }

  function getMetrics(dict) {
    const jaw = state.f1 < 380 ? dict.closeJaw : state.f1 > 620 ? dict.openJaw : dict.midJaw;
    const tongue = state.f2 > 1800 ? dict.frontTongue : state.f2 < 1200 ? dict.backTongue : dict.centralTongue;
    return [
      { label: dict.closestVowel, value: getNearestVowel() },
      { label: dict.jawOpening, value: jaw },
      { label: dict.tonguePos, value: tongue }
    ];
  }

  function update(dt) {
    if (state.running) state.phase += dt * 3.5;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 85, padR = 55, padT = 45, padB = 45;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    // Traditional acoustic vowel chart: F2 high->low left->right, F1 low->high top->bottom
    const f2ToX = (f2) => padL + ((2600 - f2) / (2600 - 650)) * gw;
    const f1ToY = (f1) => padT + ((f1 - 220) / (950 - 220)) * gh;

    // Grid
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "right";
    for (let f1 = 300; f1 <= 900; f1 += 150) {
      const y = f1ToY(f1);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + gw, y); ctx.stroke();
      ctx.fillText(`F1 ${f1}`, padL - 10, y + 4);
    }
    ctx.textAlign = "center";
    for (let f2 = 800; f2 <= 2400; f2 += 400) {
      const x = f2ToX(f2);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + gh); ctx.stroke();
      ctx.fillText(`F2 ${f2}Hz`, x, padT - 14);
    }

    // Vowel quadrilateral
    const corners = [
      { label: "/i/", f1: 280, f2: 2300 },
      { label: "/e/", f1: 420, f2: 2050 },
      { label: "/a/", f1: 760, f2: 1220 },
      { label: "/o/", f1: 460, f2: 880 },
      { label: "/u/", f1: 310, f2: 870 }
    ];

    ctx.beginPath();
    corners.forEach((c, idx) => {
      const x = f2ToX(c.f2), y = f1ToY(c.f1);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(16, 185, 129, 0.12)";
    ctx.fill();
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2;
    ctx.stroke();

    corners.forEach((c) => {
      const x = f2ToX(c.f2), y = f1ToY(c.f1);
      ctx.fillStyle = "#065f46";
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(c.label, x, y - 10);
    });

    // Current formant dot
    const cx = f2ToX(state.f2);
    const cy = f1ToY(state.f1);
    const r = 10 + (state.running ? Math.sin(state.phase) * 3 : 0);

    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#059669";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
