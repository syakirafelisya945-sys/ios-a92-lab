import { h, injectStyle, clearNode } from "../ui.js";
import { hashString, mulberry32 } from "../logic/store.js";

const CSS = `
.app-stocks { height:100%; overflow-y:auto; background:#000; color:#fff; padding:calc(var(--status-h) + 10px) 16px 30px; }
.app-stocks .stk-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; }
.app-stocks .stk-head h1 { margin:0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-stocks .stk-head p { margin:3px 0 0; font-size:12px; color:rgba(235,235,245,.55); }
.app-stocks .stk-refresh { width:40px; height:40px; border-radius:50%; border:none; background:#1c1c1e; color:#0a84ff; font-size:20px; line-height:1; cursor:pointer; }
.app-stocks .stk-refresh:active { background:#2c2c2e; transform:scale(.95); }
.app-stocks .stk-list { margin-top:16px; display:flex; flex-direction:column; gap:8px; }
.app-stocks .stk-row { display:grid; grid-template-columns:minmax(0,1fr) 64px auto; align-items:center; gap:10px; width:100%; border:none; background:#1c1c1e; color:#fff; border-radius:14px; padding:12px 13px; font:inherit; text-align:left; cursor:pointer; }
.app-stocks .stk-row:active { background:#2c2c2e; }
.app-stocks .stk-id { display:flex; flex-direction:column; min-width:0; gap:1px; }
.app-stocks .stk-ticker { font-size:15px; font-weight:800; letter-spacing:.4px; }
.app-stocks .stk-name { font-size:11px; color:rgba(235,235,245,.55); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.app-stocks .stk-spark { width:64px; height:28px; display:block; }
.app-stocks .stk-num { display:flex; flex-direction:column; align-items:flex-end; gap:2px; }
.app-stocks .stk-price { font-size:14px; font-weight:700; font-variant-numeric:tabular-nums; }
.app-stocks .stk-chg { font-size:11px; font-weight:700; font-variant-numeric:tabular-nums; }
.app-stocks .up { color:#30d158; }
.app-stocks .down { color:#ff453a; }
.app-stocks .stk-nav { display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
.app-stocks .stk-back { border:none; background:none; color:#0a84ff; font:inherit; font-size:17px; cursor:pointer; padding:4px 0; }
.app-stocks .stk-sym { font-size:30px; font-weight:800; letter-spacing:-.5px; }
.app-stocks .stk-company { font-size:12px; color:rgba(235,235,245,.55); margin-top:2px; }
.app-stocks .stk-big { margin-top:16px; font-size:38px; font-weight:800; letter-spacing:-1.2px; font-variant-numeric:tabular-nums; }
.app-stocks .stk-delta { margin-top:4px; font-size:14px; font-weight:600; }
.app-stocks .stk-chart-card { margin-top:18px; background:#1c1c1e; border-radius:16px; padding:12px; }
.app-stocks .stk-ranges { display:flex; gap:6px; margin-bottom:8px; }
.app-stocks .stk-range { flex:1; border:none; background:transparent; color:rgba(235,235,245,.55); font:inherit; font-size:12px; font-weight:700; padding:7px 0; border-radius:8px; cursor:pointer; }
.app-stocks .stk-range.on { background:#2c2c2e; color:#fff; }
.app-stocks .stk-chart { display:block; width:100%; height:auto; }
.app-stocks .stk-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-top:14px; }
.app-stocks .stk-stat { background:#1c1c1e; border-radius:13px; padding:12px; }
.app-stocks .stk-stat-label { font-size:10px; text-transform:uppercase; letter-spacing:.8px; color:rgba(235,235,245,.5); }
.app-stocks .stk-stat-val { margin-top:6px; font-size:15px; font-weight:700; font-variant-numeric:tabular-nums; }
.app-stocks .stk-foot { margin:18px 4px 0; font-size:11px; color:rgba(235,235,245,.35); line-height:1.5; }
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

const STOCKS = [
  { ticker: "AKRA", name: "Akira Nusantara", base: 4250, sector: "Perbankan" },
  { ticker: "NUSA", name: "Nusa Digital", base: 1875, sector: "Teknologi" },
  { ticker: "LANG", name: "Langit Airways", base: 3120, sector: "Penerbangan" },
  { ticker: "SAMU", name: "Samudra Logistik", base: 2760, sector: "Logistik" },
  { ticker: "DART", name: "Dartana Energi", base: 5980, sector: "Energi" },
  { ticker: "BINT", name: "Bintang Pangan", base: 1440, sector: "Konsumen" },
];

const RANGES = ["1D", "1W", "1M"];

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function quoteFor(stock, dateKey, tick) {
  const rnd = mulberry32(hashString(`${stock.ticker}|${dateKey}|${tick}`));
  const changePct = Math.round((rnd() - 0.48) * 700) / 100;
  const price = Math.max(100, Math.round(stock.base * (1 + changePct / 100)));
  const prev = Math.max(100, Math.round(price / (1 + changePct / 100)));
  const volume = 1_000_000 + Math.floor(rnd() * 45_000_000);
  return { price, changePct, prev, volume };
}

function seriesFor(stock, dateKey, tick, range, endPrice) {
  const count = range === "1D" ? 18 : range === "1W" ? 30 : 44;
  const amp = range === "1D" ? 0.005 : range === "1W" ? 0.011 : 0.018;
  const rnd = mulberry32(
    hashString(`${stock.ticker}|${dateKey}|${tick}|${range}`),
  );
  const vals = [];
  let v = endPrice * (1 - (rnd() - 0.5) * amp * 3);
  for (let i = 0; i < count; i++) {
    v += (rnd() - 0.5) * endPrice * amp;
    v = Math.max(endPrice * 0.6, Math.min(endPrice * 1.4, v));
    vals.push(v);
  }
  const scale = endPrice / vals[vals.length - 1];
  return vals.map((x) => x * scale);
}

function polyPoints(values, w, h, pad) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (v - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
}

const fmtRp = (n) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;
const fmtPct = (p) =>
  `${p >= 0 ? "+" : "-"}${Math.abs(p).toFixed(2).replace(".", ",")}%`;
const fmtVol = (v) => `${(v / 1_000_000).toFixed(1)}M`;

function sparkline(values, up) {
  return s(
    "svg",
    { class: "stk-spark", viewBox: "0 0 64 28", "aria-hidden": "true" },
    s("polyline", {
      points: polyPoints(values, 64, 28, 2).join(" "),
      fill: "none",
      stroke: up ? "#30d158" : "#ff453a",
      "stroke-width": "1.8",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  );
}

function chart(values, up) {
  const W = 320;
  const H = 150;
  const pad = 8;
  const color = up ? "#30d158" : "#ff453a";
  const pts = polyPoints(values, W, H, pad);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p}`).join(" ");
  const area = `${line} L${(W - pad).toFixed(1)},${H - 1} L${pad.toFixed(1)},${H - 1} Z`;
  const last = pts[pts.length - 1].split(",");
  const grid = [0.25, 0.5, 0.75].map((k) =>
    s("line", {
      x1: pad,
      x2: W - pad,
      y1: (pad + (H - pad * 2) * k).toFixed(1),
      y2: (pad + (H - pad * 2) * k).toFixed(1),
      stroke: "rgba(255,255,255,.06)",
      "stroke-width": "1",
    }),
  );
  return s(
    "svg",
    {
      class: "stk-chart",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "Price chart",
    },
    s(
      "defs",
      {},
      s(
        "linearGradient",
        { id: "stkFill", x1: "0", y1: "0", x2: "0", y2: "1" },
        s("stop", { offset: "0", "stop-color": color, "stop-opacity": "0.28" }),
        s("stop", { offset: "1", "stop-color": color, "stop-opacity": "0" }),
      ),
    ),
    grid,
    s("path", { d: area, fill: "url(#stkFill)" }),
    s("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: color,
      "stroke-width": "2.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
    s("circle", { cx: last[0], cy: last[1], r: "3.2", fill: color }),
  );
}

export default {
  id: "stocks",
  name: "Stocks",
  category: "Information",
  icon: "stocks",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-stocks", CSS);

    let tick = 0;
    let selected = null;
    let range = "1D";
    const root = h("div", { class: "app app-stocks" });
    const dateKey = todayKey();

    function refresh() {
      tick += 1;
      ctx.device.toast("Prices refreshed");
      render();
    }

    function statCell(label, value) {
      return h(
        "div",
        { class: "stk-stat" },
        h("div", { class: "stk-stat-label" }, label),
        h("div", { class: "stk-stat-val" }, value),
      );
    }

    function listView() {
      const rows = STOCKS.map((stock) => {
        const q = quoteFor(stock, dateKey, tick);
        const up = q.changePct >= 0;
        return h(
          "button",
          {
            class: "stk-row",
            type: "button",
            "data-testid": `stock-row-${stock.ticker}`,
            onclick: () => {
              selected = stock.ticker;
              range = "1D";
              render();
            },
          },
          h(
            "span",
            { class: "stk-id" },
            h("span", { class: "stk-ticker" }, stock.ticker),
            h("span", { class: "stk-name" }, stock.name),
          ),
          sparkline(seriesFor(stock, dateKey, tick, "1D", q.price), up),
          h(
            "span",
            { class: "stk-num" },
            h("span", { class: "stk-price" }, fmtRp(q.price)),
            h(
              "span",
              { class: `stk-chg ${up ? "up" : "down"}` },
              fmtPct(q.changePct),
            ),
          ),
        );
      });

      return h(
        "div",
        {},
        h(
          "div",
          { class: "stk-head" },
          h(
            "div",
            {},
            h("h1", {}, "Stocks"),
            h(
              "p",
              {},
              `Watchlist · ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`,
            ),
          ),
          h(
            "button",
            {
              class: "stk-refresh",
              type: "button",
              "aria-label": "Refresh prices",
              "data-testid": "stocks-refresh",
              onclick: refresh,
            },
            "↻",
          ),
        ),
        h("div", { class: "stk-list" }, rows),
        h(
          "p",
          { class: "stk-foot" },
          "Harga dan grafik adalah simulasi offline yang dihitung deterministik dari tanggal hari ini.",
        ),
      );
    }

    function detailView(stock) {
      const q = quoteFor(stock, dateKey, tick);
      const values = seriesFor(stock, dateKey, tick, range, q.price);
      const up = q.changePct >= 0;
      const high = Math.max(...values);
      const low = Math.min(...values);
      const mult = range === "1D" ? 1 : range === "1W" ? 5 : 21;

      return h(
        "div",
        {},
        h(
          "div",
          { class: "stk-nav" },
          h(
            "button",
            {
              class: "stk-back",
              type: "button",
              "data-testid": "stocks-back",
              onclick: () => {
                selected = null;
                render();
              },
            },
            "‹ Stocks",
          ),
          h(
            "button",
            {
              class: "stk-refresh",
              type: "button",
              "aria-label": "Refresh prices",
              "data-testid": "stocks-refresh",
              onclick: refresh,
            },
            "↻",
          ),
        ),
        h("div", { class: "stk-sym" }, stock.ticker),
        h("div", { class: "stk-company" }, `${stock.name} · ${stock.sector}`),
        h(
          "div",
          { class: "stk-big", "data-testid": "stock-price" },
          fmtRp(q.price),
        ),
        h(
          "div",
          { class: `stk-delta ${up ? "up" : "down"}` },
          `${fmtPct(q.changePct)} hari ini · ${fmtRp(q.prev)} sebelumnya`,
        ),
        h(
          "div",
          { class: "stk-chart-card" },
          h(
            "div",
            { class: "stk-ranges" },
            RANGES.map((r) =>
              h(
                "button",
                {
                  class: "stk-range" + (r === range ? " on" : ""),
                  type: "button",
                  "data-testid": `stock-range-${r}`,
                  onclick: () => {
                    range = r;
                    render();
                  },
                },
                r,
              ),
            ),
          ),
          chart(values, up),
        ),
        h(
          "div",
          { class: "stk-stats" },
          statCell("High", fmtRp(high)),
          statCell("Low", fmtRp(low)),
          statCell("Volume", fmtVol(q.volume * mult)),
        ),
        h(
          "p",
          { class: "stk-foot" },
          "Data simulasi tanpa jaringan. Tekan ↻ untuk variasi harga baru.",
        ),
      );
    }

    function render() {
      clearNode(root);
      const stock = selected ? STOCKS.find((x) => x.ticker === selected) : null;
      root.appendChild(stock ? detailView(stock) : listView());
    }

    render();
    return root;
  },
};
