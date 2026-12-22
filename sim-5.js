const Sim5 = (() => {
  const state = {
    place: "bilabial",
    manner: "stop",
    voicing: "voiced",
    running: true,
    phase: 0
  };

  function getControls(dict) {
    return [
      {
        key: "place", label: dict.placeLabel, type: "toggle", val: state.place,
        options: [
          { value: "bilabial", label: dict.placeBilabial },
          { value: "alveolar", label: dict.placeAlveolar },
          { value: "palatal", label: dict.placePalatal },
          { value: "velar", label: dict.placeVelar }
        ]
      },
      {
        key: "manner", label: dict.mannerLabel, type: "toggle", val: state.manner,
        options: [
          { value: "stop", label: dict.mannerStop },
          { value: "fricative", label: dict.mannerFricative },
          { value: "nasal", label: dict.mannerNasal }
        ]
      },
      {
        key: "voicing", label: dict.voicingLabel, type: "toggle", val: state.voicing,
        options: [
          { value: "voiced", label: dict.voiced },
          { value: "voiceless", label: dict.voiceless }
        ]
      }
    ];
  }

  function setParam(key, val) {
    state[key] = val;
  }

  function reset() {
    state.place = "bilabial";
    state.manner = "stop";
    state.voicing = "voiced";
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function resolvePhoneme() {
    const map = {
      "bilabial-stop-voiced": "/b/ — בּ",
      "bilabial-stop-voiceless": "/p/ — פּ",
      "bilabial-fricative-voiced": "/v/ — ב / ו",
      "bilabial-fricative-voiceless": "/f/ — פ",
      "bilabial-nasal-voiced": "/m/ — מ",
      "bilabial-nasal-voiceless": "/m̥/ (אפי אטום)",
      "alveolar-stop-voiced": "/d/ — ד",
      "alveolar-stop-voiceless": "/t/ — ת / ט",
      "alveolar-fricative-voiced": "/z/ — ז",
      "alveolar-fricative-voiceless": "/s/ — ס / שׂ",
      "alveolar-nasal-voiced": "/n/ — נ",
      "alveolar-nasal-voiceless": "/n̥/ (אפי אטום)",
      "palatal-stop-voiced": "/ɟ/ (חכי קולי)",
      "palatal-stop-voiceless": "/c/ (חכי אטום)",
      "palatal-fricative-voiced": "/ʒ/ — ז'",
      "palatal-fricative-voiceless": "/ʃ/ — שׁ",
      "palatal-nasal-voiced": "/ɲ/ (חכי אפי)",
      "palatal-nasal-voiceless": "/ɲ̥/ (חכי אפי אטום)",
      "velar-stop-voiced": "/g/ — ג",
      "velar-stop-voiceless": "/k/ — ק / כּ",
      "velar-fricative-voiced": "/ʁ/ — ר",
      "velar-fricative-voiceless": "/χ/ — ח / כ",
      "velar-nasal-voiced": "/ŋ/ — נג (ng)",
      "velar-nasal-voiceless": "/ŋ̥/ (וילוני אפי אטום)"
    };
    return map[`${state.place}-${state.manner}-${state.voicing}`] || "/b/";
  }

  function getMetrics(dict) {
    const velum = state.manner === "nasal" ? dict.velumOpen : dict.velumClosed;
    const voiceTxt = state.voicing === "voiced" ? dict.voiced : dict.voiceless;
    return [
      { label: dict.hebrewPhoneme, value: resolvePhoneme() },
      { label: dict.velumState, value: velum },
      { label: dict.voicingLabel, value: voiceTxt }
    ];
  }

  function update(dt) {
    if (state.running) state.phase += dt * 7;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const pulse = state.running ? Math.sin(state.phase) : 0;

    // Profile head & tract outline (facing left)
    ctx.save();
    ctx.translate(140, 35);

    // Cranium & face silhouette
    ctx.beginPath();
    ctx.moveTo(220, 30);
    ctx.quadraticCurveTo(420, 20, 450, 170);
    ctx.lineTo(430, 360);
    ctx.lineTo(290, 360);
    ctx.lineTo(290, 285);
    ctx.lineTo(175, 285);
    ctx.quadraticCurveTo(155, 285, 160, 255);
    ctx.lineTo(165, 240);
    ctx.lineTo(155, 225);
    ctx.lineTo(168, 205);
    ctx.lineTo(135, 175);
    ctx.lineTo(168, 120);
    ctx.quadraticCurveTo(175, 45, 220, 30);
    ctx.fillStyle = "#fdf2f8";
    ctx.fill();
    ctx.strokeStyle = "#ec4899";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Nasal cavity
    ctx.beginPath();
    ctx.moveTo(170, 155);
    ctx.quadraticCurveTo(250, 125, 345, 155);
    ctx.lineTo(355, 215);
    ctx.lineTo(320, 215);
    ctx.quadraticCurveTo(260, 175, 175, 185);
    ctx.closePath();
    ctx.fillStyle = state.manner === "nasal" ? "rgba(14, 165, 233, 0.22)" : "#fce7f3";
    ctx.fill();
    ctx.strokeStyle = "#db2777";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hard palate & Velum
    ctx.beginPath();
    ctx.moveTo(175, 195);
    ctx.quadraticCurveTo(250, 180, 315, 198);
    // Velum tip lowers if nasal, raises against pharyngeal wall if oral
    if (state.manner === "nasal") {
      ctx.lineTo(328, 238);
    } else {
      ctx.lineTo(356, 196);
    }
    ctx.strokeStyle = "#be185d";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.stroke();

    // Pharynx & Larynx tube
    ctx.fillStyle = "#fce7f3";
    ctx.fillRect(320, 215, 42, 145);

    // Vocal folds vibration indicator in larynx
    const larynxY = 325;
    ctx.beginPath();
    ctx.arc(341, larynxY, state.voicing === "voiced" ? 13 + pulse * 3 : 10, 0, Math.PI * 2);
    ctx.fillStyle = state.voicing === "voiced" ? "#ef4444" : "#94a3b8";
    ctx.fill();

    // Tongue shape based on place of articulation
    let tx = 240, ty = 245;
    if (state.place === "alveolar") { tx = 192; ty = 202; }
    else if (state.place === "palatal") { tx = 245; ty = 196; }
    else if (state.place === "velar") { tx = 302; ty = 204; }

    const gapOffset = state.manner === "fricative" ? 7 : 0;
    ctx.beginPath();
    ctx.moveTo(185, 268);
    ctx.quadraticCurveTo(tx, ty + gapOffset, 315, 275);
    ctx.lineTo(315, 310);
    ctx.lineTo(205, 305);
    ctx.closePath();
    ctx.fillStyle = "#f43f5e";
    ctx.fill();

    // Lips closure for bilabial
    if (state.place === "bilabial") {
      const lipGap = state.manner === "fricative" ? 5 : 0;
      ctx.fillStyle = "#be123c";
      ctx.beginPath();
      ctx.arc(163, 212 - lipGap, 7, 0, Math.PI * 2);
      ctx.arc(163, 226 + lipGap, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Airflow particles
    if (state.running) {
      ctx.fillStyle = "#0284c7";
      const flow = (state.phase * 14) % 100;
      if (state.manner === "nasal") {
        ctx.beginPath();
        ctx.arc(280 - flow * 1.1, 155, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (state.manner === "fricative") {
        ctx.beginPath();
        ctx.arc(155 - (flow % 50), 220 + Math.sin(flow) * 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

