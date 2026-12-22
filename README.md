# tgsofts Interactive Lab — Project Template 🧪⚡

A clean, modular, zero-dependency template for building bilingual (Hebrew RTL default / English LTR) interactive web laboratories using vanilla HTML, CSS, HTML5 Canvas, and the Web Audio API.

---

## 🎯 Project Context & Architecture Rules (For AI & Developers)
When generating a new laboratory from this template, strictly follow this architecture:

1. **Zero Dependencies:** Pure Vanilla JS, HTML5 Canvas (`800x440`), and procedural Web Audio API (`sound.js`).
2. **Hebrew Default + English Support:** `app.js` defaults to `currentLang = "he"` (`dir="rtl"`), with a top toggle button to switch to English (`dir="ltr"`).
3. **Fixed Core Files (Do Not Modify):**
   - `style.css` — Light, Monday-inspired card UI with 10 colored tab dots (`blue`, `green`, `purple`, `orange`, `pink`, `cyan`, `indigo`, `red`, `teal`, `gold`) and responsive mobile tab scrolling.
   - `sound.js` — Built-in tactile audio synthesizer (`SoundFX.tick()`, `SoundFX.pop()`, `SoundFX.chime()`, `SoundFX.thud()`, `SoundFX.toggleMute()`).
   - `app.js` — Generic controller that automatically binds `sim1`..`sim10` (`Sim1`..`Sim10`), handles RTL/LTR language switching (including bilingual `document.title` via `pageTitle`), renders controls/presets/metrics, and encodes experiment state into shareable URLs.
4. **Standardized Naming Convention:**
   - Simulation files are always named `sim-1.js` through `sim-10.js`.
   - Each file exports an IIFE module named `Sim1` through `Sim10` with the exact interface:
     `{ state, getControls, setParam, reset, togglePlay, getMetrics, update, draw }`
   - Translation keys in `i18n.js` use `pageTitle`, `tabSim1`..`tabSim10`, and `formulaSim1`..`formulaSim10`.
   - Presets in `presets.js` use keys `sim1`..`sim10`.
5. **Control Types Supported by `app.js`:**
   - **Slider (default):** `{ key, label, min, max, step, unit, val }`
   - **Toggle:** `{ key, label, type: "toggle", val, options: [{ value, label }] }`
6. **Standard Chained Footer:**
   Always include `tgsofts`, phone (`0525914007`), email (`tziongvili@gmail.com`), and subtle English links labeled `prev` (`https://github.io`) and `next` (`https://github.io`). Remove the `next` link until the next lab is published.
7. **Code Generation Rule:**
   Generate simulation files in small batches (2–4 files per message) and use `new Array(...)` when initializing short numeric arrays to ensure clean copy-pasting without formatting truncation.
8. **LinkedIn Launch Posts:**
   Keep launch posts energetic, colorful, and welcoming in both Hebrew and English, including the live GitHub Pages link.

---

## 📂 Template Folder Structure
```text
template/
├── index.html      # Replace LAB_NAME, PREV_LAB_NAME, NEXT_LAB_NAME in URLs (default: he / rtl)
├── style.css       # Fixed UI stylesheet
├── sound.js        # Fixed Web Audio API sound engine
├── app.js          # Fixed generic simulation controller (default: he + pageTitle sync)
├── i18n.js         # Bilingual dictionary (he / en, including pageTitle) to populate per lab
├── presets.js      # Quick experiment presets (sim1..sim10) to populate per lab
├── sim-1.js        # Simulation module 1 (exports Sim1)
├── ...
├── sim-10.js       # Simulation module 10 (exports Sim10)
└── README.md       # Project architecture & AI context guide
```

---

## 🚀 Quick Workflow for a New Lab
1. Duplicate the `template/` folder and rename it to `<lab-name>/`.
2. In `index.html`, replace `LAB_NAME` with `<lab-name>`, and update the `href` URLs of `prev` and `next` in the footer.
3. Generate `i18n.js` (including `pageTitle`), `presets.js`, and `sim-1.js` through `sim-10.js`.
4. Test locally in browser and deploy to `https://tgsofts.github.io/<lab-name>/`.

---

**Created by tgsofts**  
📞 0525914007  
✉️ tziongvili@gmail.com
