import { h, injectStyle } from "../ui.js";
import { getWallpaper } from "../wallpapers.js";

const CSS = `
.app-shortcuts { height:100%; overflow-y:auto; padding:calc(var(--status-h) + 16px) 18px 34px; background:linear-gradient(180deg,#f7f7fb 0%,#eceef4 100%); color:var(--fg); }
.app-shortcuts .sh-head { margin-bottom:18px; }
.app-shortcuts .sh-eyebrow { font-size:11px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#af52de; }
.app-shortcuts .sh-head h1 { margin:2px 0 5px; font-size:34px; line-height:1.05; font-weight:800; letter-spacing:-1.1px; }
.app-shortcuts .sh-head p { margin:0; font-size:13px; line-height:1.45; color:var(--sub); max-width:300px; }
.app-shortcuts .sh-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:13px; }
.app-shortcuts .sh-card { position:relative; overflow:hidden; min-height:138px; border:none; border-radius:19px; padding:14px; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-end; color:#fff; font:inherit; text-align:left; cursor:pointer; box-shadow:0 9px 22px rgba(20,20,40,.17); transition:transform .12s ease, filter .12s ease; -webkit-tap-highlight-color:transparent; }
.app-shortcuts .sh-card::after { content:""; position:absolute; width:128px; height:128px; border-radius:50%; right:-42px; top:-54px; background:rgba(255,255,255,.14); pointer-events:none; }
.app-shortcuts .sh-card:active { transform:scale(.955); filter:brightness(1.07); }
.app-shortcuts .sh-glyph { position:absolute; top:14px; left:14px; width:38px; height:38px; border-radius:11px; background:rgba(255,255,255,.2); display:grid; place-items:center; }
.app-shortcuts .sh-glyph svg { width:22px; height:22px; }
.app-shortcuts .sh-name { position:relative; z-index:1; font-size:15px; font-weight:700; letter-spacing:-.2px; line-height:1.2; text-shadow:0 1px 3px rgba(0,0,0,.12); }
.app-shortcuts .sh-sub { position:relative; z-index:1; font-size:10.5px; opacity:.82; margin-top:3px; line-height:1.3; }
.app-shortcuts .sh-calculator { background:linear-gradient(145deg,#5e5ce6,#2f2c9e); }
.app-shortcuts .sh-timer { background:linear-gradient(145deg,#ff9f0a,#ff375f); }
.app-shortcuts .sh-theme { background:linear-gradient(145deg,#3a3a3c,#111113); }
.app-shortcuts .sh-wallpaper { background:linear-gradient(145deg,#30d158,#0a84ff); }
.app-shortcuts .sh-music { background:linear-gradient(145deg,#ff2d55,#af52de); }
.app-shortcuts .sh-note { background:linear-gradient(145deg,#ffb340,#ff7a00); }
.app-shortcuts .sh-camera { background:linear-gradient(145deg,#8e8e93,#3a3a3c); }
.app-shortcuts .sh-call { background:linear-gradient(145deg,#34c759,#0b7a33); }
.app-shortcuts .sh-foot { display:flex; align-items:center; justify-content:center; gap:6px; margin-top:20px; color:var(--sub); font-size:11.5px; text-align:center; }
.app-shortcuts .sh-foot svg { width:13px; height:13px; flex:0 0 13px; opacity:.7; }
`;

const GLYPHS = {
  calculator:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.8" width="14" height="18.4" rx="3"/><path d="M8.4 7.2h7.2"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.4h.01M12 14.4h.01M15.5 14.4h.01M8.5 17.8h.01M12 17.8h.01M15.5 17.8h.01"/></svg>',
  timer:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.8v3.9l2.6 1.6M9.5 2.8h5M12 2.8v3.2M18.6 6.4l1.5 1.5"/></svg>',
  theme:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.2A8.4 8.4 0 0 1 9.8 3.8 8.5 8.5 0 1 0 20.2 14.2z"/></svg>',
  wallpaper:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.6" cy="9.6" r="1.5"/><path d="m4 17 5.2-4.6 4.2 3.8 3.1-2.6L21 17.2"/></svg>',
  music:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5.5l10-2V16"/><ellipse cx="6.4" cy="18" rx="2.6" ry="2"/><ellipse cx="16.4" cy="16" rx="2.6" ry="2"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5h9.5L19 8v12.5H5z"/><path d="M14.5 3.5V8H19"/><path d="M8.5 12.5h7M8.5 16h4.5"/></svg>',
  camera:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.2h3l1.4-2h7.2l1.4 2h3A1.8 1.8 0 0 1 21.8 10v8.2a1.8 1.8 0 0 1-1.8 1.8H4a1.8 1.8 0 0 1-1.8-1.8V10A1.8 1.8 0 0 1 4 8.2z"/><circle cx="12" cy="13.6" r="3.6"/></svg>',
  call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5 9 8l-2 2a13.5 13.5 0 0 0 7 7l2-2 4.5 2.4-.6 3A2 2 0 0 1 17.7 22C10 21.3 2.7 14 2 6.3a2 2 0 0 1 1.6-2.1z"/></svg>',
};

const LOCK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';

const WALLPAPER_IDS = ["dusk", "aurora", "pearl", "amber"];

const SHORTCUTS = [
  {
    id: "calculator",
    title: "Kalkulator",
    sub: "Hitung cepat",
    run: (ctx) => {
      ctx.device.openApp("calculator");
      return "Membuka Kalkulator";
    },
  },
  {
    id: "timer",
    title: "Timer 1 Menit",
    sub: "Mulai hitung mundur",
    run: (ctx) => {
      ctx.device.openApp("clock", { tab: "timer" });
      return "Timer dibuka";
    },
  },
  {
    id: "theme",
    title: "Ganti Tema",
    sub: "Terang ↔ gelap",
    run: (ctx) => {
      const current = ctx.device.getSetting("theme");
      const next = current === "dark" ? "light" : "dark";
      ctx.device.setSetting("theme", next);
      return next === "dark" ? "Tema gelap aktif" : "Tema terang aktif";
    },
  },
  {
    id: "wallpaper",
    title: "Wallpaper Berikutnya",
    sub: "Ganti latar layar",
    run: (ctx) => {
      const current = ctx.device.getSetting("wallpaper");
      const index = WALLPAPER_IDS.indexOf(current);
      const next = WALLPAPER_IDS[(index + 1) % WALLPAPER_IDS.length];
      ctx.device.setSetting("wallpaper", next);
      return `Wallpaper: ${getWallpaper(next).name}`;
    },
  },
  {
    id: "music",
    title: "Putar Musik",
    sub: "Play / pause",
    run: (ctx) => {
      const state = ctx.device.music.getState() || {};
      const wasPlaying = !!state.playing;
      ctx.device.music.toggle();
      return wasPlaying ? "Musik dijeda" : "Musik diputar";
    },
  },
  {
    id: "note",
    title: "Catatan Baru",
    sub: "Buka editor Notes",
    run: (ctx) => {
      ctx.device.openApp("notes", { new: true });
      return "Catatan baru dibuka";
    },
  },
  {
    id: "camera",
    title: "Kamera",
    sub: "Ambil momen",
    run: (ctx) => {
      ctx.device.openApp("camera");
      return "Membuka Kamera";
    },
  },
  {
    id: "call",
    title: "Panggilan",
    sub: "Buka dialer",
    run: (ctx) => {
      ctx.device.openApp("phone");
      return "Membuka Panggilan";
    },
  },
];

export default {
  id: "shortcuts",
  name: "Shortcuts",
  category: "Utilities",
  icon: "shortcuts",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-shortcuts", CSS);

    const runShortcut = (shortcut) => {
      try {
        const message = shortcut.run(ctx);
        if (message) ctx.device.toast(message);
      } catch {
        ctx.device.toast("Aksi gagal dijalankan");
      }
    };

    const root = h(
      "div",
      { class: "app app-shortcuts" },
      h(
        "div",
        { class: "sh-head" },
        h("div", { class: "sh-eyebrow" }, "Akira Squad"),
        h("h1", {}, "Shortcuts"),
        h(
          "p",
          {},
          "Ketuk kartu untuk menjalankan aksi nyata di perangkat ini.",
        ),
      ),
      h(
        "div",
        { class: "sh-grid" },
        SHORTCUTS.map((shortcut) =>
          h(
            "button",
            {
              class: `sh-card sh-${shortcut.id}`,
              type: "button",
              "data-testid": `shortcut-${shortcut.id}`,
              "aria-label": shortcut.title,
              onclick: () => runShortcut(shortcut),
            },
            h("span", { class: "sh-glyph", html: GLYPHS[shortcut.id] }),
            h("span", { class: "sh-name" }, shortcut.title),
            h("span", { class: "sh-sub" }, shortcut.sub),
          ),
        ),
      ),
      h(
        "div",
        { class: "sh-foot" },
        h("span", { html: LOCK_ICON }),
        "Berjalan lokal, tanpa jaringan.",
      ),
    );

    return root;
  },
};
