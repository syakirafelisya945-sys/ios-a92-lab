import { h, injectStyle } from "../ui.js";

const CSS = `
.app-compass { height:100%; overflow-y:auto; display:flex; flex-direction:column; align-items:center; background:radial-gradient(120% 80% at 50% 10%, #1c1c22 0%, #000 65%); color:#fff; padding:calc(var(--status-h) + 10px) 18px 30px; }
.app-compass .compass-head { width:100%; max-width:340px; }
.app-compass .compass-head h1 { margin:0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-compass .compass-head p { margin:3px 0 0; font-size:12px; color:rgba(235,235,245,.5); }
.app-compass .compass-dial { width:min(300px, 82vw); margin:18px auto 0; filter:drop-shadow(0 14px 30px rgba(0,0,0,.6)); }
.app-compass .compass-dial svg { display:block; width:100%; height:auto; }
.app-compass .compass-readout { display:flex; align-items:baseline; gap:12px; margin-top:8px; }
.app-compass .compass-deg { font-size:54px; font-weight:300; letter-spacing:-2px; font-variant-numeric:tabular-nums; line-height:1; }
.app-compass .compass-dir { font-size:22px; font-weight:700; color:#ff453a; letter-spacing:1px; }
.app-compass .compass-controls { width:100%; max-width:340px; margin-top:22px; }
.app-compass .compass-slider { -webkit-appearance:none; appearance:none; width:100%; height:6px; border-radius:3px; background:#2c2c2e; outline:none; margin:6px 0 0; }
.app-compass .compass-slider::-webkit-slider-thumb { -webkit-appearance:none; appearance:none; width:26px; height:26px; border-radius:50%; background:#fff; border:3px solid #0a84ff; box-shadow:0 2px 8px rgba(0,0,0,.6); cursor:pointer; }
.app-compass .compass-slider::-moz-range-thumb { width:22px; height:22px; border-radius:50%; background:#fff; border:3px solid #0a84ff; cursor:pointer; }
.app-compass .compass-scale { display:flex; justify-content:space-between; font-size:10px; color:rgba(235,235,245,.4); margin-top:6px; font-variant-numeric:tabular-nums; }
.app-compass .compass-calibrate { width:100%; margin-top:18px; border:1px solid rgba(255,255,255,.16); background:rgba(255,255,255,.08); color:#fff; font:inherit; font-size:16px; font-weight:600; padding:14px; border-radius:13px; cursor:pointer; }
.app-compass .compass-calibrate:disabled { opacity:.6; }
.app-compass .compass-hint { margin:14px 8px 0; text-align:center; font-size:12px; line-height:1.5; color:rgba(235,235,245,.42); }
`;

const NS = "http://www.w3.org/2000/svg";
function s(tag, attrs = {}, ...children) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "text") el.textContent = v;
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return el;
}

const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const cardinal = (deg) =>
  DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

export default {
  id: "compass",
  name: "Compass",
  category: "Utilities",
  icon: "compass",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-compass", CSS);

    let heading = 0;
    let manual = false;
    let calTimer = null;
    let calibrating = false;

    const headingEl = h(
      "span",
      { class: "compass-deg", "data-testid": "compass-heading" },
      "0°",
    );
    const dirEl = h(
      "span",
      { class: "compass-dir", "data-testid": "compass-direction" },
      "N",
    );

    const tickMarks = [];
    for (let i = 0; i < 72; i++) {
      const major = i % 9 === 0;
      const mid = i % 3 === 0;
      const len = major ? 12 : mid ? 8 : 4;
      tickMarks.push(
        s("line", {
          x1: 140,
          y1: 20,
          x2: 140,
          y2: 20 + len,
          stroke: major
            ? "rgba(255,255,255,.9)"
            : mid
              ? "rgba(255,255,255,.5)"
              : "rgba(255,255,255,.22)",
          "stroke-width": major ? 2.2 : 1.2,
          "stroke-linecap": "round",
          transform: `rotate(${i * 5} 140 140)`,
        }),
      );
    }

    const labels = [];
    for (let i = 0; i < 8; i++) {
      const a = ((i * 45 - 90) * Math.PI) / 180;
      const x = 140 + Math.cos(a) * 96;
      const y = 140 + Math.sin(a) * 96;
      const major = i % 2 === 0;
      labels.push(
        s(
          "text",
          {
            x: x.toFixed(1),
            y: (y + 1).toFixed(1),
            "text-anchor": "middle",
            "dominant-baseline": "middle",
            fill:
              i === 0 ? "#ff453a" : major ? "#ffffff" : "rgba(255,255,255,.45)",
            "font-size": major ? 16 : 10,
            "font-weight": major ? 700 : 600,
            "font-family": "inherit",
          },
          DIRS[i],
        ),
      );
    }

    const needle = s(
      "g",
      {},
      s("polygon", {
        points: "140,58 150,140 140,148 130,140",
        fill: "#ff453a",
      }),
      s("polygon", {
        points: "140,222 150,140 140,132 130,140",
        fill: "rgba(255,255,255,.72)",
      }),
      s("circle", { cx: 140, cy: 140, r: 7, fill: "#fff" }),
      s("circle", { cx: 140, cy: 140, r: 3, fill: "#ff453a" }),
    );

    const dial = s(
      "svg",
      { viewBox: "0 0 280 280", role: "img", "aria-label": "Compass dial" },
      s(
        "defs",
        {},
        s(
          "radialGradient",
          { id: "compassDialGrad", cx: "50%", cy: "35%", r: "78%" },
          s("stop", { offset: "0", "stop-color": "#2c2c2e" }),
          s("stop", { offset: "1", "stop-color": "#0a0a0b" }),
        ),
      ),
      s("circle", {
        cx: 140,
        cy: 140,
        r: 122,
        fill: "url(#compassDialGrad)",
        stroke: "rgba(255,255,255,.12)",
        "stroke-width": 2,
      }),
      s("circle", {
        cx: 140,
        cy: 140,
        r: 116,
        fill: "none",
        stroke: "rgba(255,255,255,.06)",
        "stroke-width": 1,
      }),
      tickMarks,
      labels,
      needle,
    );

    const slider = h("input", {
      class: "compass-slider",
      type: "range",
      min: "0",
      max: "359",
      step: "1",
      value: "0",
      "aria-label": "Heading",
      "data-testid": "compass-slider",
      oninput: () => {
        manual = true;
        cancelCalibration();
        heading = Number(slider.value) || 0;
        update();
      },
    });

    const calibrateBtn = h(
      "button",
      {
        class: "compass-calibrate",
        type: "button",
        "data-testid": "compass-calibrate",
        onclick: calibrate,
      },
      "Calibrate",
    );

    function update() {
      const deg = Math.round(((heading % 360) + 360) % 360) % 360;
      headingEl.textContent = `${deg}°`;
      dirEl.textContent = cardinal(heading);
      if (!calibrating)
        needle.setAttribute("transform", `rotate(${-heading} 140 140)`);
    }

    function cancelCalibration() {
      if (calTimer !== null) {
        clearTimeout(calTimer);
        calTimer = null;
      }
      if (calibrating) {
        calibrating = false;
        calibrateBtn.disabled = false;
        calibrateBtn.textContent = "Calibrate";
        update();
      }
    }

    function calibrate() {
      if (calibrating) return;
      try {
        const DOE = window.DeviceOrientationEvent;
        if (DOE && typeof DOE.requestPermission === "function") {
          DOE.requestPermission().catch(() => {});
        }
      } catch {
        /* permission API tidak tersedia */
      }
      calibrating = true;
      calibrateBtn.disabled = true;
      calibrateBtn.textContent = "Calibrating…";
      let t = 0;
      const step = () => {
        t += 1;
        if (t > 36) {
          calibrating = false;
          calTimer = null;
          calibrateBtn.disabled = false;
          calibrateBtn.textContent = "Calibrate";
          update();
          return;
        }
        const damp = 1 - t / 36;
        const wobble = Math.sin(t * 0.85) * 70 * damp;
        needle.setAttribute(
          "transform",
          `rotate(${-(heading + wobble)} 140 140)`,
        );
        calTimer = setTimeout(step, 45);
      };
      step();
    }

    const onOrient = (e) => {
      if (manual) return;
      let v = null;
      if (
        typeof e.webkitCompassHeading === "number" &&
        Number.isFinite(e.webkitCompassHeading)
      ) {
        v = e.webkitCompassHeading;
      } else if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        v = 360 - e.alpha;
      }
      if (v === null) return;
      heading = ((v % 360) + 360) % 360;
      update();
      slider.value = String(Math.round(heading) % 360);
    };

    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", onOrient, true);
    }

    ctx.onDispose(() => {
      if (typeof window !== "undefined")
        window.removeEventListener("deviceorientation", onOrient, true);
      if (calTimer !== null) clearTimeout(calTimer);
      calTimer = null;
    });

    const root = h(
      "div",
      { class: "app app-compass" },
      h(
        "div",
        { class: "compass-head" },
        h("h1", {}, "Compass"),
        h("p", {}, "Arah perangkat · mode manual tersedia"),
      ),
      h("div", { class: "compass-dial" }, dial),
      h("div", { class: "compass-readout" }, headingEl, dirEl),
      h(
        "div",
        { class: "compass-controls" },
        slider,
        h(
          "div",
          { class: "compass-scale" },
          h("span", {}, "0°"),
          h("span", {}, "180°"),
          h("span", {}, "359°"),
        ),
        calibrateBtn,
        h(
          "p",
          { class: "compass-hint" },
          "Geser slider untuk mengatur arah secara manual, atau putar perangkat untuk memakai sensor kompas.",
        ),
      ),
    );

    update();
    return root;
  },
};
