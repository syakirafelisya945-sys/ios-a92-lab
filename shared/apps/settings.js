import { h, injectStyle, appIconNode, switchButton, chevron } from "../ui.js";
import { WALLPAPERS, drawWallpaper } from "../wallpapers.js";

const CSS = `
.app-settings { background: var(--bg); color: var(--fg); min-height: 100%; padding-bottom: 42px; transition: background .25s, color .25s; }
.app-settings.dark { --bg:#000; --fg:#fff; --sub:rgba(235,235,245,.6); --card:#1c1c1e; --card-2:#2c2c2e; --sep:rgba(84,84,88,.65); --accent:#0a84ff; }
.app-settings .set-head { padding: calc(var(--status-h) + 8px) 18px 6px; }
.app-settings .set-head h1 { margin:0; font-size:34px; font-weight:700; letter-spacing:-.4px; }
.app-settings .set-body { padding: 6px 16px 0; }
.app-settings .set-section-title { font-size:12.5px; text-transform:uppercase; letter-spacing:.4px; color:var(--sub); margin:18px 12px 7px; font-weight:500; }
.app-settings .set-group { background: var(--card); border-radius:14px; overflow:hidden; }
.app-settings .set-row { display:flex; align-items:center; gap:12px; padding:11px 14px; min-height:46px; border-bottom:.5px solid var(--sep); }
.app-settings .set-row:last-child { border-bottom:none; }
.app-settings .set-row.tappable { cursor:pointer; }
.app-settings .set-row.tappable:active { background: rgba(127,127,127,.18); }
.app-settings .set-ico { width:30px; height:30px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:16px; flex:none; }
.app-settings .set-main { flex:1; min-width:0; }
.app-settings .set-title { font-size:15.5px; }
.app-settings .set-sub { font-size:12px; color:var(--sub); margin-top:2px; }
.app-settings .set-value { font-size:14px; color:var(--sub); }
.app-settings .profile-card { display:flex; align-items:center; gap:14px; padding:16px 14px; }
.app-settings .avatar { width:56px; height:56px; border-radius:50%; background:linear-gradient(145deg,#6a8dff,#b06ab3); display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:700; color:#fff; flex:none; }
.app-settings .wall-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; padding:12px; }
.app-settings .wall-thumb { position:relative; aspect-ratio:9/17; border-radius:11px; border:2px solid transparent; cursor:pointer; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,.25); }
.app-settings .wall-thumb.on { border-color: var(--accent); }
.app-settings .wall-thumb span { position:absolute; left:0; right:0; bottom:6px; text-align:center; font-size:10px; font-weight:600; color:#fff; text-shadow:0 1px 3px rgba(0,0,0,.7); }
.app-settings .wall-thumb.dark-text span { color:#1c1c1e; text-shadow:none; }
.app-settings .set-slider { -webkit-appearance:none; appearance:none; height:6px; border-radius:3px; background: linear-gradient(90deg, var(--accent) var(--pct,50%), rgba(127,127,127,.35) var(--pct,50%)); outline:none; flex:1; min-width:0; }
.app-settings .set-slider::-webkit-slider-thumb { -webkit-appearance:none; width:22px; height:22px; border-radius:50%; background:#fff; box-shadow:0 1px 4px rgba(0,0,0,.4); }
.app-settings .set-slider::-moz-range-thumb { width:22px; height:22px; border:none; border-radius:50%; background:#fff; }
.app-settings .hidden-item { display:flex; align-items:center; gap:10px; padding:9px 14px; border-bottom:.5px solid var(--sep); }
.app-settings .hidden-item:last-child { border-bottom:none; }
.app-settings .hidden-item .app-icon { width:32px; height:32px; border-radius:8px; overflow:hidden; flex:none; }
.app-settings .hidden-item .app-icon svg, .app-settings .hidden-item .app-icon img { width:100%; height:100%; display:block; }
.app-settings .mini-btn { border:none; border-radius:14px; padding:5px 12px; font-family:inherit; font-size:12.5px; font-weight:600; background:var(--accent); color:#fff; cursor:pointer; }
.app-settings .mini-btn.ghost { background: rgba(127,127,127,.22); color: var(--fg); }
.app-settings .set-btn-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 14px; border-bottom:.5px solid var(--sep); }
.app-settings .set-btn-row:last-child { border-bottom:none; }
.app-settings .big-action { width:100%; border:none; border-radius:13px; padding:13px; font-family:inherit; font-size:15px; font-weight:600; color:#fff; background:var(--accent); cursor:pointer; margin-top:12px; }
.app-settings .big-action:active { filter:brightness(.9); }
.app-settings .set-footer { text-align:center; color:var(--sub); font-size:11.5px; margin-top:22px; padding-bottom:10px; }
`;

function setSliderFill(input) {
  const pct =
    ((Number(input.value) - Number(input.min)) /
      (Number(input.max) - Number(input.min))) *
    100;
  input.style.setProperty("--pct", pct + "%");
}

export default {
  id: "settings",
  name: "Settings",
  category: "Utilities",
  icon: "settings",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-settings", CSS);
    const dev = ctx.device;
    const info = ctx.bridge.getDeviceInfo();
    const theme = dev.getSetting("theme");
    const root = h("div", {
      class: `app app-settings ${theme === "dark" ? "dark" : ""}`,
      "data-testid": "app-settings",
    });
    ctx.setStatusStyle(theme === "dark" ? "light" : "dark");

    const body = h("div", { class: "set-body" });
    const refreshAppearance = () => {
      const t = dev.getSetting("theme");
      root.classList.toggle("dark", t === "dark");
      ctx.setStatusStyle(t === "dark" ? "light" : "dark");
    };

    // Header + profil
    root.appendChild(h("div", { class: "set-head" }, h("h1", {}, "Settings")));
    const profile = h(
      "div",
      { class: "set-group" },
      h(
        "div",
        { class: "profile-card" },
        h(
          "div",
          { class: "avatar" },
          info.native ? "A92" : ctx.profile.id === "iphone11" ? "iP" : "A92",
        ),
        h(
          "div",
          { class: "set-main" },
          h(
            "div",
            { class: "set-title", style: "font-size:18px;font-weight:600" },
            info.model || ctx.profile.name,
          ),
          h(
            "div",
            { class: "set-sub" },
            `${info.os || ctx.profile.osLabel}${info.native ? " · Native" : " · Web"}`,
          ),
          h(
            "div",
            { class: "set-sub" },
            `iOS Lab · ${ctx.profile.id === "iphone11" ? "iPhone 11 Reference" : "Proyek A92"}`,
          ),
        ),
      ),
    );
    body.appendChild(profile);

    // Appearance
    body.appendChild(h("div", { class: "set-section-title" }, "Appearance"));
    const themeSwitch = switchButton(
      theme === "dark",
      (on) => {
        dev.setSetting("theme", on ? "dark" : "light");
        refreshAppearance();
      },
      { "data-testid": "settings-theme" },
    );
    body.appendChild(
      h(
        "div",
        { class: "set-group" },
        h(
          "div",
          { class: "set-row" },
          h(
            "div",
            { class: "set-ico", style: "background:#1c1c1e;color:#fff" },
            "◐",
          ),
          h(
            "div",
            { class: "set-main" },
            h("div", { class: "set-title" }, "Dark Mode"),
            h("div", { class: "set-sub" }, "Panel, Control Center & Settings"),
          ),
          themeSwitch,
        ),
      ),
    );

    // Wallpaper
    body.appendChild(h("div", { class: "set-section-title" }, "Wallpaper"));
    const wallGroup = h("div", { class: "set-group" });
    const wallGrid = h("div", { class: "wall-grid" });
    const renderWalls = () => {
      const current = dev.getSetting("wallpaper");
      wallGrid.replaceChildren();
      for (const wp of WALLPAPERS) {
        wallGrid.appendChild(
          h(
            "div",
            {
              class: `wall-thumb ${wp.id === current ? "on" : ""} ${wp.darkText ? "dark-text" : ""}`,
              "data-testid": `settings-wallpaper-${wp.id}`,
              role: "button",
              style: `background:${wp.css}`,
              onclick: () => {
                dev.setSetting("wallpaper", wp.id);
                renderWalls();
                dev.toast(`Wallpaper: ${wp.name}`);
              },
            },
            h("span", {}, wp.name),
          ),
        );
      }
    };
    renderWalls();
    wallGroup.appendChild(wallGrid);
    if (ctx.bridge.native) {
      wallGroup.appendChild(
        h(
          "div",
          { class: "set-btn-row" },
          h(
            "div",
            { class: "set-main" },
            h("div", { class: "set-title" }, "Wallpaper Android"),
            h(
              "div",
              { class: "set-sub" },
              "Pasang wallpaper ini ke layar ColorOS",
            ),
          ),
          h(
            "button",
            {
              class: "mini-btn",
              type: "button",
              "data-testid": "settings-native-wallpaper",
              onclick: () => {
                try {
                  const canvas = document.createElement("canvas");
                  drawWallpaper(
                    canvas,
                    dev.getSetting("wallpaper"),
                    1080,
                    2400,
                  );
                  const b64 = canvas.toDataURL("image/png").split(",")[1];
                  const res = ctx.bridge.setWallpaper(b64);
                  dev.toast(
                    res && res.ok
                      ? "Wallpaper Android dipasang"
                      : "Gagal memasang wallpaper",
                  );
                } catch (e) {
                  dev.toast("Gagal memasang wallpaper");
                }
              },
            },
            "Pasang",
          ),
        ),
      );
    }
    body.appendChild(wallGroup);

    // Display & Sound
    body.appendChild(
      h("div", { class: "set-section-title" }, "Display & Brightness"),
    );
    const bright = h("input", {
      type: "range",
      min: 8,
      max: 100,
      step: 1,
      value: dev.getSetting("brightness"),
      class: "set-slider",
      "data-testid": "settings-brightness",
      "aria-label": "Brightness",
    });
    setSliderFill(bright);
    bright.addEventListener("input", () => {
      setSliderFill(bright);
      dev.setSetting("brightness", Number(bright.value));
    });
    body.appendChild(
      h(
        "div",
        { class: "set-group" },
        h(
          "div",
          { class: "set-row" },
          h(
            "div",
            { class: "set-ico", style: "background:#ff9f0a;color:#fff" },
            "☀",
          ),
          h(
            "div",
            {
              class: "set-main",
              style: "display:flex;align-items:center;gap:10px",
            },
            bright,
          ),
        ),
      ),
    );

    body.appendChild(h("div", { class: "set-section-title" }, "Sound"));
    const vol = h("input", {
      type: "range",
      min: 0,
      max: 100,
      step: 1,
      value: dev.getSetting("volume"),
      class: "set-slider",
      "data-testid": "settings-volume",
      "aria-label": "Volume",
    });
    setSliderFill(vol);
    vol.addEventListener("input", () => {
      setSliderFill(vol);
      dev.setSetting("volume", Number(vol.value));
    });
    body.appendChild(
      h(
        "div",
        { class: "set-group" },
        h(
          "div",
          { class: "set-row" },
          h(
            "div",
            { class: "set-ico", style: "background:#ff375f;color:#fff" },
            "♪",
          ),
          h(
            "div",
            {
              class: "set-main",
              style: "display:flex;align-items:center;gap:10px",
            },
            vol,
          ),
        ),
      ),
    );

    // Lock screen
    body.appendChild(h("div", { class: "set-section-title" }, "Lock Screen"));
    body.appendChild(
      h(
        "div",
        { class: "set-group" },
        h(
          "div",
          { class: "set-row" },
          h(
            "div",
            { class: "set-ico", style: "background:#5856d6;color:#fff" },
            "🔒",
          ),
          h(
            "div",
            { class: "set-main" },
            h("div", { class: "set-title" }, "Show on Launch"),
            h(
              "div",
              { class: "set-sub" },
              "Tampilkan layar kunci saat launcher dibuka",
            ),
          ),
          switchButton(
            dev.getSetting("lockOnStart"),
            (on) => dev.setSetting("lockOnStart", on),
            { "data-testid": "settings-lock" },
          ),
        ),
      ),
    );

    // Hidden apps
    const hiddenSection = h("div", { class: "set-group" });
    const renderHidden = () => {
      hiddenSection.replaceChildren();
      const hidden = dev.getSetting("hidden") || [];
      const catalog = dev.getApps();
      const byId = new Map(catalog.map((a) => [a.id, a]));
      const hiddenApps = hidden.map((id) => byId.get(id)).filter(Boolean);
      if (!hiddenApps.length) {
        hiddenSection.appendChild(
          h(
            "div",
            { class: "set-row" },
            h(
              "div",
              { class: "set-main" },
              h(
                "div",
                { class: "set-sub" },
                "No hidden apps. Long-press an icon on Home to remove it.",
              ),
            ),
          ),
        );
        return;
      }
      for (const app of hiddenApps) {
        hiddenSection.appendChild(
          h(
            "div",
            { class: "hidden-item" },
            appIconNode(app),
            h(
              "div",
              { class: "set-main" },
              h("div", { class: "set-title" }, app.name),
            ),
            h(
              "button",
              {
                class: "mini-btn",
                type: "button",
                "data-testid": `settings-unhide-${app.id}`,
                onclick: () => {
                  dev.unhideApp(app.id);
                  renderHidden();
                  dev.toast(`${app.name} dikembalikan ke Home`);
                },
              },
              "Show",
            ),
          ),
        );
      }
    };
    renderHidden();
    body.appendChild(h("div", { class: "set-section-title" }, "Hidden Apps"));
    body.appendChild(hiddenSection);

    // About
    body.appendChild(h("div", { class: "set-section-title" }, "About"));
    const about = h("div", { class: "set-group" });
    const row = (label, value) =>
      h(
        "div",
        { class: "set-row" },
        h(
          "div",
          { class: "set-main" },
          h("div", { class: "set-title" }, label),
        ),
        h("div", { class: "set-value" }, value),
      );
    about.appendChild(row("Model", info.model || ctx.profile.model));
    about.appendChild(row("System", info.os || ctx.profile.osLabel));
    about.appendChild(
      row("Viewport", `${ctx.profile.width} × ${ctx.profile.height} dp`),
    );
    about.appendChild(
      row("Bridge", info.native ? "Native Android" : "Web Mock"),
    );
    about.appendChild(row("Apps", String(dev.getApps().length)));
    body.appendChild(about);

    if (ctx.bridge.native) {
      body.appendChild(
        h(
          "button",
          {
            class: "big-action",
            type: "button",
            "data-testid": "settings-native-android",
            onclick: () => {
              ctx.bridge.openPanel("settings");
              dev.toast("Membuka Pengaturan Android");
            },
          },
          "Open Android Settings",
        ),
      );
    }

    body.appendChild(
      h(
        "div",
        { class: "set-footer" },
        "iOS Lab A92 · v1.0 · dibuat sendiri, tanpa aset Apple",
      ),
    );
    root.appendChild(body);
    return root;
  },
};
