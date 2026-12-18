import { h, injectStyle, clearNode } from "../ui.js";

const CSS = `
.app-maps { display:flex; flex-direction:column; height:100%; background:#e8efe2; color:var(--fg); overflow:hidden; }
.app-maps .mp-head { flex:0 0 auto; padding:calc(var(--status-h) + 10px) 14px 0; background:rgba(250,250,252,.94); backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px); border-bottom:.5px solid var(--sep); position:relative; z-index:20; }
.app-maps .mp-title-row { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px; }
.app-maps .mp-title { margin:0; font-size:28px; line-height:1.1; font-weight:800; letter-spacing:-.7px; }
.app-maps .mp-badge { font-size:10px; font-weight:700; letter-spacing:.07em; text-transform:uppercase; color:#1d7a3c; background:rgba(52,199,89,.15); border-radius:99px; padding:4px 9px; }
.app-maps .mp-search-wrap { position:relative; }
.app-maps .mp-search { display:flex; align-items:center; gap:8px; height:40px; padding:0 11px; border-radius:12px; background:rgba(118,118,128,.13); }
.app-maps .mp-search svg { width:16px; height:16px; flex:0 0 16px; color:var(--sub); }
.app-maps .mp-search input { flex:1; min-width:0; border:none; outline:none; background:transparent; color:var(--fg); font:inherit; font-size:16px; -webkit-appearance:none; appearance:none; }
.app-maps .mp-search input::-webkit-search-cancel-button { -webkit-appearance:none; display:none; }
.app-maps .mp-search input::placeholder { color:var(--sub); }
.app-maps .mp-suggest { position:absolute; top:calc(100% + 6px); left:0; right:0; max-height:236px; overflow-y:auto; background:var(--card); border-radius:14px; box-shadow:0 16px 40px rgba(0,0,0,.22); border:.5px solid var(--sep); z-index:40; }
.app-maps .mp-suggest[hidden] { display:none; }
.app-maps .mp-suggest-row { width:100%; display:flex; align-items:center; gap:10px; padding:11px 13px; border:none; border-bottom:.5px solid var(--sep); background:none; color:var(--fg); font:inherit; text-align:left; cursor:pointer; }
.app-maps .mp-suggest-row:last-child { border-bottom:none; }
.app-maps .mp-suggest-row:active { background:var(--card-2); }
.app-maps .mp-suggest-dot { width:9px; height:9px; border-radius:50%; background:#ff3b30; flex:0 0 9px; }
.app-maps .mp-suggest-main { flex:1; min-width:0; }
.app-maps .mp-suggest-name { font-size:14px; font-weight:600; }
.app-maps .mp-suggest-city { font-size:11.5px; color:var(--sub); margin-top:1px; }
.app-maps .mp-suggest-empty { padding:16px 14px; font-size:13px; color:var(--sub); }
.app-maps .mp-chips { display:flex; gap:8px; overflow-x:auto; padding:10px 0 10px; scrollbar-width:none; }
.app-maps .mp-chips::-webkit-scrollbar { display:none; }
.app-maps .mp-chip { flex:0 0 auto; display:flex; align-items:center; gap:6px; border:.5px solid var(--sep); background:rgba(255,255,255,.72); color:var(--fg); border-radius:99px; padding:6px 11px; font:inherit; font-size:12.5px; font-weight:500; cursor:pointer; }
.app-maps .mp-chip-dot { width:7px; height:7px; border-radius:50%; background:#ff3b30; }
.app-maps .mp-chip.on { background:#0a84ff; border-color:#0a84ff; color:#fff; }
.app-maps .mp-chip.on .mp-chip-dot { background:#fff; }
.app-maps .mp-mapwrap { flex:1; min-height:0; position:relative; overflow:hidden; }
.app-maps .mp-mapinner { position:absolute; inset:0; transform-origin:50% 45%; transition:transform .35s ease; will-change:transform; }
.app-maps .mp-bg { position:absolute; inset:0; }
.app-maps .mp-bg svg { width:100%; height:100%; display:block; }
.app-maps .mp-pin { position:absolute; transform:translate(-50%,-100%); display:flex; flex-direction:column; align-items:center; z-index:6; pointer-events:none; transition:left .55s cubic-bezier(.3,.9,.3,1), top .55s cubic-bezier(.3,.9,.3,1); }
.app-maps .mp-pin-label { max-width:124px; margin-bottom:3px; padding:3px 8px; border-radius:8px; background:#fff; color:#1c1c1e; font-size:11px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; box-shadow:0 2px 8px rgba(0,0,0,.2); }
.app-maps .mp-pin-head { width:26px; height:26px; border-radius:50% 50% 50% 0; transform:rotate(-45deg); background:linear-gradient(135deg,#ff6259,#d70015); box-shadow:0 3px 8px rgba(0,0,0,.32); position:relative; }
.app-maps .mp-pin-head::after { content:""; position:absolute; width:9px; height:9px; border-radius:50%; background:#fff; left:50%; top:50%; transform:translate(-50%,-50%); }
.app-maps .mp-user { position:absolute; width:18px; height:18px; border-radius:50%; background:#0a84ff; border:3px solid #fff; box-shadow:0 0 0 1px rgba(0,0,0,.12), 0 2px 8px rgba(0,0,0,.24); transform:translate(-50%,-50%); z-index:5; }
.app-maps .mp-user::after { content:""; position:absolute; inset:-12px; border-radius:50%; background:rgba(10,132,255,.2); animation:mpPulse 2.4s ease-out infinite; }
.app-maps .mp-route { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:4; opacity:0; transition:opacity .25s ease; }
.app-maps .mp-route.on { opacity:1; }
.app-maps .mp-route path { fill:none; stroke:#0a84ff; stroke-width:4; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:8 7; vector-effect:non-scaling-stroke; animation:mpDash 1.1s linear infinite; filter:drop-shadow(0 1px 2px rgba(0,0,0,.25)); }
.app-maps .mp-zoom { position:absolute; right:12px; top:12px; z-index:10; display:flex; flex-direction:column; border-radius:12px; overflow:hidden; background:#fff; box-shadow:0 5px 18px rgba(0,0,0,.2); }
.app-maps .mp-zoom button { width:40px; height:40px; border:none; background:none; color:#1c1c1e; font:inherit; font-size:23px; font-weight:500; line-height:1; cursor:pointer; }
.app-maps .mp-zoom button + button { border-top:.5px solid rgba(60,60,67,.2); }
.app-maps .mp-zoom button:active { background:#f2f2f7; }
.app-maps .mp-zoom button:disabled { opacity:.32; cursor:default; }
.app-maps .mp-recenter { position:absolute; left:12px; bottom:14px; z-index:10; width:42px; height:42px; border:none; border-radius:50%; background:#fff; color:#0a84ff; display:grid; place-items:center; box-shadow:0 5px 18px rgba(0,0,0,.2); cursor:pointer; }
.app-maps .mp-recenter svg { width:21px; height:21px; }
.app-maps .mp-card { flex:0 0 auto; max-height:44%; overflow-y:auto; background:#fff; padding:15px 18px calc(18px + env(safe-area-inset-bottom, 0px)); border-top:.5px solid var(--sep); box-shadow:0 -8px 24px rgba(0,0,0,.08); position:relative; z-index:15; }
.app-maps .mp-card-head { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
.app-maps .mp-place-name { font-size:20px; font-weight:800; letter-spacing:-.4px; line-height:1.2; }
.app-maps .mp-city { font-size:12.5px; color:var(--sub); margin-top:2px; }
.app-maps .mp-kind { flex:0 0 auto; font-size:10px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; color:#0a6cff; background:rgba(10,132,255,.11); border-radius:99px; padding:4px 8px; }
.app-maps .mp-desc { margin:9px 0 10px; font-size:13px; line-height:1.45; color:var(--sub); }
.app-maps .mp-routeinfo { display:flex; align-items:center; gap:6px; min-height:20px; font-size:12.5px; font-weight:600; color:#0a6cff; margin-bottom:10px; }
.app-maps .mp-routeinfo[hidden] { display:none; }
.app-maps .mp-routeinfo svg { width:15px; height:15px; flex:0 0 15px; }
.app-maps .mp-hint { font-size:12px; color:var(--sub); margin-bottom:10px; }
.app-maps .mp-route-btn { width:100%; height:42px; border:none; border-radius:12px; background:#0a84ff; color:#fff; font:inherit; font-size:15px; font-weight:600; cursor:pointer; transition:background .15s, color .15s; }
.app-maps .mp-route-btn.on { background:#e9e9ee; color:#1c1c1e; }
.app-maps .mp-route-btn:active { filter:brightness(.94); }
@keyframes mpPulse { 0% { transform:scale(.55); opacity:.85; } 75% { transform:scale(1.5); opacity:0; } 100% { opacity:0; } }
@keyframes mpDash { to { stroke-dashoffset:-30; } }
`;

const MAP_SVG = `
<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect width="400" height="400" fill="#e8efe2"/>
  <g fill="#dbe1d4">
    <rect x="8" y="8" width="62" height="52" rx="6"/>
    <rect x="116" y="16" width="78" height="40" rx="6"/>
    <rect x="220" y="12" width="52" height="58" rx="6"/>
    <rect x="300" y="14" width="84" height="46" rx="6"/>
    <rect x="20" y="140" width="52" height="74" rx="6"/>
    <rect x="118" y="140" width="66" height="52" rx="6"/>
    <rect x="204" y="150" width="40" height="66" rx="6"/>
    <rect x="296" y="138" width="86" height="72" rx="6"/>
    <rect x="16" y="270" width="58" height="64" rx="6"/>
    <rect x="120" y="268" width="70" height="46" rx="6"/>
    <rect x="212" y="276" width="30" height="58" rx="6"/>
    <rect x="292" y="274" width="88" height="52" rx="6"/>
  </g>
  <g fill="#cfe6bf">
    <rect x="18" y="34" width="100" height="78" rx="20"/>
    <rect x="266" y="244" width="116" height="94" rx="24"/>
    <ellipse cx="330" cy="76" rx="58" ry="42"/>
    <rect x="174" y="128" width="58" height="46" rx="14"/>
  </g>
  <g fill="#b9dca8">
    <circle cx="46" cy="58" r="10"/><circle cx="72" cy="80" r="13"/><circle cx="98" cy="54" r="9"/>
    <circle cx="300" cy="280" r="12"/><circle cx="336" cy="304" r="16"/><circle cx="352" cy="266" r="9"/>
  </g>
  <path d="M-20 320 C 58 302 74 236 156 228 C 236 220 252 144 334 130 C 378 122 404 134 424 124" fill="none" stroke="#a9d8ef" stroke-width="30" stroke-linecap="round"/>
  <path d="M-20 320 C 58 302 74 236 156 228 C 236 220 252 144 334 130 C 378 122 404 134 424 124" fill="none" stroke="#c8e9f7" stroke-width="18" stroke-linecap="round"/>
  <g stroke="#ffffff" stroke-width="16" stroke-linecap="round">
    <path d="M-10 118 H410"/>
    <path d="M92 -10 V410"/>
    <path d="M258 -10 V410"/>
    <path d="M-10 246 H410"/>
    <path d="M-20 366 L420 318"/>
  </g>
  <g stroke="#f4d98c" stroke-width="7" stroke-linecap="round">
    <path d="M-10 118 H410"/>
    <path d="M258 -10 V410"/>
    <path d="M-20 366 L420 318"/>
  </g>
  <g fill="#9aa592" font-family="Inter, system-ui, sans-serif" font-size="8.5" font-weight="700" letter-spacing=".6">
    <text x="26" y="112">JL. MERDEKA</text>
    <text x="266" y="196" transform="rotate(90 266 196)">JL. SUDIRMAN</text>
    <text x="140" y="242">TAMAN KOTA</text>
    <text x="288" y="330">TEPI SUNGAI</text>
  </g>
  <circle cx="330" cy="76" r="3" fill="#8fbf7a"/>
</svg>`;

const PLACES = [
  {
    id: "monas",
    name: "Monas",
    city: "Jakarta Pusat",
    kind: "Monumen",
    x: 34,
    y: 40,
    desc: "Monumen Nasional setinggi 132 meter dengan api kemerdekaan berlapis emas. Area lapangannya cocok untuk jalan pagi dan foto sore.",
  },
  {
    id: "bundaran-hi",
    name: "Bundaran HI",
    city: "Jakarta Pusat",
    kind: "Landmark",
    x: 48,
    y: 55,
    desc: "Bundaran ikonik di jantung Jakarta dengan air mancur dan patung Selamat Datang. Dikelilingi pusat perbelanjaan dan hotel.",
  },
  {
    id: "gedung-sate",
    name: "Gedung Sate",
    city: "Bandung",
    kind: "Sejarah",
    x: 62,
    y: 29,
    desc: "Gedung pemerintahan bergaya kolonial dengan ornamen tusuk sate di puncaknya. Halamannya luas dan sering dipakai berolahraga.",
  },
  {
    id: "kota-tua",
    name: "Kota Tua",
    city: "Jakarta Barat",
    kind: "Wisata",
    x: 22,
    y: 22,
    desc: "Kawasan bersejarah dengan bangunan kolonial, museum, dan alun-alun berbatu. Ramai dengan pesepeda ontel di akhir pekan.",
  },
  {
    id: "tokyo-tower",
    name: "Tokyo Tower",
    city: "Tokyo",
    kind: "Landmark",
    x: 78,
    y: 64,
    desc: "Menara setinggi 333 meter berwarna merah-putih dengan dek observasi. Pemandangan kota Tokyo paling jelas saat langit cerah.",
  },
];

const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>';

const RECENTER_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';

const ROUTE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 19V8a3 3 0 0 1 3-3h9"/><path d="m15 2 3 3-3 3"/><circle cx="6" cy="20" r="1.4"/></svg>';

const SVG_NS = "http://www.w3.org/2000/svg";

function distanceKm(place) {
  const dx = place.x - 50;
  const dy = place.y - 78;
  return Math.round((0.6 + Math.hypot(dx, dy) * 0.085) * 10) / 10;
}

function travelMinutes(place) {
  return Math.max(3, Math.round(distanceKm(place) * 2.4 + 3));
}

export default {
  id: "maps",
  name: "Maps",
  category: "Information",
  icon: "maps",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-maps", CSS);

    let selected = PLACES[0];
    let zoom = 1;
    let routeOn = false;

    const pinLabel = h("div", { class: "mp-pin-label" }, selected.name);
    const pin = h(
      "div",
      {
        class: "mp-pin",
        "data-testid": "maps-pin",
        style: { left: `${selected.x}%`, top: `${selected.y}%` },
      },
      pinLabel,
      h("div", { class: "mp-pin-head" }),
    );

    const routeSvg = document.createElementNS(SVG_NS, "svg");
    routeSvg.setAttribute("class", "mp-route");
    routeSvg.setAttribute("viewBox", "0 0 100 100");
    routeSvg.setAttribute("preserveAspectRatio", "none");
    routeSvg.setAttribute("aria-hidden", "true");
    const routePath = document.createElementNS(SVG_NS, "path");
    routeSvg.appendChild(routePath);

    const userDot = h("div", {
      class: "mp-user",
      title: "Lokasi kamu",
      style: { left: "50%", top: "78%" },
    });

    const mapInner = h(
      "div",
      { class: "mp-mapinner" },
      h("div", { class: "mp-bg", html: MAP_SVG }),
      routeSvg,
      userDot,
      pin,
    );

    const searchInput = h("input", {
      type: "search",
      placeholder: "Search places",
      "aria-label": "Search places",
      "data-testid": "maps-search",
      autocomplete: "off",
      oninput: () => updateSuggestions(),
      onkeydown: (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        const q = searchInput.value.trim().toLowerCase();
        const match = PLACES.find(
          (p) =>
            !q ||
            p.name.toLowerCase().includes(q) ||
            p.city.toLowerCase().includes(q),
        );
        if (match) {
          selectPlace(match);
          searchInput.value = "";
          updateSuggestions();
          searchInput.blur();
        }
      },
    });

    const suggest = h("div", {
      class: "mp-suggest",
      "data-testid": "maps-suggest",
      hidden: true,
    });

    const chips = h(
      "div",
      { class: "mp-chips", role: "tablist", "aria-label": "Places" },
      PLACES.map((place) =>
        h(
          "button",
          {
            class: "mp-chip" + (place === selected ? " on" : ""),
            type: "button",
            role: "tab",
            "aria-selected": place === selected ? "true" : "false",
            "data-testid": `maps-place-${place.id}`,
            onclick: () => selectPlace(place),
          },
          h("span", { class: "mp-chip-dot" }),
          place.name,
        ),
      ),
    );

    const placeName = h("div", { class: "mp-place-name" }, selected.name);
    const placeCity = h("div", { class: "mp-city" }, selected.city);
    const placeKind = h("div", { class: "mp-kind" }, selected.kind);
    const placeDesc = h("div", { class: "mp-desc" }, selected.desc);
    const routeInfo = h("div", { class: "mp-routeinfo", hidden: true });
    const hint = h(
      "div",
      { class: "mp-hint" },
      "Ketuk Rute untuk melihat estimasi perjalanan.",
    );
    const routeBtn = h(
      "button",
      {
        class: "mp-route-btn",
        type: "button",
        "data-testid": "maps-route",
        onclick: () => {
          routeOn = !routeOn;
          updateRoute();
        },
      },
      "Rute",
    );

    const zoomIn = h(
      "button",
      {
        type: "button",
        "aria-label": "Zoom in",
        "data-testid": "maps-zoom-in",
        onclick: () => {
          zoom = Math.min(2.5, Math.round((zoom + 0.3) * 10) / 10);
          applyZoom();
        },
      },
      "+",
    );
    const zoomOut = h(
      "button",
      {
        type: "button",
        "aria-label": "Zoom out",
        "data-testid": "maps-zoom-out",
        onclick: () => {
          zoom = Math.max(1, Math.round((zoom - 0.3) * 10) / 10);
          applyZoom();
        },
      },
      "−",
    );

    const recenter = h(
      "button",
      {
        class: "mp-recenter",
        type: "button",
        "aria-label": "Recenter map",
        "data-testid": "maps-recenter",
        onclick: () => {
          zoom = 1;
          applyZoom();
          ctx.device.toast("Peta dipusatkan");
        },
      },
      h("span", { html: RECENTER_ICON }),
    );

    function applyZoom() {
      mapInner.style.transform = `scale(${zoom})`;
      zoomIn.disabled = zoom >= 2.5;
      zoomOut.disabled = zoom <= 1;
    }

    function updateRoute() {
      if (!routeOn) {
        routeSvg.classList.remove("on");
        routeInfo.hidden = true;
        hint.hidden = false;
        routeBtn.textContent = "Rute";
        routeBtn.classList.remove("on");
        return;
      }
      const d = `M 50 78 L 50 ${selected.y} L ${selected.x} ${selected.y}`;
      routePath.setAttribute("d", d);
      routeSvg.classList.add("on");
      routeInfo.hidden = false;
      routeInfo.textContent = "";
      routeInfo.appendChild(h("span", { html: ROUTE_ICON }));
      routeInfo.appendChild(
        h(
          "span",
          {},
          `${distanceKm(selected).toFixed(1)} km · ${travelMinutes(selected)} mnt`,
        ),
      );
      hint.hidden = true;
      routeBtn.textContent = "Tutup Rute";
      routeBtn.classList.add("on");
    }

    function selectPlace(place) {
      selected = place;
      pin.style.left = `${place.x}%`;
      pin.style.top = `${place.y}%`;
      mapInner.style.transformOrigin = `${place.x}% ${place.y}%`;
      pinLabel.textContent = place.name;
      placeName.textContent = place.name;
      placeCity.textContent = place.city;
      placeKind.textContent = place.kind;
      placeDesc.textContent = place.desc;
      for (const chip of chips.children) {
        const on = chip.textContent === place.name;
        chip.classList.toggle("on", on);
        chip.setAttribute("aria-selected", on ? "true" : "false");
      }
      routeOn = false;
      updateRoute();
    }

    function updateSuggestions() {
      const q = searchInput.value.trim().toLowerCase();
      clearNode(suggest);
      if (!q) {
        suggest.hidden = true;
        return;
      }
      const matches = PLACES.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.kind.toLowerCase().includes(q),
      );
      if (!matches.length) {
        suggest.appendChild(
          h("div", { class: "mp-suggest-empty" }, "No places found"),
        );
      } else {
        for (const place of matches) {
          suggest.appendChild(
            h(
              "button",
              {
                class: "mp-suggest-row",
                type: "button",
                onclick: () => {
                  selectPlace(place);
                  searchInput.value = "";
                  updateSuggestions();
                  searchInput.blur();
                },
              },
              h("span", { class: "mp-suggest-dot" }),
              h(
                "span",
                { class: "mp-suggest-main" },
                h("span", { class: "mp-suggest-name" }, place.name),
                h(
                  "span",
                  { class: "mp-suggest-city" },
                  `${place.kind} · ${place.city}`,
                ),
              ),
            ),
          );
        }
      }
      suggest.hidden = false;
    }

    const root = h(
      "div",
      { class: "app app-maps" },
      h(
        "div",
        { class: "mp-head" },
        h(
          "div",
          { class: "mp-title-row" },
          h("h1", { class: "mp-title" }, "Maps"),
          h("span", { class: "mp-badge" }, "Offline"),
        ),
        h(
          "div",
          { class: "mp-search-wrap" },
          h(
            "div",
            { class: "mp-search" },
            h("span", { html: SEARCH_ICON }),
            searchInput,
          ),
          suggest,
        ),
        chips,
      ),
      h(
        "div",
        { class: "mp-mapwrap" },
        mapInner,
        h("div", { class: "mp-zoom" }, zoomIn, zoomOut),
        recenter,
      ),
      h(
        "div",
        { class: "mp-card" },
        h(
          "div",
          { class: "mp-card-head" },
          h("div", {}, placeName, placeCity),
          placeKind,
        ),
        placeDesc,
        routeInfo,
        hint,
        routeBtn,
      ),
    );

    mapInner.style.transformOrigin = `${selected.x}% ${selected.y}%`;
    applyZoom();
    updateRoute();
    return root;
  },
};
