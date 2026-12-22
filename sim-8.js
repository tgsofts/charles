const Sim8 = (() => {
  let audioCtx = null;
  const state = {
    profile: "highfreq",
    freq: 3000,
    testTone: "off",
    running: true,
    phase: 0
  };

  function getAttenuation(profile, f) {
    if (profile === "normal") return 0;
    if (profile === "flat") return 45;
    if (profile === "highfreq") {
      if (f <= 500) return 5;
      return Math.min(75, Math.round(5 + Math.log2(f / 500) * 18));
    }
    if (profile === "cookie") {
      const dist = Math.abs(Math.log2(f / 1500));
      return Math.max(10, Math.round(60 - dist * 24));
    }
    return 0;
  }

  function playFilteredSweep() {
    if (document.getElementById("btn-sound")?.textContent === "🔇") return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(state.freq, now);

      const atten = getAttenuation(state.profile, state.freq);
      const amp = Math.max(0.002, 0.25 * Math.pow(10, -atten / 40));

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(amp, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    } catch {}
  }

  function getControls(dict) {
    return [
      {
        key: "profile", label: dict.lossProfile, type: "toggle", val: state.profile,
        options: [
          { value: "normal", label: dict.profNormal },
          { value: "highfreq", label: dict.profHighFreq },
          { value: "cookie", label: dict.profCookie },
          { value: "flat", label: dict.profFlat }
        ]
      },
      { key: "freq", label: dict.speechBand, min: 250, max: 8000, step: 250, unit: "Hz", val: state.freq },
      {
        key: "testTone", label: dict.playTone, type: "toggle", val: state.testTone,
        options: [{ value: "on", label: "🔊 " + dict.playTone }]
      }
    ];
  }

  function setParam(key, val) {
    if (key === "testTone") {
      playFilteredSweep();
      return;
    }
    state[key] = key === "freq" ? parseFloat(val) : val;
    playFilteredSweep();
  }

  function reset() {
    state.profile = "highfreq";
    state.freq = 3000;
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    const atten = getAttenuation(state.profile, state.freq);
    const clarity = Math.max(15, Math.min(100, Math.round(100 - atten * 1.15)));
    let affected = "אין פגיעה משמעותית";
    if (state.profile === "highfreq") affected = "ס, ש, פ, ת, צ (שורקים ואטומים)";
    else if (state.profile === "cookie") affected = "תנועות מרכזיות ועיצורי ביניים";
    else if (state.profile === "flat") affected = "כל טווח הדיבור בעוצמה חלשה";

    return [
      { label: dict.clarityScore, value: `${clarity}%` },
      { label: dict.level, value: `-${atten} dB` },
      { label: dict.affectedSounds, value: affected }
    ];
  }

  function update(dt) {
    if (state.running) state.phase += dt * 4;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 70, padR = 45, padT = 40, padB = 45;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    const freqs = new Array(250, 500, 1000, 2000, 4000, 8000);
    const freqToX = (f) => padL + (Math.log2(f / 250) / Math.log2(8000 / 250)) * gw;
    const attenToY = (a) => padT + (a / 90) * gh;

    // Grid
    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "right";
    for (let a = 0; a <= 80; a += 20) {
      const y = attenToY(a);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + gw, y); ctx.stroke();
      ctx.fillText(`-${a} dB`, padL - 10, y + 4);
    }

    ctx.textAlign = "center";
    freqs.forEach((f) => {
      const x = freqToX(f);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + gh); ctx.stroke();
      ctx.fillText(f >= 1000 ? `${f / 1000}kHz` : `${f}Hz`, x, padT - 12);
    });

    // Attenuation curve
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const f = 250 * Math.pow(32, i / 100);
      const x = freqToX(f);
      const y = attenToY(getAttenuation(state.profile, f));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Fill area below threshold (audible zone)
    ctx.lineTo(padL + gw, padT + gh);
    ctx.lineTo(padL, padT + gh);
    ctx.closePath();
    ctx.fillStyle = "rgba(239, 68, 68, 0.10)";
    ctx.fill();

    // Test frequency indicator
    const cx = freqToX(state.freq);
    const cy = attenToY(getAttenuation(state.profile, state.freq));
    const pulse = state.running ? Math.sin(state.phase) * 3 : 0;

    ctx.beginPath();
    ctx.arc(cx, cy, 11 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#dc2626";
    ctx.fill();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
