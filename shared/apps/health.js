import { h, injectStyle, clamp } from "../ui.js";

const CSS = `
.app-health { height:100%; overflow-y:auto; background:var(--bg); color:var(--fg); padding:calc(var(--status-h) + 10px) 16px 30px; }
.app-health .health-head { padding:0 2px; }
.app-health .health-date { margin:0; font-size:13px; font-weight:600; color:#ff375f; letter-spacing:.2px; }
.app-health .health-head h1 { margin:2px 0 0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-health .health-ring-card { margin-top:18px; background:var(--card); border-radius:22px; padding:20px 16px 16px; box-shadow:0 1px 2px rgba(0,0,0,.05); }
.app-health .health-ring-wrap { position:relative; width:240px; max-width:100%; margin:0 auto; }
.app-health .health-ring-wrap svg { display:block; width:100%; height:auto; }
.app-health .health-ring-center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; }
.app-health .health-big { font-size:34px; font-weight:800; letter-spacing:-1px; font-variant-numeric:tabular-nums; }
.app-health .health-small { font-size:11px; color:var(--sub); margin-top:2px; }
.app-health .health-legend { margin-top:14px; }
.app-health .health-legend-row { display:grid; grid-template-columns:14px 1fr auto; align-items:center; gap:8px; padding:7px 0; }
.app-health .health-dot { width:10px; height:10px; border-radius:50%; }
.app-health .health-legend-label { font-size:14px; font-weight:600; }
.app-health .health-legend-val { font-size:13px; color:var(--sub); font-variant-numeric:tabular-nums; }
.app-health .health-mini-track { grid-column:2 / 4; height:5px; border-radius:3px; background:var(--card-2); overflow:hidden; margin-top:-3px; }
.app-health .health-mini-fill { height:100%; border-radius:3px; transition:width .35s ease; }
.app-health .health-stats { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:16px; }
.app-health .health-stat { background:var(--card); border-radius:16px; padding:14px; box-shadow:0 1px 2px rgba(0,0,0,.05); }
.app-health .health-stat-label { display:flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:var(--sub); }
.app-health .health-stat-icon { font-size:13px; }
.app-health .health-stat-value { margin-top:8px; font-size:25px; font-weight:800; letter-spacing:-.6px; font-variant-numeric:tabular-nums; }
.app-health .health-stat-unit { font-size:12px; font-weight:600; color:var(--sub); margin-left:3px; }
.app-health .health-actions { display:flex; gap:10px; margin-top:18px; }
.app-health .health-add { flex:1; border:none; border-radius:13px; padding:15px; background:#ff375f; color:#fff; font:inherit; font-size:16px; font-weight:700; cursor:pointer; }
.app-health .health-add:disabled { opacity:.45; }
.app-health .health-reset { border:none; border-radius:13px; padding:15px 18px; background:var(--card); color:var(--accent); font:inherit; font-size:15px; font-weight:600; cursor:pointer; }
.app-health .health-foot { margin:14px 4px 0; font-size:11px; color:var(--sub); line-height:1.45; }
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

const RINGS = [
  {
    key: "steps",
    goal: 8000,
    color: "#ff375f",
    label: "Move",
    unit: "steps",
    r: 94,
  },
  {
    key: "exercise",
    goal: 30,
    color: "#a3e635",
    label: "Exercise",
    unit: "min",
    r: 70,
  },
  {
    key: "stand",
    goal: 12,
    color: "#22d3ee",
    label: "Stand",
    unit: "hr",
    r: 46,
  },
];

const SEED = { steps: 4200, exercise: 22, stand: 7 };

export default {
  id: "health",
  name: "Health",
  category: "Information",
  icon: "health",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-health", CSS);

    const raw = ctx.storage.get("activity", null);
    const data = { ...SEED };
    if (raw && typeof raw === "object") {
      for (const r of RINGS) {
        const n = Number(raw[r.key]);
        if (Number.isFinite(n)) data[r.key] = clamp(Math.round(n), 0, r.goal);
      }
    }

    const save = () => ctx.storage.set("activity", data);

    const root = h("div", { class: "app app-health" });

    const circles = RINGS.map((r) => {
      const C = 2 * Math.PI * r.r;
      const prog = s("circle", {
        cx: 120,
        cy: 120,
        r: r.r,
        fill: "none",
        stroke: r.color,
        "stroke-width": 13,
        "stroke-linecap": "round",
        "stroke-dasharray": `${C} ${C}`,
        "stroke-dashoffset": C,
        transform: "rotate(-90 120 120)",
      });
      const track = s("circle", {
        cx: 120,
        cy: 120,
        r: r.r,
        fill: "none",
        stroke: r.color,
        "stroke-opacity": "0.16",
        "stroke-width": 13,
      });
      return { ...r, C, prog, track };
    });

    const bigEl = h(
      "span",
      { class: "health-big", "data-testid": "health-steps-value" },
      "0",
    );
    const goalEl = h("span", { class: "health-small" }, "of 8,000 steps");

    const legendEls = circles.map((r) => {
      const val = h("span", { class: "health-legend-val" }, "");
      const fill = h("div", {
        class: "health-mini-fill",
        style: { background: r.color, width: "0%" },
      });
      return { r, val, fill };
    });

    const statDefs = [
      { key: "distance", label: "Distance", icon: "◉", unit: "km" },
      { key: "calories", label: "Calories", icon: "🔥", unit: "kkal" },
      { key: "heart", label: "Heart Rate", icon: "♥", unit: "bpm" },
      { key: "steps", label: "Steps", icon: "↟", unit: "steps" },
    ];
    const statEls = {};
    const statCards = statDefs.map((def) => {
      const value = h("span", { class: "health-stat-value" }, "0");
      const unit = h("span", { class: "health-stat-unit" }, def.unit);
      statEls[def.key] = value;
      return h(
        "div",
        { class: "health-stat" },
        h(
          "div",
          { class: "health-stat-label" },
          h("span", { class: "health-stat-icon" }, def.icon),
          def.label,
        ),
        h("div", {}, value, unit),
      );
    });

    const addBtn = h(
      "button",
      {
        class: "health-add",
        type: "button",
        "data-testid": "health-steps",
        onclick: addSteps,
      },
      "Add 500 Steps",
    );
    const resetBtn = h(
      "button",
      {
        class: "health-reset",
        type: "button",
        "data-testid": "health-reset",
        onclick: reset,
      },
      "Reset",
    );

    function update() {
      for (const c of circles) {
        const pct = clamp(data[c.key] / c.goal, 0, 1);
        c.prog.style.strokeDashoffset = String(c.C * (1 - pct));
      }
      bigEl.textContent = data.steps.toLocaleString("id-ID");
      for (const item of legendEls) {
        const pct = clamp(data[item.r.key] / item.r.goal, 0, 1);
        item.val.textContent = `${data[item.r.key].toLocaleString("id-ID")}/${item.r.goal.toLocaleString("id-ID")} ${item.r.unit}`;
        item.fill.style.width = `${pct * 100}%`;
      }
      const distance = data.steps * 0.00075;
      statEls.distance.textContent = distance.toLocaleString("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      statEls.calories.textContent = Math.round(
        data.steps * 0.04 + data.exercise * 7 + data.stand * 2,
      ).toLocaleString("id-ID");
      statEls.heart.textContent = String(
        64 +
          Math.round((data.steps / 8000) * 14) +
          Math.round((data.exercise / 30) * 6),
      );
      statEls.steps.textContent = data.steps.toLocaleString("id-ID");
      addBtn.disabled = data.steps >= 8000;
    }

    function addSteps() {
      if (data.steps >= 8000) {
        ctx.device.toast("Step goal already reached");
        return;
      }
      data.steps = Math.min(8000, data.steps + 500);
      save();
      update();
      if (data.steps >= 8000) ctx.device.toast("Step goal reached!");
    }

    function reset() {
      data.steps = 0;
      data.exercise = 0;
      data.stand = 0;
      save();
      update();
      ctx.device.toast("Today's activity reset");
    }

    const svg = s(
      "svg",
      { viewBox: "0 0 240 240", role: "img", "aria-label": "Activity rings" },
      s(
        "g",
        {},
        circles.map((c) => c.track),
      ),
      s(
        "g",
        {},
        circles.map((c) => c.prog),
      ),
    );

    root.append(
      h(
        "div",
        { class: "health-head" },
        h(
          "p",
          { class: "health-date" },
          new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }),
        ),
        h("h1", {}, "Health"),
      ),
      h(
        "div",
        { class: "health-ring-card" },
        h(
          "div",
          { class: "health-ring-wrap" },
          svg,
          h("div", { class: "health-ring-center" }, bigEl, goalEl),
        ),
        h(
          "div",
          { class: "health-legend" },
          legendEls.map((item) =>
            h(
              "div",
              { class: "health-legend-row" },
              h("span", {
                class: "health-dot",
                style: { background: item.r.color },
              }),
              h("span", { class: "health-legend-label" }, item.r.label),
              item.val,
              h("div", { class: "health-mini-track" }, item.fill),
            ),
          ),
        ),
      ),
      h("div", { class: "health-stats" }, statCards),
      h("div", { class: "health-actions" }, addBtn, resetBtn),
      h(
        "p",
        { class: "health-foot" },
        "Data simulasi tersimpan lokal. Jarak, kalori, dan detak jantung dihitung dari aktivitas hari ini.",
      ),
    );

    update();
    return root;
  },
};
