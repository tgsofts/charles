const Sim9 = (() => {
  const state = {
    viscosity: "thin",
    speed: 1.0,
    running: true,
    progress: 0 // 0 to 1 cycle
  };

  function getControls(dict) {
    return [
      {
        key: "viscosity", label: dict.bolusViscosity, type: "toggle", val: state.viscosity,
        options: [
          { value: "thin", label: dict.viscThin },
          { value: "nectar", label: dict.viscNectar },
          { value: "puree", label: dict.viscPuree }
        ]
      },
      { key: "speed", label: dict.swallowSpeed, min: 0.4, max: 1.6, step: 0.1, unit: "x", val: state.speed }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "speed" ? parseFloat(val) : val;
  }

  function reset() {
    state.viscosity = "thin";
    state.speed = 1.0;
    state.progress = 0;
    state.running = true;
  }

  function togglePlay() {
    state.running = !state.running;
  }

  function getMetrics(dict) {
    let phase = dict.phasePrep;
    if (state.progress >= 0.72) phase = dict.phaseEsophageal;
    else if (state.progress >= 0.45) phase = dict.phasePharyngeal;
    else if (state.progress >= 0.22) phase = dict.phaseOral;

    const airway = state.progress >= 0.43 && state.progress <= 0.74
      ? dict.airwayProtected
      : dict.airwayOpen;

    return [
      { label: dict.currentPhase, value: phase },
      { label: dict.airwayStatus, value: airway }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const viscFactor = state.viscosity === "thin" ? 1.15 : state.viscosity === "nectar" ? 0.85 : 0.65;
    state.progress = (state.progress + dt * 0.22 * state.speed * viscFactor) % 1;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(180, 20);

    // Oral cavity
    ctx.fillStyle = "#f1f5f9";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(40, 80, 175, 70, 18);
    ctx.fill();
    ctx.stroke();

    // Pharynx vertical channel
    ctx.beginPath();
    ctx.roundRect(195, 80, 65, 165, 14);
    ctx.fill();
    ctx.stroke();

    // Bifurcation: Anterior Trachea (left branch) vs Posterior Esophagus (right branch)
    // Trachea
    ctx.fillStyle = "#e0f2fe";
    ctx.strokeStyle = "#0284c7";
    ctx.beginPath();
    ctx.roundRect(160, 235, 48, 155, 10);
    ctx.fill();
    ctx.stroke();

    // Esophagus
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#d97706";
    ctx.beginPath();
    ctx.roundRect(232, 235, 48, 155, 10);
    ctx.fill();
    ctx.stroke();

    // Epiglottis flap (seals trachea during pharyngeal phase 0.43..0.74)
    const sealed = state.progress >= 0.43 && state.progress <= 0.74;
    ctx.save();
    ctx.translate(206, 235);
    ctx.rotate(sealed ? -0.05 : -1.15);
    ctx.fillStyle = sealed ? "#10b981" : "#f43f5e";
    ctx.beginPath();
    ctx.roundRect(-46, -6, 48, 12, 6);
    ctx.fill();
    ctx.restore();

    // Bolus position interpolation
    let bx = 95, by = 115;
    if (state.progress < 0.22) {
      // Oral prep chewing motion
      bx = 95 + Math.sin(state.progress * 35) * 14;
      by = 118;
    } else if (state.progress < 0.45) {
      // Oral transit backward
      const t = (state.progress - 0.22) / 0.23;
      bx = 95 + t * 132;
      by = 115;
    } else if (state.progress < 0.72) {
      // Pharyngeal drop past epiglottis
      const t = (state.progress - 0.45) / 0.27;
      bx = 227 + t * 28;
      by = 115 + t * 130;
    } else {
      // Esophageal peristalsis downward
      const t = (state.progress - 0.72) / 0.28;
      bx = 256;
      by = 245 + t * 135;
    }

    // Draw Bolus
    const bolusColor = state.viscosity === "thin" ? "#38bdf8" : state.viscosity === "nectar" ? "#fb923c" : "#a855f7";
    const bolusRadius = state.viscosity === "thin" ? 13 : state.viscosity === "nectar" ? 16 : 19;
    ctx.beginPath();
    ctx.arc(bx, by, bolusRadius, 0, Math.PI * 2);
    ctx.fillStyle = bolusColor;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Anatomical labels
    ctx.fillStyle = "#334155";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("חלל הפה (Oral)", 30, 120);
    ctx.fillText("קנה הנשימה (Trachea)", 148, 320);
    ctx.textAlign = "left";
    ctx.fillText("ושט (Esophagus)", 292, 320);

    ctx.restore();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
