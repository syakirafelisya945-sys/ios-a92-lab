import { h, injectStyle, appIconNode, clearNode } from "../ui.js";

const CSS = `
.app-safari { display:flex; flex-direction:column; height:100%; background:linear-gradient(180deg,#f7f7fb 0%,#eef0f5 100%); color:var(--fg); overflow:hidden; }
.app-safari .sf-top { flex:0 0 auto; padding:calc(var(--status-h) + 4px) 12px 10px; background:rgba(248,248,250,.92); backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px); border-bottom:.5px solid var(--sep); position:relative; z-index:5; }
.app-safari .sf-toolbar { display:flex; align-items:center; height:30px; margin-bottom:6px; }
.app-safari .sf-back { width:44px; height:30px; display:flex; align-items:center; border:none; background:none; color:var(--accent); font:inherit; font-size:26px; line-height:1; padding:0 0 3px; cursor:pointer; }
.app-safari .sf-back:disabled { opacity:.28; cursor:default; }
.app-safari .sf-toolbar-title { flex:1; text-align:center; font-size:12.5px; font-weight:600; color:var(--sub); letter-spacing:.02em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-safari .sf-toolbar-spacer { width:44px; flex:0 0 44px; }
.app-safari .sf-form { display:flex; align-items:center; gap:8px; }
.app-safari .sf-field { flex:1; min-width:0; display:flex; align-items:center; gap:7px; height:38px; padding:0 10px; border-radius:11px; background:rgba(118,118,128,.14); }
.app-safari .sf-aa { font-size:12px; font-weight:600; color:var(--sub); letter-spacing:-.5px; flex:0 0 auto; }
.app-safari .sf-field input { flex:1; min-width:0; border:none; outline:none; background:transparent; color:var(--fg); font:inherit; font-size:16px; -webkit-appearance:none; appearance:none; }
.app-safari .sf-field input::placeholder { color:var(--sub); }
.app-safari .sf-go { flex:0 0 auto; height:36px; padding:0 14px; border:none; border-radius:10px; background:var(--accent); color:#fff; font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
.app-safari .sf-go:active { filter:brightness(.9); }
.app-safari .sf-body { flex:1; overflow-y:auto; padding:18px 18px 34px; }
.app-safari .sf-section { margin-bottom:22px; }
.app-safari .sf-section-head { display:flex; align-items:baseline; justify-content:space-between; gap:10px; margin-bottom:10px; }
.app-safari .sf-section-title { font-size:21px; font-weight:700; letter-spacing:-.4px; }
.app-safari .sf-clear-history { border:none; background:none; color:var(--accent); font:inherit; font-size:13px; font-weight:500; padding:2px 0; cursor:pointer; }
.app-safari .sf-fav-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px 6px; }
.app-safari .sf-fav { display:flex; flex-direction:column; align-items:center; gap:7px; border:none; background:none; padding:0; color:var(--fg); font:inherit; cursor:pointer; min-width:0; }
.app-safari .sf-fav:active { transform:scale(.95); }
.app-safari .sf-fav-icon { width:56px; height:56px; border-radius:13px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,.14); }
.app-safari .sf-fav-icon svg, .app-safari .sf-fav-icon img { width:100%; height:100%; display:block; }
.app-safari .sf-fav-label { font-size:11.5px; color:var(--fg); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
.app-safari .sf-card { width:100%; display:flex; align-items:center; gap:11px; padding:12px 14px; margin-bottom:8px; border:none; border-radius:14px; background:var(--card); color:var(--fg); font:inherit; text-align:left; box-shadow:0 1px 2px rgba(0,0,0,.05); cursor:pointer; }
.app-safari .sf-card:active { background:var(--card-2); }
.app-safari .sf-card-main { flex:1; min-width:0; }
.app-safari .sf-card-title { font-size:14.5px; font-weight:600; line-height:1.3; }
.app-safari .sf-card-sub { font-size:11.5px; color:var(--sub); margin-top:2px; }
.app-safari .sf-card-glyph { width:30px; height:30px; flex:0 0 30px; border-radius:9px; display:grid; place-items:center; background:rgba(10,132,255,.12); color:var(--accent); }
.app-safari .sf-card-glyph svg { width:17px; height:17px; }
.app-safari .sf-chev { color:#c7c7cc; font-size:20px; line-height:1; flex:0 0 auto; }
.app-safari .sf-offline { display:inline-flex; align-items:center; gap:5px; font-size:10.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#9a6400; background:rgba(255,159,10,.16); padding:4px 8px; border-radius:99px; }
.app-safari .sf-search-title { margin:12px 0 4px; font-size:28px; line-height:1.15; font-weight:800; letter-spacing:-.7px; overflow-wrap:anywhere; }
.app-safari .sf-search-sub { margin:0 0 18px; color:var(--sub); font-size:13px; line-height:1.4; }
.app-safari .sf-result { width:100%; display:flex; align-items:center; gap:12px; padding:13px 14px; margin-bottom:9px; border:none; border-radius:15px; background:var(--card); color:var(--fg); font:inherit; text-align:left; box-shadow:0 1px 2px rgba(0,0,0,.05); cursor:pointer; }
.app-safari .sf-result:active { background:var(--card-2); }
.app-safari .sf-result-icon { width:44px; height:44px; flex:0 0 44px; border-radius:11px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,.14); }
.app-safari .sf-result-icon svg, .app-safari .sf-result-icon img { width:100%; height:100%; display:block; }
.app-safari .sf-result-main { flex:1; min-width:0; }
.app-safari .sf-result-title { font-size:14.5px; font-weight:600; }
.app-safari .sf-result-desc { font-size:12px; color:var(--sub); line-height:1.35; margin-top:2px; }
.app-safari .sf-result-open { font-size:10.5px; font-weight:700; letter-spacing:.04em; color:var(--accent); margin-top:4px; text-transform:uppercase; }
.app-safari .sf-article { max-width:560px; }
.app-safari .sf-article-kicker { font-size:11px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--accent); margin-bottom:6px; }
.app-safari .sf-article-title { margin:0 0 6px; font-size:29px; line-height:1.15; letter-spacing:-.7px; }
.app-safari .sf-article-meta { font-size:12px; color:var(--sub); margin-bottom:16px; }
.app-safari .sf-article p { font-size:15px; line-height:1.6; color:var(--fg); margin:0 0 14px; }
.app-safari .sf-article-note { margin-top:22px; padding:12px 14px; border-radius:12px; background:rgba(10,132,255,.08); color:var(--sub); font-size:12px; line-height:1.45; }
.app-safari .sf-empty { color:var(--sub); font-size:13px; padding:6px 2px 2px; }
`;

const FAVORITES = [
  { id: "weather", name: "Weather", iconId: "weather" },
  { id: "maps", name: "Maps", iconId: "maps" },
  { id: "notes", name: "Notes", iconId: "notes" },
  { id: "calendar", name: "Calendar", iconId: "calendar" },
  { id: "appstore", name: "App Store", iconId: "appstore" },
];

const READING_SEED = [
  {
    id: "read-1",
    title: "Kebiasaan kecil yang menghemat baterai",
    source: "Tips iPhone",
    minutes: 3,
    body: [
      "Baterai tidak perlu selalu penuh untuk tetap sehat. Menjaga level antara 20% dan 80% membantu mengurangi tekanan pada sel baterai dalam jangka panjang.",
      "Matikan layar yang tidak dipakai, turunkan kecerahan, dan pakai mode gelap. Fitur latar belakang seperti refresh aplikasi juga bisa dibatasi saat baterai menipis.",
      "Jika perangkat terasa hangat saat diisi, lepaskan casing dan hindari memakai HP sambil mengisi daya.",
    ],
  },
  {
    id: "read-2",
    title: "Gestur navigasi yang sering terlewat",
    source: "Panduan Singkat",
    minutes: 2,
    body: [
      "Geser dari tepi kiri layar untuk kembali ke halaman sebelumnya. Gestur ini bekerja di hampir semua aplikasi dan jauh lebih cepat daripada mencari tombol back.",
      "Tarik ke bawah dari tengah layar utama untuk membuka pencarian. Dari Control Center, tekan lama tombol tertentu untuk membuka opsi tambahan.",
      "Coba juga ketuk dua kali pada teks untuk memilih kata, lalu geser pegangan seleksi untuk memperluas pilihan.",
    ],
  },
  {
    id: "read-3",
    title: "Mulai rutinitas pagi yang lebih tenang",
    source: "Produktivitas",
    minutes: 4,
    body: [
      "Siapkan tiga hal sebelum tidur: jadwal besok, satu prioritas utama, dan alarm yang realistis. Pagi jadi lebih ringan karena keputusan sudah diambil malam sebelumnya.",
      "Saat bangun, hindari langsung membuka media sosial. Beri waktu sepuluh menit untuk minum air, meregangkan badan, dan melihat agenda hari ini.",
      "Gunakan mode Fokus selama jam kerja agar notifikasi yang tidak penting tidak memecah perhatian.",
    ],
  },
];

const RESULT_POOL = [
  {
    appId: "weather",
    title: "Prakiraan cuaca hari ini",
    desc: "Suhu, peluang hujan, dan angin untuk kota kamu.",
    keys: ["cuaca", "weather", "hujan", "suhu", "panas", "angin"],
  },
  {
    appId: "maps",
    title: "Jelajahi peta dan tempat",
    desc: "Cari lokasi, lihat rute, dan temukan tempat menarik.",
    keys: ["peta", "maps", "lokasi", "rute", "jalan", "tempat"],
  },
  {
    appId: "notes",
    title: "Catatan cepat",
    desc: "Simpan ide, daftar, dan pengingat singkat.",
    keys: ["catatan", "notes", "tulis", "ide", "daftar"],
  },
  {
    appId: "music",
    title: "Putar musik",
    desc: "Lanjutkan lagu favorit atau coba daftar putar baru.",
    keys: ["musik", "lagu", "music", "dengar", "audio"],
  },
  {
    appId: "tips",
    title: "Tips iPhone",
    desc: "Gestur, baterai, privasi, dan trik produktivitas.",
    keys: ["tips", "iphone", "ios", "panduan", "trik"],
  },
  {
    appId: "appstore",
    title: "Jelajahi App Store",
    desc: "Temukan aplikasi baru yang ada di perangkat.",
    keys: ["app", "aplikasi", "download", "store", "install"],
  },
];

const CLOCK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

const BOOK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5c2.6-1 5.3-.8 8 .8 2.7-1.6 5.4-1.8 8-.8v13c-2.6-1-5.3-.8-8 .8-2.7-1.6-5.4-1.8-8-.8z"/><path d="M12 6.3v13"/></svg>';

function looksLikeUrl(value) {
  const s = value.trim();
  if (/^https?:\/\/\S+$/i.test(s)) return true;
  if (/^www\.\S+$/i.test(s)) return true;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s);
}

function normalizeUrl(value) {
  const s = value.trim();
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

function whenLabel(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return `${String(d.getHours()).padStart(2, "0")}.${String(
      d.getMinutes(),
    ).padStart(2, "0")}`;
  }
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function pickResults(query) {
  const q = query.toLowerCase();
  const matched = RESULT_POOL.filter((r) =>
    r.keys.some((key) => q.includes(key)),
  );
  const out = matched.slice();
  for (const result of RESULT_POOL) {
    if (out.length >= 3) break;
    if (!out.includes(result)) out.push(result);
  }
  return out.slice(0, 3);
}

export default {
  id: "safari",
  name: "Safari",
  category: "Entertainment",
  icon: "safari",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-safari", CSS);

    const appMap = new Map(ctx.device.getApps().map((app) => [app.id, app]));
    let reading = ctx.storage.get("reading", null);
    if (!Array.isArray(reading) || reading.length === 0) {
      reading = READING_SEED.map((item) => ({ ...item, body: [...item.body] }));
      ctx.storage.set("reading", reading);
    }
    let history = ctx.storage.get("history", []);
    if (!Array.isArray(history)) history = [];
    let view = { name: "start" };

    const input = h("input", {
      type: "text",
      placeholder: "Search or enter website",
      "aria-label": "Search or enter website",
      "data-testid": "safari-url",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      enterkeyhint: "go",
    });

    const backBtn = h(
      "button",
      {
        class: "sf-back",
        type: "button",
        "aria-label": "Back to Start Page",
        "data-testid": "safari-back",
        onclick: () => {
          if (view.name === "start") return;
          goStart();
        },
      },
      "‹",
    );

    const toolbarTitle = h("div", { class: "sf-toolbar-title" }, "Start Page");
    const body = h("div", { class: "sf-body" });

    function recordHistory(query) {
      const q = query.trim();
      if (!q) return;
      history = [
        { q, at: Date.now() },
        ...history.filter(
          (item) => String(item.q).toLowerCase() !== q.toLowerCase(),
        ),
      ].slice(0, 8);
      ctx.storage.set("history", history);
    }

    function setView(next) {
      view = next;
      render();
    }

    function goStart() {
      input.value = "";
      setView({ name: "start" });
    }

    function runSearch(rawValue) {
      const raw = String(rawValue ?? "").trim();
      if (!raw) {
        ctx.device.toast("Ketik alamat atau kata kunci");
        return;
      }
      recordHistory(raw);

      if (ctx.bridge.native) {
        const target = looksLikeUrl(raw)
          ? normalizeUrl(raw)
          : `https://www.google.com/search?q=${encodeURIComponent(raw)}`;
        const result = ctx.bridge.openUrl(target);
        ctx.device.toast(
          result && result.ok === false
            ? "Browser tidak bisa dibuka"
            : "Membuka di browser",
        );
        return;
      }

      input.value = raw;
      input.blur();
      setView({ name: "search", query: raw });
    }

    function openTarget(appId) {
      if (!appMap.has(appId)) {
        ctx.device.toast("Aplikasi tidak tersedia");
        return;
      }
      ctx.device.openApp(appId);
    }

    function favButton(item) {
      return h(
        "button",
        {
          class: "sf-fav",
          type: "button",
          "data-testid": `safari-fav-${item.id}`,
          onclick: () => {
            if (!appMap.has(item.id)) {
              ctx.device.toast(`${item.name} tidak tersedia`);
              return;
            }
            ctx.device.openApp(item.id);
          },
        },
        appIconNode(appMap.get(item.id) || item, "sf-fav-icon"),
        h("span", { class: "sf-fav-label" }, item.name),
      );
    }

    function renderStart() {
      const favorites = h(
        "div",
        { class: "sf-fav-grid" },
        FAVORITES.map(favButton),
      );

      const readingSection = h(
        "div",
        { class: "sf-section" },
        h(
          "div",
          { class: "sf-section-head" },
          h("div", { class: "sf-section-title" }, "Reading List"),
        ),
        ...reading.map((article) =>
          h(
            "button",
            {
              class: "sf-card",
              type: "button",
              "data-testid": `safari-reading-${article.id}`,
              onclick: () => {
                input.value = "";
                setView({ name: "article", article });
              },
            },
            h("span", { class: "sf-card-glyph", html: BOOK_ICON }),
            h(
              "span",
              { class: "sf-card-main" },
              h("span", { class: "sf-card-title" }, article.title),
              h(
                "span",
                { class: "sf-card-sub" },
                `${article.source} · ${article.minutes} min read`,
              ),
            ),
            h("span", { class: "sf-chev" }, "›"),
          ),
        ),
      );

      const historySection = h(
        "div",
        { class: "sf-section" },
        h(
          "div",
          { class: "sf-section-head" },
          h("div", { class: "sf-section-title" }, "History"),
          h(
            "button",
            {
              class: "sf-clear-history",
              type: "button",
              "data-testid": "safari-clear-history",
              onclick: () => {
                history = [];
                ctx.storage.remove("history");
                render();
                ctx.device.toast("Riwayat dibersihkan");
              },
            },
            "Clear",
          ),
        ),
        history.length
          ? history.map((item, index) =>
              h(
                "button",
                {
                  class: "sf-card",
                  type: "button",
                  "data-testid": `safari-history-${index}`,
                  onclick: () => runSearch(item.q),
                },
                h("span", { class: "sf-card-glyph", html: CLOCK_ICON }),
                h(
                  "span",
                  { class: "sf-card-main" },
                  h("span", { class: "sf-card-title" }, item.q),
                  h("span", { class: "sf-card-sub" }, whenLabel(item.at)),
                ),
                h("span", { class: "sf-chev" }, "›"),
              ),
            )
          : h("div", { class: "sf-empty" }, "Belum ada riwayat pencarian."),
      );

      return h(
        "div",
        {},
        h(
          "div",
          { class: "sf-section" },
          h(
            "div",
            { class: "sf-section-head" },
            h("div", { class: "sf-section-title" }, "Favorites"),
          ),
          favorites,
        ),
        readingSection,
        historySection,
      );
    }

    function renderSearch() {
      const results = pickResults(view.query);
      return h(
        "div",
        {},
        h("span", { class: "sf-offline" }, "Offline preview"),
        h("h1", { class: "sf-search-title" }, `Pencarian: ${view.query}`),
        h(
          "p",
          { class: "sf-search-sub" },
          "Mode web menampilkan hasil simulasi. Ketuk kartu untuk membuka aplikasi terkait.",
        ),
        ...results.map((result, index) => {
          const app = appMap.get(result.appId) || {
            id: result.appId,
            name: result.title,
            iconId: result.appId,
          };
          return h(
            "button",
            {
              class: "sf-result",
              type: "button",
              "data-testid": `safari-result-${index}`,
              onclick: () => openTarget(result.appId),
            },
            appIconNode(app, "sf-result-icon"),
            h(
              "span",
              { class: "sf-result-main" },
              h("span", { class: "sf-result-title" }, result.title),
              h("span", { class: "sf-result-desc" }, result.desc),
              h(
                "span",
                { class: "sf-result-open" },
                `Open ${app.name || result.appId}`,
              ),
            ),
          );
        }),
      );
    }

    function renderArticle() {
      const article = view.article;
      return h(
        "article",
        { class: "sf-article" },
        h("div", { class: "sf-article-kicker" }, "Reading List"),
        h("h1", { class: "sf-article-title" }, article.title),
        h(
          "div",
          { class: "sf-article-meta" },
          `${article.source} · ${article.minutes} min read`,
        ),
        ...article.body.map((paragraph) => h("p", {}, paragraph)),
        h(
          "div",
          { class: "sf-article-note" },
          "Artikel ini tersimpan lokal di perangkat dan tetap bisa dibaca tanpa jaringan.",
        ),
      );
    }

    function render() {
      clearNode(body);
      if (view.name === "search") body.appendChild(renderSearch());
      else if (view.name === "article") body.appendChild(renderArticle());
      else body.appendChild(renderStart());

      backBtn.disabled = view.name === "start";
      toolbarTitle.textContent =
        view.name === "search"
          ? "Search Results"
          : view.name === "article"
            ? "Reading List"
            : "Start Page";
    }

    const root = h(
      "div",
      { class: "app app-safari" },
      h(
        "div",
        { class: "sf-top" },
        h(
          "div",
          { class: "sf-toolbar" },
          backBtn,
          toolbarTitle,
          h("span", { class: "sf-toolbar-spacer" }),
        ),
        h(
          "form",
          {
            class: "sf-form",
            onsubmit: (e) => {
              e.preventDefault();
              runSearch(input.value);
            },
          },
          h(
            "div",
            { class: "sf-field" },
            h("span", { class: "sf-aa" }, "aA"),
            input,
          ),
          h(
            "button",
            {
              class: "sf-go",
              type: "submit",
              "data-testid": "safari-go",
            },
            "Go",
          ),
        ),
      ),
      body,
    );

    render();
    return root;
  },
};
