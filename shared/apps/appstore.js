import { h, injectStyle, appIconNode, clearNode } from "../ui.js";

const CSS = `
.app-appstore { display:flex; flex-direction:column; height:100%; background:var(--bg); color:var(--fg); overflow:hidden; }
.app-appstore .as-head { padding:calc(var(--status-h) + 12px) 18px 8px; background:rgba(242,242,247,.94); backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px); border-bottom:.5px solid var(--sep); position:relative; z-index:5; flex:0 0 auto; }
.app-appstore .as-eyebrow { font-size:11px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:var(--sub); }
.app-appstore .as-title { margin:0; font-size:34px; line-height:1.1; letter-spacing:-1px; font-weight:800; }
.app-appstore .as-search { margin-top:10px; display:flex; align-items:center; gap:7px; height:38px; padding:0 10px; border-radius:11px; background:rgba(118,118,128,.14); }
.app-appstore .as-search svg { width:16px; height:16px; flex:0 0 16px; color:var(--sub); }
.app-appstore .as-search input { flex:1; min-width:0; border:none; outline:none; background:transparent; color:var(--fg); font:inherit; font-size:16px; -webkit-appearance:none; appearance:none; }
.app-appstore .as-search input::-webkit-search-cancel-button { -webkit-appearance:none; display:none; }
.app-appstore .as-search input::placeholder { color:var(--sub); }
.app-appstore .as-clear { border:none; background:rgba(118,118,128,.22); color:var(--sub); width:18px; height:18px; border-radius:50%; font-size:12px; line-height:1; display:grid; place-items:center; padding:0; cursor:pointer; }
.app-appstore .as-clear[hidden] { display:none; }
.app-appstore .as-chips { display:flex; gap:8px; overflow-x:auto; padding:10px 18px 11px; background:rgba(242,242,247,.94); border-bottom:.5px solid var(--sep); scrollbar-width:none; flex:0 0 auto; }
.app-appstore .as-chips::-webkit-scrollbar { display:none; }
.app-appstore .as-chip { flex:0 0 auto; border:.5px solid var(--sep); background:var(--card); color:var(--fg); border-radius:99px; padding:6px 12px; font:inherit; font-size:12.5px; font-weight:600; cursor:pointer; transition:background .15s, color .15s; }
.app-appstore .as-chip.on { background:#0a84ff; border-color:#0a84ff; color:#fff; }
.app-appstore .as-scroll { flex:1; overflow-y:auto; padding:14px 16px 34px; }
.app-appstore .as-hero { position:relative; overflow:hidden; border-radius:20px; padding:18px 18px 20px; color:#fff; background:linear-gradient(135deg,#5e5ce6 0%,#0a84ff 62%,#32ade6 100%); box-shadow:0 10px 24px rgba(10,80,180,.22); margin-bottom:18px; }
.app-appstore .as-hero::after { content:""; position:absolute; width:150px; height:150px; border-radius:50%; right:-46px; top:-60px; background:rgba(255,255,255,.16); }
.app-appstore .as-hero-eyebrow { font-size:10px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; opacity:.8; }
.app-appstore .as-hero-title { font-size:23px; font-weight:800; letter-spacing:-.5px; line-height:1.15; margin-top:5px; max-width:240px; }
.app-appstore .as-hero-sub { font-size:12.5px; line-height:1.4; opacity:.85; margin-top:6px; max-width:250px; }
.app-appstore .as-section { display:flex; align-items:baseline; justify-content:space-between; margin:0 2px 8px; }
.app-appstore .as-section h2 { margin:0; font-size:20px; font-weight:700; letter-spacing:-.3px; }
.app-appstore .as-count { font-size:12px; color:var(--sub); font-weight:500; }
.app-appstore .as-list { display:flex; flex-direction:column; gap:10px; }
.app-appstore .as-card { display:flex; align-items:center; gap:12px; padding:12px; background:var(--card); border-radius:16px; box-shadow:0 1px 2px rgba(0,0,0,.05); }
.app-appstore .as-icon { width:54px; height:54px; flex:0 0 54px; border-radius:13px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,.16); }
.app-appstore .as-icon svg, .app-appstore .as-icon img { width:100%; height:100%; display:block; }
.app-appstore .as-meta { flex:1; min-width:0; }
.app-appstore .as-name { font-size:15px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-appstore .as-cat { font-size:11px; color:var(--sub); margin-top:1px; }
.app-appstore .as-desc { font-size:11.5px; color:var(--sub); line-height:1.35; margin-top:4px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.app-appstore .as-open { flex:0 0 auto; border:none; border-radius:99px; background:rgba(118,118,128,.16); color:var(--accent); font:inherit; font-size:11px; font-weight:800; letter-spacing:.05em; padding:6px 15px; cursor:pointer; transition:transform .1s, background .15s; }
.app-appstore .as-open:active { transform:scale(.94); background:rgba(118,118,128,.28); }
.app-appstore .as-empty { text-align:center; padding:46px 24px; color:var(--sub); }
.app-appstore .as-empty svg { width:42px; height:42px; opacity:.4; margin-bottom:10px; }
.app-appstore .as-empty-title { font-size:16px; font-weight:600; color:var(--fg); }
.app-appstore .as-empty-sub { font-size:12.5px; margin-top:4px; }
`;

const DESCRIPTIONS = {
  Productivity: "Catat ide, atur jadwal, dan selesaikan pekerjaan harianmu.",
  Utilities: "Alat kecil yang siap membantu kebutuhan cepat sehari-hari.",
  Information: "Informasi ringkas dan panduan praktis dalam satu tempat.",
  Social: "Tetap terhubung dengan orang-orang terdekat.",
  Entertainment: "Nikmati waktu luang dengan konten yang ringan.",
  Other: "Aplikasi tambahan yang terpasang di perangkat ini.",
};

const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>';

const EMPTY_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>';

function categoryOf(app) {
  return app.category || "Other";
}

function descriptionFor(app) {
  return DESCRIPTIONS[categoryOf(app)] || DESCRIPTIONS.Other;
}

export default {
  id: "appstore",
  name: "App Store",
  category: "Entertainment",
  icon: "appstore",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-appstore", CSS);

    const apps = ctx.device.getApps().filter((app) => app.id !== "appstore");
    const categories = [
      "All",
      ...Array.from(new Set(apps.map(categoryOf))).sort((a, b) =>
        a.localeCompare(b),
      ),
    ];

    let activeCategory = "All";
    let query = "";

    const list = h("div", { class: "as-list" });
    const count = h("span", { class: "as-count" });
    const empty = h(
      "div",
      { class: "as-empty", hidden: true },
      h("div", { html: EMPTY_ICON }),
      h("div", { class: "as-empty-title" }, "No Apps Found"),
      h(
        "div",
        { class: "as-empty-sub" },
        "Coba kata kunci atau kategori lain.",
      ),
    );

    const searchInput = h("input", {
      type: "search",
      placeholder: "Search apps",
      "aria-label": "Search apps",
      "data-testid": "appstore-search",
      autocomplete: "off",
      oninput: (e) => {
        query = e.target.value;
        clearBtn.hidden = !query;
        renderList();
      },
    });

    const clearBtn = h(
      "button",
      {
        class: "as-clear",
        type: "button",
        "aria-label": "Clear search",
        "data-testid": "appstore-clear",
        hidden: true,
        onclick: () => {
          query = "";
          searchInput.value = "";
          clearBtn.hidden = true;
          renderList();
          searchInput.focus();
        },
      },
      "×",
    );

    const chips = h(
      "div",
      { class: "as-chips", role: "tablist", "aria-label": "Categories" },
      categories.map((cat) =>
        h(
          "button",
          {
            class: "as-chip" + (cat === activeCategory ? " on" : ""),
            type: "button",
            role: "tab",
            "aria-selected": cat === activeCategory ? "true" : "false",
            "data-testid": `appstore-cat-${cat.toLowerCase()}`,
            onclick: () => {
              activeCategory = cat;
              for (const btn of chips.children) {
                const on = btn.textContent === cat;
                btn.classList.toggle("on", on);
                btn.setAttribute("aria-selected", on ? "true" : "false");
              }
              renderList();
            },
          },
          cat,
        ),
      ),
    );

    function renderList() {
      const q = query.trim().toLowerCase();
      const filtered = apps.filter((app) => {
        const cat = categoryOf(app);
        if (activeCategory !== "All" && cat !== activeCategory) return false;
        if (!q) return true;
        return (
          app.name.toLowerCase().includes(q) || cat.toLowerCase().includes(q)
        );
      });

      clearNode(list);
      for (const app of filtered) {
        const cat = categoryOf(app);
        list.appendChild(
          h(
            "article",
            { class: "as-card" },
            appIconNode(app, "as-icon"),
            h(
              "div",
              { class: "as-meta" },
              h("div", { class: "as-name" }, app.name),
              h("div", { class: "as-cat" }, cat),
              h("div", { class: "as-desc" }, descriptionFor(app)),
            ),
            h(
              "button",
              {
                class: "as-open",
                type: "button",
                "data-testid": `appstore-open-${app.id}`,
                "aria-label": `Open ${app.name}`,
                onclick: () => ctx.device.openApp(app.id),
              },
              "OPEN",
            ),
          ),
        );
      }

      count.textContent = `${filtered.length} app${filtered.length === 1 ? "" : "s"}`;
      empty.hidden = filtered.length > 0;
      list.hidden = filtered.length === 0;
    }

    const root = h(
      "div",
      { class: "app app-appstore" },
      h(
        "div",
        { class: "as-head" },
        h("div", { class: "as-eyebrow" }, "App Store"),
        h("h1", { class: "as-title" }, "Apps"),
        h(
          "div",
          { class: "as-search" },
          h("span", { html: SEARCH_ICON }),
          searchInput,
          clearBtn,
        ),
      ),
      chips,
      h(
        "div",
        { class: "as-scroll" },
        h(
          "div",
          { class: "as-hero" },
          h("div", { class: "as-hero-eyebrow" }, "Curated for you"),
          h("div", { class: "as-hero-title" }, "Everything on your phone"),
          h(
            "div",
            { class: "as-hero-sub" },
            "Jelajahi aplikasi bawaan dan aplikasi perangkat dalam satu daftar.",
          ),
        ),
        h("div", { class: "as-section" }, h("h2", {}, "All Apps"), count),
        list,
        empty,
      ),
    );

    renderList();
    return root;
  },
};
