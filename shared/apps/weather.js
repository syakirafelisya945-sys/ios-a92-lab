import { h, injectStyle, clearNode } from "../ui.js";
import { getWeather, CITIES } from "../logic/weather.js";

const CSS = `
.app-weather, .app-weather * { box-sizing:border-box; }
.app-weather { position:relative; height:100%; overflow:hidden; color:#fff; background:linear-gradient(180deg,#15408a 0%,#2e6cc4 34%,#5b97e0 62%,#2b5ca3 82%,#12294f 100%); }
.app-weather .wx-glow { position:absolute; border-radius:50%; filter:blur(46px); pointer-events:none; opacity:.75; }
.app-weather .wx-glow.g1 { width:260px; height:260px; right:-80px; top:-40px; background:radial-gradient(circle,rgba(255,214,10,.55),rgba(255,214,10,0) 68%); }
.app-weather .wx-glow.g2 { width:320px; height:320px; left:-110px; top:180px; background:radial-gradient(circle,rgba(92,200,255,.5),rgba(92,200,255,0) 68%); }
.app-weather .wx-glow.g3 { width:280px; height:280px; right:-90px; bottom:-60px; background:radial-gradient(circle,rgba(10,132,255,.55),rgba(10,132,255,0) 70%); }
.app-weather .wx-scroll { position:relative; z-index:1; height:100%; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:calc(var(--status-h) + 8px) 16px 38px; }
.app-weather .wx-top { display:flex; justify-content:center; padding:2px 0 6px; }
.app-weather .wx-city { display:inline-flex; align-items:center; gap:6px; padding:7px 14px; border-radius:999px; border:1px solid rgba(255,255,255,.22); background:rgba(255,255,255,.14); color:#fff; font:inherit; font-size:15px; font-weight:600; cursor:pointer; -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); -webkit-tap-highlight-color:transparent; transition:background .15s,transform .1s; }
.app-weather .wx-city:active { transform:scale(.96); background:rgba(255,255,255,.24); }
.app-weather .wx-city svg { width:14px; height:14px; display:block; flex:0 0 auto; }
.app-weather .wx-main { animation:wxFadeUp .28s ease both; }
@keyframes wxFadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
.app-weather .wx-hero { display:flex; flex-direction:column; align-items:center; text-align:center; padding:10px 0 8px; }
.app-weather .wx-hero-ico { width:58px; height:58px; margin-bottom:4px; filter:drop-shadow(0 4px 10px rgba(0,0,0,.25)); }
.app-weather .wx-temp { font-size:92px; line-height:1; font-weight:300; letter-spacing:-5px; padding-left:5px; text-shadow:0 2px 18px rgba(0,0,0,.18); font-variant-numeric:tabular-nums; }
.app-weather .wx-cond { font-size:20px; font-weight:500; margin-top:4px; text-shadow:0 1px 8px rgba(0,0,0,.15); }
.app-weather .wx-hilo { font-size:15px; font-weight:500; color:rgba(255,255,255,.82); margin-top:5px; letter-spacing:.01em; font-variant-numeric:tabular-nums; }
.app-weather .wx-card { background:rgba(255,255,255,.13); border:1px solid rgba(255,255,255,.16); border-radius:18px; padding:12px 14px; margin-top:12px; -webkit-backdrop-filter:blur(22px) saturate(140%); backdrop-filter:blur(22px) saturate(140%); box-shadow:0 8px 24px rgba(0,0,0,.12); }
.app-weather .wx-card-title { font-size:11.5px; font-weight:600; text-transform:uppercase; letter-spacing:.07em; color:rgba(255,255,255,.72); padding-bottom:8px; margin-bottom:10px; border-bottom:1px solid rgba(255,255,255,.14); }
.app-weather .wx-ico { display:inline-flex; flex:0 0 auto; }
.app-weather .wx-ico svg { width:100%; height:100%; display:block; }
.app-weather .wx-city .wx-ico { width:14px; height:14px; }
.app-weather .wx-hours { display:flex; gap:20px; overflow-x:auto; padding:2px 2px 5px; scrollbar-width:none; -webkit-overflow-scrolling:touch; }
.app-weather .wx-hours::-webkit-scrollbar { display:none; }
.app-weather .wx-hour { flex:0 0 auto; display:flex; flex-direction:column; align-items:center; gap:8px; min-width:36px; }
.app-weather .wx-hr { font-size:12.5px; font-weight:500; color:rgba(255,255,255,.78); white-space:nowrap; font-variant-numeric:tabular-nums; }
.app-weather .wx-hour.now .wx-hr { color:#fff; font-weight:700; }
.app-weather .wx-hr-ico { width:24px; height:24px; }
.app-weather .wx-ht { font-size:16px; font-weight:600; font-variant-numeric:tabular-nums; }
.app-weather .wx-days { display:flex; flex-direction:column; }
.app-weather .wx-day { display:grid; grid-template-columns:62px 24px 28px minmax(0,1fr) 28px; align-items:center; gap:8px; padding:8px 0; border-top:1px solid rgba(255,255,255,.1); }
.app-weather .wx-day:first-child { border-top:none; padding-top:2px; }
.app-weather .wx-day:last-child { padding-bottom:2px; }
.app-weather .wx-day-name { font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-weather .wx-day-ico { width:24px; height:24px; }
.app-weather .wx-lo { font-size:14px; color:rgba(255,255,255,.62); text-align:right; font-variant-numeric:tabular-nums; }
.app-weather .wx-hi { font-size:14px; font-weight:600; text-align:right; font-variant-numeric:tabular-nums; }
.app-weather .wx-bar { position:relative; height:5px; border-radius:999px; background:rgba(0,0,0,.24); overflow:hidden; }
.app-weather .wx-bar-fill { position:absolute; top:0; bottom:0; border-radius:999px; background:linear-gradient(90deg,#7cd4ff,#ffd60a); }
`;

const RAYS = `<path d="M16 3.2v3.6M16 25.2v3.6M3.2 16h3.6M25.2 16h3.6M6.95 6.95l2.55 2.55M22.5 22.5l2.55 2.55M25.05 6.95L22.5 9.5M9.5 22.5l-2.55 2.55"/>`;
const CLOUD = `<circle cx="10.5" cy="19.5" r="5"/><circle cx="17" cy="15.5" r="7"/><circle cx="23.5" cy="19.5" r="5"/><rect x="7.5" y="19.5" width="21" height="6" rx="3"/>`;

const WX_ICONS = {
  sun: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="16" cy="16" r="6.4" fill="#ffd60a"/><g stroke="#ffd60a" stroke-width="2.2" stroke-linecap="round">${RAYS}</g></svg>`,
  partly: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#ffd60a"/><g stroke="#ffd60a" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v3M3 12h3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1"/></g><g fill="#fff"><circle cx="13.5" cy="21" r="5.4"/><circle cx="20" cy="17.6" r="6.8"/><circle cx="26" cy="21.6" r="4.8"/><rect x="10.5" y="21.5" width="18.5" height="6" rx="3"/></g></svg>`,
  cloud: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#f5f5f7">${CLOUD}</g><path d="M10 25.5h15" stroke="rgba(10,60,140,.28)" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  rain: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#f5f5f7"><circle cx="10.5" cy="14.5" r="4.6"/><circle cx="16.5" cy="11" r="6.2"/><circle cx="22.5" cy="14.6" r="4.6"/><rect x="7.5" y="14.5" width="19.5" height="5.6" rx="2.8"/></g><g stroke="#7cc8ff" stroke-width="2.2" stroke-linecap="round"><path d="M11.5 23l-1.6 4.2M17 22.4l-1.6 4.6M22.5 23l-1.6 4.2"/></g></svg>`,
  storm: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="#f5f5f7"><circle cx="10.5" cy="13" r="4.6"/><circle cx="16.5" cy="9.5" r="6.2"/><circle cx="22.5" cy="13.1" r="4.6"/><rect x="7.5" y="13" width="19.5" height="5.6" rx="2.8"/></g><polygon points="17.5,17.6 11.8,25 15.6,25 13.8,30.6 20.6,22.6 16.6,22.6 18.9,17.6" fill="#ffd60a"/></svg>`,
};

function wxIcon(cond, cls = "") {
  const svg = WX_ICONS[cond] || WX_ICONS.cloud;
  return h("span", {
    class: `wx-ico ${cls}`.trim(),
    "aria-hidden": "true",
    html: svg,
  });
}

const PIN_SVG = `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.2s4.6-4 4.6-8A4.6 4.6 0 0 0 3.4 6.2c0 4 4.6 8 4.6 8z"/><circle cx="8" cy="6.2" r="1.6"/></svg>`;
const CHEV_SVG = `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3.5 10 8l-4.5 4.5"/></svg>`;

const pad2 = (n) => String(n).padStart(2, "0");

export default {
  id: "weather",
  name: "Weather",
  category: "Information",
  icon: "weather",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-weather", CSS);

    let cityIndex = Math.max(
      0,
      CITIES.findIndex((c) => c.id === "jakarta"),
    );

    const cityName = h(
      "span",
      { class: "wx-city-name" },
      CITIES[cityIndex].name,
    );
    const cityBtn = h(
      "button",
      {
        type: "button",
        class: "wx-city",
        "data-testid": "weather-city",
        "aria-label": `Change city, currently ${CITIES[cityIndex].name}`,
        onclick: () => {
          cityIndex = (cityIndex + 1) % CITIES.length;
          render();
        },
      },
      h("span", { class: "wx-ico", html: PIN_SVG }),
      cityName,
      h("span", { class: "wx-ico", html: CHEV_SVG }),
    );

    const main = h("div", { class: "wx-main" });
    const scroll = h(
      "div",
      { class: "wx-scroll" },
      h("div", { class: "wx-top" }, cityBtn),
      main,
    );
    const root = h(
      "div",
      { class: "app app-weather" },
      h("div", { class: "wx-glow g1" }),
      h("div", { class: "wx-glow g2" }),
      h("div", { class: "wx-glow g3" }),
      scroll,
    );

    function render() {
      const city = CITIES[cityIndex];
      const w = getWeather(city.id, new Date());
      cityName.textContent = city.name;
      cityBtn.setAttribute("aria-label", `Change city, currently ${city.name}`);

      clearNode(main);

      const hero = h(
        "section",
        { class: "wx-hero" },
        wxIcon(w.condition, "wx-hero-ico"),
        h(
          "div",
          { class: "wx-temp", "data-testid": "weather-temp" },
          `${w.current}°`,
        ),
        h(
          "div",
          { class: "wx-cond", "data-testid": "weather-cond" },
          w.conditionLabel,
        ),
        h("div", { class: "wx-hilo" }, `H:${w.hi}°   L:${w.lo}°`),
      );

      const nowHour = new Date().getHours();
      const hours = h(
        "div",
        { class: "wx-hours" },
        w.hourly.map((it) =>
          h(
            "div",
            { class: `wx-hour${it.hour === nowHour ? " now" : ""}` },
            h("span", { class: "wx-hr" }, `${pad2(it.hour)}:00`),
            wxIcon(it.cond, "wx-hr-ico"),
            h("span", { class: "wx-ht" }, `${it.temp}°`),
          ),
        ),
      );

      const lows = w.daily.map((d) => d.lo);
      const highs = w.daily.map((d) => d.hi);
      const min = Math.min(...lows);
      const span = Math.max(1, Math.max(...highs) - min);
      const days = h(
        "div",
        { class: "wx-days" },
        w.daily.map((d, i) => {
          const left = ((d.lo - min) / span) * 100;
          const width = Math.max(8, ((d.hi - d.lo) / span) * 100 - left);
          return h(
            "div",
            { class: "wx-day", "data-testid": `weather-day-${i}` },
            h("span", { class: "wx-day-name" }, d.day),
            wxIcon(d.cond, "wx-day-ico"),
            h("span", { class: "wx-lo" }, `${d.lo}°`),
            h(
              "span",
              { class: "wx-bar", "aria-hidden": "true" },
              h("span", {
                class: "wx-bar-fill",
                style: {
                  left: `${left.toFixed(1)}%`,
                  width: `${width.toFixed(1)}%`,
                },
              }),
            ),
            h("span", { class: "wx-hi" }, `${d.hi}°`),
          );
        }),
      );

      main.appendChild(hero);
      main.appendChild(
        h(
          "section",
          { class: "wx-card wx-hourly-card" },
          h("div", { class: "wx-card-title" }, "Hourly Forecast"),
          hours,
        ),
      );
      main.appendChild(
        h(
          "section",
          { class: "wx-card wx-daily-card" },
          h("div", { class: "wx-card-title" }, "10-Day Forecast"),
          days,
        ),
      );
    }

    render();
    ctx.onDispose(() => {
      clearNode(main);
    });
    return root;
  },
};
