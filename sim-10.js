const Sim10 = (() => {
  let audioCtx = null;
  const state = {
    speech: 65,
    noise: 55,
    audio: "off",
    running: true,
    phase: 0
  };

  function playSNRSample() {
    if (document.getElementById("btn-sound")?.textContent === "🔇") return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const dur = 0.85;

      // White noise burst representing background noise
      const bufSize = Math.floor(audioCtx.sampleRate * dur);
      const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noiseSrc = audioCtx.createBufferSource();
      noiseSrc.buffer = buf;

      const nFilter = audioCtx.createBiquadFilter();
      nFilter.type = "lowpass";
      nFilter.frequency.setValueAtTime(1400, now);

      const nGain = audioCtx.createGain();
      const noiseAmp = Math.max(0.005, Math.min(0.35, (state.noise - 30) / 180));
      nGain.gain.setValueAtTime(noiseAmp, now);

      // Speech-like modulated tone
      const spOsc = audioCtx.createOscillator();
      spOsc.type = "triangle";
      spOsc.frequency.setValueAtTime(190, now);
      spOsc.frequency.linearRampToValueAtTime(240, now + 0.3);
      spOsc.frequency.linearRampToValueAtTime(165, now + 0.7);

      const sGain = audioCtx.createGain();
      const speechAmp = Math.max(0.01, Math.min(0.35, (state.speech - 30) / 180));
      sGain.gain.setValueAtTime(speechAmp, now);

      noiseSrc.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(audioCtx.destination);

      spOsc.connect(sGain);
      sGain.connect(audioCtx.destination);

      noiseSrc.start(now);
      spOsc.start(now);
      spOsc.stop(now + dur);
    } catch {}
  }

  function getControls(dict) {
    return [
      { key: "speech", label: dict.speechDb, min: 45, max: 85, step: 5, unit: "dB", val: state.speech },
      { key: "noise", label: dict.noiseDb, min: 35, max: 85, step: 5, unit: "dB", val: state.noise },
      {
        key: "audio", label: dict.noiseAudio, type: "toggle", val: state.audio,
        options: [{ value: "on", label: "🔊 " + dict.noiseAudio }]
      }
    ];
  }

  function setParam(key, val) {
    if (key === "audio") {
      playSNRSample();
      return;
    }
    state[key] = parseFloat(val);
    playSNRSample();
  }

  function reset() {
    state.speech = 65;
    state.noise = 55;
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    const snr = state.speech - state.noise;
    const intel = Math.max(8, Math.min(100, Math.round(50 + snr * 3.2)));
    let env = dict.envClassroom;
    if (snr >= 15) env = dict.envQuiet;
    else if (snr < 0) env = dict.envNoisy;

    return [
      { label: dict.snrMetric, value: `${snr > 0 ? "+" : ""}${snr} dB` },
      { label: dict.intelligibility, value: `${intel}%` },
      { label: dict.environment, value: env }
    ];
  }

  function update(dt) {
    if (state.running) state.phase += dt * 6;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padL = 60, gw = w - 120;
    const midY = h / 2;

    const snr = state.speech - state.noise;
    const speechAmp = (state.speech - 30) * 1.65;
    const noiseAmp = (state.noise - 30) * 1.45;

    // Background noise wave (red/gray)
    ctx.beginPath();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= gw; x += 3) {
      const n = Math.sin(x * 0.27 + state.phase * 2.1) * 0.5 + Math.cos(x * 0.61 - state.phase * 1.7) * 0.5;
      const y = midY + n * noiseAmp;
      if (x === 0) ctx.moveTo(padL + x, y); else ctx.lineTo(padL + x, y);
    }
    ctx.stroke();

    // Target speech signal wave (gold/amber)
    ctx.beginPath();
    ctx.strokeStyle = snr >= 10 ? "#059669" : snr >= 0 ? "#d97706" : "#dc2626";
    ctx.lineWidth = 3.5;
    for (let x = 0; x <= gw; x += 2) {
      const env = Math.max(0.15, Math.sin((x / gw) * Math.PI * 3 - state.phase * 0.6));
      const y = midY - Math.sin(x * 0.08 - state.phase * 1.4) * speechAmp * env;
      if (x === 0) ctx.moveTo(padL + x, y); else ctx.lineTo(padL + x, y);
    }
    ctx.stroke();

    // SNR Badge on canvas
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`SNR = ${snr > 0 ? "+" : ""}${snr} dB`, w / 2, 42);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
