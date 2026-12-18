// Runtime perangkat iOS-style: home, lock, app host, control center, notification center,
// spotlight, app library, app switcher, sheet, toast, musik, settings. Dipakai lab & APK.

import { getProfile } from "./profiles.js";
import { createMockBridge, createNativeBridge } from "./bridge.js";
import { createStore, createMemoryStorage } from "./logic/store.js";
import { normalizeSettings, dimOpacity } from "./logic/device-state.js";
import { getWallpaper } from "./wallpapers.js";
import { STATUS_GLYPHS } from "./icons.js";
import { appIconNode, h, injectStyle } from "./ui.js";
import {
  paginate,
  dockApps,
  gridApps,
  filterApps,
  suggestApps,
  groupLibrary,
  CATEGORY_ORDER,
} from "./logic/grid.js";
import { BUILTIN_APPS } from "./apps/index.js";
import {
  TRACKS,
  createMusicState,
  tickMusic,
  nextTrack,
  prevTrack,
} from "./logic/music.js";
import { formatHM, formatDateLong } from "./logic/clock.js";

const svgWrap = (inner, vb = "0 0 24 24") =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;

const GLYPH = {
  airplane: svgWrap(
    '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor"/>',
  ),
  cellular: svgWrap(
    '<rect x="2" y="15" width="3.4" height="6" rx="1.1" fill="currentColor"/><rect x="7.5" y="12" width="3.4" height="9" rx="1.1" fill="currentColor"/><rect x="13" y="8.5" width="3.4" height="12.5" rx="1.1" fill="currentColor"/><rect x="18.5" y="4.5" width="3.4" height="16.5" rx="1.1" fill="currentColor"/>',
  ),
  wifi: svgWrap(
    '<circle cx="12" cy="18.2" r="2" fill="currentColor"/><path d="M7.7 14.6a6.2 6.2 0 0 1 8.6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4.6 11.2a10.6 10.6 0 0 1 14.8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M1.6 7.8a15 15 0 0 1 20.8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  ),
  bluetooth: svgWrap(
    '<path d="M11 3v7.2L7.4 6.6 6 8l5 5-5 5 1.4 1.4L11 15.8V21l5.8-5-4-4 4-4L11 3zm2 4.6L14.8 9 13 10.8V7.6zm0 8.6V20l1.8-1.8L13 16.2z" fill="currentColor"/>',
  ),
  rotation: svgWrap(
    '<path d="M12.5 5.2V2.4L8.3 6.6l4.2 4.2V7.7a5 5 0 1 1-4.9 4.1H5.2a7.4 7.4 0 1 0 7.3-6.6z" fill="currentColor"/><rect x="10.1" y="10.5" width="8.6" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11.8 10.5V9.2a2.6 2.6 0 0 1 5.2 0v1.3" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  ),
  focus: svgWrap(
    '<path d="M20.4 14.6A8.8 8.8 0 0 1 9.4 3.6a8.8 8.8 0 1 0 11 11z" fill="currentColor"/>',
  ),
  torch: svgWrap(
    '<path d="M8 2h8v3.6l-2 2.2V22h-4V7.8L8 5.6V2z" fill="currentColor"/><rect x="9.6" y="2" width="4.8" height="1.6" fill="#111" opacity=".3"/>',
  ),
  lowpower: svgWrap(
    '<rect x="1.5" y="7" width="18" height="10" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3.6" y="9.1" width="8.8" height="5.8" rx="1.3" fill="currentColor"/><path d="M21.6 10.2v3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  ),
  sun: svgWrap(
    '<circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M19.2 4.8l-1.8 1.8M6.6 17.4l-1.8 1.8"/></g>',
  ),
  volume: svgWrap(
    '<path d="M4 9.5v5h3.4l4.2 3.6V5.9L7.4 9.5H4z" fill="currentColor"/><path d="M14.6 8.6a4.8 4.8 0 0 1 0 6.8M17.2 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  ),
  play: svgWrap(
    '<path d="M7.5 4.6v14.8L19.4 12 7.5 4.6z" fill="currentColor"/>',
  ),
  pause: svgWrap(
    '<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/>',
  ),
  next: svgWrap(
    '<path d="M5 5.2v13.6L15 12 5 5.2z" fill="currentColor"/><rect x="16.4" y="5.2" width="2.6" height="13.6" rx="1.1" fill="currentColor"/>',
  ),
  timer: svgWrap(
    '<circle cx="12" cy="13.2" r="7.8" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 8.6v4.6l3 1.8M9.4 2.4h5.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  ),
  calc: svgWrap(
    '<rect x="5" y="2.5" width="14" height="19" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="8" y="5.6" width="8" height="3.2" rx="1" fill="currentColor"/><circle cx="9" cy="13" r="1.3" fill="currentColor"/><circle cx="12" cy="13" r="1.3" fill="currentColor"/><circle cx="15" cy="13" r="1.3" fill="currentColor"/><circle cx="9" cy="17" r="1.3" fill="currentColor"/><circle cx="12" cy="17" r="1.3" fill="currentColor"/><circle cx="15" cy="17" r="1.3" fill="currentColor"/>',
  ),
  camera: svgWrap(
    '<path d="M8.6 5.4l1.3-2h4.2l1.3 2H19A2.4 2.4 0 0 1 21.4 7.8v9.8A2.4 2.4 0 0 1 19 20H5a2.4 2.4 0 0 1-2.4-2.4V7.8A2.4 2.4 0 0 1 5 5.4h3.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12.8" r="3.8" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  ),
  lock: svgWrap(
    '<rect x="5" y="10.4" width="14" height="10.4" rx="2.6" fill="currentColor"/><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4" fill="none" stroke="currentColor" stroke-width="2"/>',
  ),
  x: svgWrap(
    '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  ),
  search: svgWrap(
    '<circle cx="10.8" cy="10.8" r="6.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.6 15.6L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  ),
  chevron: svgWrap(
    '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  arrowUp: svgWrap(
    '<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  cellBars:
    '<svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="6" width="3" height="6" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>',
  scan: '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 5V3a1 1 0 0 1 1-1h2M13 2h2a1 1 0 0 1 1 1v2M16 9v2a1 1 0 0 1-1 1h-2M5 12H3a1 1 0 0 1-1-1V9M1.5 7h15"/></svg>',
};

function tryLocalStorage() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const k = "__ioslab_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    return null;
  }
}

const $ = (sel, root) => (root || document).querySelector(sel);

export function createRuntime(options = {}) {
  injectStyle("core", ""); // core.css dimuat lewat <link>; no-op untuk memastikan helper bekerja
  const profile = getProfile(options.profileId || "a92");
  const mountEl = options.mountEl;
  if (!mountEl) throw new Error("createRuntime: mountEl wajib diisi");
  const win = typeof window !== "undefined" ? window : null;
  const bridge =
    options.bridge ||
    (win && win.A92Native && profile.id === "a92"
      ? createNativeBridge()
      : createMockBridge(profile.id));
  const fallbackMemory = createMemoryStorage();
  const rawStorage = options.storage || tryLocalStorage() || fallbackMemory;
  const namespace = options.namespace || profile.id;
  const store = createStore(rawStorage, `ioslab:v1:${namespace}:`);

  // ------------------------------------------------------------------ katalog app
  const builtin = BUILTIN_APPS.map((m) => ({
    id: m.id,
    name: m.name,
    category: m.category || "Other",
    iconId: m.icon || m.iconId || m.id,
    source: "builtin",
    module: m,
  }));
  let nativeApps = [];
  try {
    nativeApps = (bridge.getApps() || []).map((a, i) => ({
      id: a.id || `native:${a.pkg || a.pkgId || i}`,
      name: a.name || a.label || a.pkg || "App",
      category: a.category || "Other",
      iconId: a.iconId || null,
      iconUrl: a.iconUrl || "",
      source: "native",
      pkg: a.pkg || a.pkgId || null,
      cls: a.cls || null,
    }));
  } catch {
    nativeApps = [];
  }
  let catalog = [...builtin, ...nativeApps];
  const publicCatalog = () =>
    catalog.map((a) => ({
      id: a.id,
      name: a.name,
      category: a.category,
      iconId: a.iconId,
      iconUrl: a.iconUrl || "",
      source: a.source,
      pkg: a.pkg,
    }));
  const appById = (id) => catalog.find((a) => a.id === id) || null;

  let deviceInfo = {};
  try {
    deviceInfo = bridge.getDeviceInfo() || {};
  } catch {
    deviceInfo = {};
  }
  const fallbackInfo = {
    model: profile.model,
    os: profile.osLabel,
    native: !!bridge.native,
    battery: 80,
    charging: false,
    width: profile.width,
    height: profile.height,
    density: 3,
  };
  deviceInfo = { ...fallbackInfo, ...deviceInfo };

  // ------------------------------------------------------------------ settings
  const persistedSettings = store.get("device:settings", null);
  let settings = normalizeSettings(persistedSettings);
  if (!persistedSettings) store.set("device:settings", settings);

  const getSetting = (key) => {
    const v = settings[key];
    return Array.isArray(v) ? [...v] : v;
  };
  const settingsListeners = new Set();
  const onSettingsChange = (fn) => {
    settingsListeners.add(fn);
    return () => settingsListeners.delete(fn);
  };

  // ------------------------------------------------------------------ music
  let musicState = createMusicState(0);
  const musicListeners = new Set();
  let musicTimer = null;
  let lastMusicTick = 0;

  const musicApi = {
    getState() {
      return { ...musicState };
    },
    play() {
      if (musicState.playing) return { ...musicState };
      musicState = { ...musicState, playing: true };
      lastMusicTick = Date.now();
      if (!musicTimer) {
        musicTimer = setInterval(musicTick, 250);
      }
      emitMusic();
      return { ...musicState };
    },
    pause() {
      if (!musicState.playing) return { ...musicState };
      musicState = { ...musicState, playing: false };
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
      emitMusic();
      return { ...musicState };
    },
    toggle() {
      return musicState.playing ? musicApi.pause() : musicApi.play();
    },
    next() {
      musicState = nextTrack(musicState);
      emitMusic();
      return { ...musicState };
    },
    prev() {
      musicState = prevTrack(musicState);
      emitMusic();
      return { ...musicState };
    },
    seek(ratio) {
      const dur = TRACKS[musicState.index].duration;
      const r = Math.min(1, Math.max(0, Number(ratio) || 0));
      musicState = { ...musicState, progress: r * dur };
      emitMusic();
      return { ...musicState };
    },
    select(index) {
      const i = Math.max(
        0,
        Math.min(TRACKS.length - 1, Math.floor(Number(index) || 0)),
      );
      musicState = { ...musicState, index: i, progress: 0 };
      emitMusic();
      return { ...musicState };
    },
    onChange(fn) {
      if (typeof fn !== "function") return () => {};
      musicListeners.add(fn);
      return () => musicListeners.delete(fn);
    },
  };

  function musicTick() {
    if (!musicState.playing) return;
    const now = Date.now();
    const delta = Math.max(0, (now - lastMusicTick) / 1000);
    lastMusicTick = now;
    if (delta > 0) {
      musicState = tickMusic(musicState, delta);
      emitMusic();
    }
  }

  function emitMusic() {
    const snapshot = { ...musicState };
    for (const fn of [...musicListeners]) {
      try {
        fn(snapshot);
      } catch (err) {
        console.error("music listener error", err);
      }
    }
    updateCCMusic();
  }

  // ------------------------------------------------------------------ notifications
  let notifCounter = 0;
  const seedNotifications = () => {
    const now = Date.now();
    return [
      {
        id: "n_seed_messages",
        appId: "messages",
        title: "Messages",
        body: "Budi: Bro, jadi rapat jam 10 nanti?",
        at: now - 5 * 60000,
        read: false,
      },
      {
        id: "n_seed_tips",
        appId: "tips",
        title: "Tips",
        body: "Selamat datang di iOS Lab A92 — geser kiri untuk App Library.",
        at: now - 30 * 60000,
        read: false,
      },
    ];
  };
  let notifications = store.get("device:notifications", null);
  if (!Array.isArray(notifications)) {
    notifications = seedNotifications();
    store.set("device:notifications", notifications);
  }

  // ------------------------------------------------------------------ state
  const state = {
    screen: settings.lockOnStart ? "lock" : "home",
    locked: !!settings.lockOnStart,
    activeApp: null,
    options: {},
    page: 0,
    jiggle: false,
    overlay: null,
    overlayPayload: null,
    torchOn: false,
  };
  let recents = [];
  const runtimeTimers = new Set();
  let disposed = false;

  function later(fn, ms) {
    const id = setTimeout(() => {
      runtimeTimers.delete(id);
      if (!disposed) fn();
    }, ms);
    runtimeTimers.add(id);
    return id;
  }
  function cancelLater(id) {
    clearTimeout(id);
    runtimeTimers.delete(id);
  }

  // ------------------------------------------------------------------ DOM inti
  const deviceEl = h("div", {
    class: `device device-${profile.id}${profile.notch ? " has-notch" : ""}${options.fullscreen ? " fullscreen" : ""}`,
    "data-profile": profile.id,
    "data-testid": `device-${profile.id}`,
  });
  deviceEl.style.setProperty("--status-h", `${profile.statusHeight}px`);
  deviceEl.style.setProperty("--icon-size", `${profile.iconSize}px`);
  deviceEl.style.setProperty("--safe-left", `${profile.safeLeft || 0}px`);
  if (!options.fullscreen) {
    deviceEl.style.setProperty("--w", `${profile.width}px`);
    deviceEl.style.setProperty("--h", `${profile.height}px`);
  }

  const screenEl = h("div", { class: "device-screen" });
  const wallpaperEl = h("div", {
    class: "wallpaper-layer",
    "data-testid": "wallpaper",
  });
  const homeLayer = h("div", { class: "home-layer" });
  const homePagesEl = h("div", { class: "home-pages" });
  const homeTrack = h("div", { class: "home-track" });
  homePagesEl.appendChild(homeTrack);
  const homeBottom = h("div", { class: "home-bottom" });
  const dotsEl = h("div", { class: "page-dots", "data-testid": "page-dots" });
  const searchPill = h(
    "button",
    {
      class: "search-pill",
      type: "button",
      "data-testid": "spotlight-open",
      "aria-label": "Search",
      onclick: () => openOverlay("spotlight"),
    },
    h("span", { class: "search-pill-icon", html: GLYPH.search }),
    h("span", {}, "Search"),
  );
  const dockEl = h("div", { class: "dock", "data-testid": "dock" });
  const jiggleDone = h(
    "button",
    {
      class: "jiggle-done",
      type: "button",
      "data-testid": "jiggle-done",
      onclick: () => setJiggle(false),
    },
    "Done",
  );
  homeBottom.append(dotsEl, searchPill, dockEl);
  homeLayer.append(homePagesEl, homeBottom, jiggleDone);

  const appLayer = h("div", { class: "app-layer" });

  const lockTimeEl = h(
    "div",
    { class: "lock-time", "data-testid": "lock-time" },
    formatHM(),
  );
  const lockDateEl = h(
    "div",
    { class: "lock-date", "data-testid": "lock-date" },
    formatDateLong(),
  );
  const lockNotifEl = h("div", {
    class: "lock-notifs",
    "data-testid": "lock-notifs",
  });
  const lockHintEl = h("div", { class: "lock-hint" }, "Swipe up to open");
  const lockScreen = h(
    "div",
    { class: "lock-screen", "data-testid": "lock-screen" },
    h(
      "div",
      { class: "lock-top" },
      h("div", { class: "lock-lockicon", html: GLYPH.lock }),
      lockDateEl,
      lockTimeEl,
    ),
    lockNotifEl,
    lockHintEl,
  );

  const overlayHost = h("div", { class: "overlay-host" });
  const nativePreviewHost = h("div", { class: "native-preview-host" });
  const sheetLayer = h("div", { class: "sheet-layer" });
  const bannerLayer = h("div", { class: "banner-layer" });
  const toastHost = h("div", {
    class: "toast-host",
    "data-testid": "toast-host",
  });
  const dimLayer = h("div", { class: "dim-layer" });

  const statusTimeEl = h(
    "span",
    { class: "status-time", "data-testid": "status-time" },
    formatHM(),
  );
  const statusMoonEl = h("span", { class: "status-moon", title: "Focus" }, "☾");
  statusMoonEl.style.display = "none";
  const statusSignalEl = h("span", {
    class: "status-signal",
    html: GLYPH.cellBars,
  });
  const statusWifiEl = h("span", {
    class: "status-wifi",
    html: STATUS_GLYPHS.wifi(),
  });
  const statusBatteryEl = h("span", { class: "status-battery" });
  const statusLeft = h(
    "div",
    { class: "status-left" },
    statusTimeEl,
    statusMoonEl,
  );
  const statusRight = h(
    "div",
    { class: "status-right" },
    statusSignalEl,
    statusWifiEl,
    statusBatteryEl,
  );
  const statusBar = h(
    "div",
    {
      class: "status-bar",
      "data-testid": "status-bar",
      title: "Klik kiri: Notification Center · kanan: Control Center",
    },
    statusLeft,
    statusRight,
  );

  const homeIndicatorBar = h("div", { class: "home-indicator-bar" });
  const homeIndicator = h(
    "div",
    { class: "home-indicator", "data-testid": "home-indicator" },
    homeIndicatorBar,
  );

  screenEl.append(
    wallpaperEl,
    homeLayer,
    appLayer,
    nativePreviewHost,
    lockScreen,
    overlayHost,
    sheetLayer,
    bannerLayer,
    toastHost,
    dimLayer,
    statusBar,
    homeIndicator,
  );
  if (profile.notch) {
    screenEl.append(
      h(
        "div",
        { class: "device-notch" },
        h("span", { class: "notch-speaker" }),
        h("span", { class: "notch-cam" }),
      ),
    );
  }
  deviceEl.appendChild(screenEl);
  mountEl.appendChild(deviceEl);

  // ------------------------------------------------------------------ storage helper
  const storeHandles = new Map();
  function namespacedStore(prefix) {
    if (!storeHandles.has(prefix)) {
      storeHandles.set(prefix, {
        get(key, fallback = null) {
          return store.get(prefix + key, fallback);
        },
        set(key, value) {
          return store.set(prefix + key, value);
        },
        remove(key) {
          store.remove(prefix + key);
        },
      });
    }
    return storeHandles.get(prefix);
  }
  const openStore = (name) => namespacedStore(`shared:${name}:`);

  // ------------------------------------------------------------------ apply settings
  function applySettings() {
    const wp = getWallpaper(settings.wallpaper);
    wallpaperEl.style.background = wp.css;
    wallpaperEl.dataset.wallpaper = wp.id;
    deviceEl.style.setProperty(
      "--dim",
      String(dimOpacity(settings.brightness)),
    );
    dimLayer.style.opacity = String(dimOpacity(settings.brightness));
    deviceEl.classList.toggle("low-power", !!settings.lowPower);
    deviceEl.classList.toggle("wall-light", !!wp.darkText);
    // status ikon
    statusWifiEl.style.display =
      settings.wifi && !settings.airplane ? "" : "none";
    if (settings.airplane) {
      statusSignalEl.innerHTML = GLYPH.airplane;
      statusSignalEl.classList.add("status-airplane");
    } else {
      statusSignalEl.innerHTML =
        settings.cellular === false ? "" : GLYPH.cellBars;
      statusSignalEl.classList.remove("status-airplane");
    }
    statusMoonEl.style.display = settings.focus ? "" : "none";
    updateBatteryUI();
    updateChrome();
    renderLockNotifs();
    updateCCSettings();
    for (const fn of [...settingsListeners]) {
      try {
        fn({ ...settings, hidden: [...settings.hidden] });
      } catch (err) {
        console.error("settings listener", err);
      }
    }
  }

  function updateBatteryUI() {
    const level = Math.max(0, Math.min(100, Number(deviceInfo.battery) || 0));
    statusBatteryEl.innerHTML = STATUS_GLYPHS.battery(
      level,
      !!deviceInfo.charging,
    );
    statusBatteryEl.classList.toggle("charging", !!deviceInfo.charging);
  }

  function setSetting(key, value) {
    if (!(key in settings) && key !== "hidden") return undefined;
    const next = { ...settings, hidden: [...settings.hidden], [key]: value };
    const normalized = normalizeSettings(next);
    const changed = JSON.stringify(normalized) !== JSON.stringify(settings);
    settings = normalized;
    store.set("device:settings", settings);
    if (key === "brightness" && bridge.native)
      bridge.setBrightness(settings.brightness);
    if (key === "volume" && bridge.native) bridge.setVolume(settings.volume);
    if (key === "rotationLock" && bridge.native)
      bridge.setRotationLock(!!settings.rotationLock);
    if (key === "hidden" && changed) renderHome();
    applySettings();
    return getSetting(key);
  }

  function updateSettings(patch) {
    const next = normalizeSettings({
      ...settings,
      hidden: [...settings.hidden],
      ...patch,
    });
    settings = next;
    store.set("device:settings", settings);
    if ("brightness" in patch && bridge.native)
      bridge.setBrightness(settings.brightness);
    if ("volume" in patch && bridge.native) bridge.setVolume(settings.volume);
    if ("rotationLock" in patch && bridge.native)
      bridge.setRotationLock(!!settings.rotationLock);
    if ("hidden" in patch) renderHome();
    applySettings();
  }

  // ------------------------------------------------------------------ toast / banner / sheet
  function toast(msg) {
    const text = String(msg ?? "");
    if (!text) return;
    while (toastHost.children.length >= 3)
      toastHost.removeChild(toastHost.firstChild);
    const el = h(
      "div",
      { class: "toast", "data-testid": "toast", role: "status" },
      text,
    );
    toastHost.appendChild(el);
    later(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2100);
  }

  let bannerTimer = null;
  function showBanner(notif) {
    while (bannerLayer.firstChild)
      bannerLayer.removeChild(bannerLayer.firstChild);
    if (bannerTimer) {
      cancelLater(bannerTimer);
      bannerTimer = null;
    }
    const app = appById(notif.appId) || builtin[0];
    const el = h(
      "button",
      {
        class: "banner",
        type: "button",
        "data-testid": "banner",
        onclick: () => {
          if (el.parentNode) el.parentNode.removeChild(el);
          if (bannerTimer) cancelLater(bannerTimer);
          openNotifTarget(notif);
        },
      },
      app ? appIconNode(app, "banner-icon") : null,
      h(
        "span",
        { class: "banner-main" },
        h(
          "span",
          { class: "banner-title" },
          notif.title || notif.appId || "Notification",
        ),
        h("span", { class: "banner-body" }, notif.body || ""),
      ),
      h("span", { class: "banner-time" }, "now"),
    );
    bannerLayer.appendChild(el);
    bannerTimer = later(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
      bannerTimer = null;
    }, 2800);
  }

  let notifSeq = 0;
  function notify({ appId, title, body } = {}) {
    const item = {
      id: `n_${Date.now()}_${++notifSeq}`,
      appId: appId || "tips",
      title: title || "Notification",
      body: body || "",
      at: Date.now(),
      read: false,
    };
    notifications.unshift(item);
    notifications = notifications.slice(0, 30);
    store.set("device:notifications", notifications);
    renderLockNotifs();
    if (state.overlay === "nc") {
      openOverlay("nc", state.overlayPayload);
    }
    showBanner(item);
    return item.id;
  }

  function openNotifTarget(notif) {
    if (!notif) return;
    const n = notifications.find((x) => x.id === notif.id);
    if (n) {
      n.read = true;
      store.set("device:notifications", notifications);
    }
    if (notif.appId && appById(notif.appId)) {
      openApp(notif.appId);
    } else {
      closeOverlay();
      renderLockNotifs();
    }
  }

  function clearNotifications() {
    notifications = [];
    store.set("device:notifications", notifications);
    renderLockNotifs();
    if (state.overlay === "nc") openOverlay("nc");
  }

  // Sheet
  let activeSheet = null;
  function showSheet({ title, message, actions = [] } = {}) {
    if (activeSheet) activeSheet.close(null, false);
    return new Promise((resolve) => {
      const backdrop = h("div", {
        class: "sheet-backdrop",
        "data-testid": "sheet",
      });
      const panel = h("div", {
        class: "sheet-panel",
        role: "dialog",
        "aria-modal": "true",
      });
      const finish = (action, invoke) => {
        if (activeSheet !== handle) return;
        activeSheet = null;
        sheetLayer.replaceChildren();
        if (invoke && action && typeof action.onClick === "function") {
          try {
            action.onClick();
          } catch (err) {
            console.error("sheet action error", err);
          }
        }
        resolve(action || null);
      };
      const handle = { close: finish };
      activeSheet = handle;

      const head = h("div", { class: "sheet-head" });
      if (title) head.appendChild(h("div", { class: "sheet-title" }, title));
      if (message)
        head.appendChild(h("div", { class: "sheet-message" }, message));
      if (title || message) panel.appendChild(head);

      const list = h("div", { class: "sheet-actions" });
      actions.forEach((action, i) => {
        const style = action.style || "default";
        list.appendChild(
          h(
            "button",
            {
              type: "button",
              class: `sheet-btn sheet-btn-${style}`,
              "data-testid": `sheet-action-${i}`,
              onclick: () => finish(action, true),
            },
            action.label || "OK",
          ),
        );
      });
      panel.appendChild(list);
      backdrop.appendChild(panel);
      backdrop.addEventListener("pointerdown", (e) => {
        if (e.target === backdrop) finish(null, false);
      });
      sheetLayer.replaceChildren(backdrop);
    });
  }
  function closeSheet() {
    if (activeSheet) activeSheet.close(null, false);
  }

  // ------------------------------------------------------------------ status bar & chrome
  let statusStyleOverride = null;
  let currentAppearance = "light";
  let currentModule = null;
  let currentCtx = null;
  let currentDispose = null;
  let appDisposers = [];
  let suppressClick = false;

  function updateChrome() {
    const wp = getWallpaper(settings.wallpaper);
    let style;
    let indicatorDark;
    if (state.overlay) {
      style = "light";
      indicatorDark = false;
    } else if (state.locked || state.screen === "lock") {
      style = wp.darkText ? "dark" : "light";
      indicatorDark = !!wp.darkText;
    } else if (state.screen === "app") {
      const mod = state.activeApp ? appById(state.activeApp) : null;
      const module = mod && mod.module;
      const appearance = currentAppearance || "light";
      if (statusStyleOverride) style = statusStyleOverride;
      else if (
        module &&
        (module.statusStyle === "light" || module.statusStyle === "dark")
      )
        style = module.statusStyle;
      else style = appearance === "dark" ? "light" : "dark";
      indicatorDark = appearance === "light";
    } else {
      style = wp.darkText ? "dark" : "light";
      indicatorDark = !!wp.darkText;
    }
    deviceEl.classList.toggle("status-light", style === "light");
    deviceEl.classList.toggle("status-dark", style === "dark");
    deviceEl.classList.toggle("indicator-dark", indicatorDark);
    deviceEl.classList.toggle("is-locked", !!state.locked);
    deviceEl.classList.toggle("has-app", state.screen === "app");
    deviceEl.classList.toggle("has-overlay", !!state.overlay);
    deviceEl.classList.toggle("is-jiggle", !!state.jiggle);
    deviceEl.dataset.screen = state.screen;
    deviceEl.dataset.overlay = state.overlay || "";
  }

  function updateClock() {
    const now = new Date();
    const hm = formatHM(now);
    if (statusTimeEl.textContent !== hm) statusTimeEl.textContent = hm;
    if (lockTimeEl.textContent !== hm) lockTimeEl.textContent = hm;
    const long = formatDateLong(now);
    if (lockDateEl.textContent !== long) lockDateEl.textContent = long;
    const ncTime = $('[data-testid="nc-time"]', overlayHost);
    if (ncTime && ncTime.textContent !== hm) ncTime.textContent = hm;
    const ncDate = $('[data-testid="nc-date"]', overlayHost);
    if (ncDate) {
      const short = formatDateLong(now);
      if (ncDate.textContent !== short) ncDate.textContent = short;
    }
  }

  const clockTimer = setInterval(updateClock, 1000);
  let batteryTick = 0;
  function refreshDeviceInfo() {
    if (!bridge.native) return deviceInfo;
    try {
      const info = bridge.getDeviceInfo();
      if (info) {
        deviceInfo = { ...deviceInfo, ...info };
        updateBatteryUI();
      }
    } catch {
      /* abaikan */
    }
    return deviceInfo;
  }
  const batteryTimer = setInterval(() => {
    batteryTick += 1;
    if (batteryTick < 6) return;
    batteryTick = 0;
    refreshDeviceInfo();
  }, 5000);

  // ------------------------------------------------------------------ app lifecycle
  const profileView = {
    ...profile,
    model: deviceInfo.model || profile.model,
    os: deviceInfo.os || profile.osLabel,
    isNative: !!bridge.native,
  };

  const deviceApi = {
    getSetting,
    setSetting,
    updateSettings,
    getApps: publicCatalog,
    openApp: (id, opts) => openApp(id, opts),
    closeApp: () => goHome(),
    goHome: () => goHome(),
    toast,
    notify,
    showSheet,
    openStore,
    music: musicApi,
    hideApp: (id) => hideApp(id),
    unhideApp: (id) => unhideApp(id),
    isNative: !!bridge.native,
    profile: profileView,
    onSettingsChange,
    lock: () => lock(),
  };

  function pushRecent(id) {
    recents = [id, ...recents.filter((x) => x !== id)].slice(0, 8);
  }

  function disposeCurrentApp() {
    if (currentDispose) {
      try {
        currentDispose();
      } catch (err) {
        console.error("dispose app error", err);
      }
    }
    currentDispose = null;
    currentModule = null;
    currentCtx = null;
    appDisposers = [];
    statusStyleOverride = null;
    appLayer.replaceChildren();
    appLayer.classList.remove("show");
  }

  function buildCtx(entry, layer, options) {
    const disposers = [];
    let closed = false;
    const dispose = () => {
      if (closed) return;
      closed = true;
      for (const fn of disposers.splice(0)) {
        try {
          if (typeof fn === "function") fn();
        } catch (err) {
          console.error(`dispose error (${entry.id})`, err);
        }
      }
    };
    currentDispose = dispose;
    appDisposers = disposers;
    const ctx = {
      root: layer,
      storage: namespacedStore(`app:${entry.id}:`),
      options: { ...(options || {}) },
      profile: profileView,
      bridge,
      device: deviceApi,
      onDispose(fn) {
        if (typeof fn === "function") disposers.push(fn);
      },
      setStatusStyle(style) {
        if (style !== "light" && style !== "dark") return;
        statusStyleOverride = style;
        updateChrome();
      },
    };
    currentCtx = ctx;
    return ctx;
  }

  function showNativePreview(entry) {
    const node = h(
      "div",
      { class: "native-preview", "data-testid": "native-preview" },
      h("div", { class: "native-preview-bg" }),
      h(
        "div",
        { class: "native-preview-body" },
        appIconNode(entry, "native-preview-icon"),
        h("h2", { class: "native-preview-name" }, entry.name),
        h("div", { class: "native-preview-tag" }, "Android native app"),
        h(
          "p",
          { class: "native-preview-note" },
          "Aplikasi Android asli. Di APK, aplikasi ini dibuka langsung lewat Android.",
          h("br"),
          "Di lab web ini hanya simulasi.",
        ),
        h(
          "button",
          {
            class: "btn-primary native-preview-close",
            type: "button",
            "data-testid": "native-preview-close",
            onclick: () => goHome(),
          },
          "Close",
        ),
      ),
    );
    appLayer.replaceChildren(node);
    appLayer.classList.add("show");
  }

  function openApp(id, options = {}) {
    if (disposed) return false;
    const entry = appById(id);
    if (!entry) {
      toast(`App tidak ditemukan: ${id}`);
      return false;
    }
    // Buka kunci tanpa animasi bila perlu.
    if (state.locked) {
      state.locked = false;
      state.screen = "home";
    }
    closeOverlay();
    closeSheet();
    if (state.jiggle) {
      state.jiggle = false;
      renderHome();
    }
    if (entry.source === "native") {
      if (bridge.native) {
        let res;
        try {
          res = bridge.launchApp(entry);
        } catch (err) {
          res = { ok: false, error: String(err) };
        }
        if (res && res.ok) return true;
        toast(`Gagal membuka ${entry.name}`);
        return false;
      }
      // Mode web: tampilkan layar simulasi app native.
      disposeCurrentApp();
      state.screen = "app";
      state.activeApp = entry.id;
      state.options = { ...(options || {}) };
      statusStyleOverride = null;
      currentAppearance = "dark";
      currentModule = null;
      pushRecent(entry.id);
      showNativePreview(entry);
      renderLockscreen();
      updateChrome();
      return true;
    }

    // App bawaan (builtin)
    disposeCurrentApp();
    const module = entry.module;
    const layer = h("div", {
      class: "app-screen",
      "data-app": module.id,
      "data-testid": `app-screen-${module.id}`,
      "data-appearance": module.appearance === "dark" ? "dark" : "light",
    });
    appLayer.replaceChildren(layer);
    appLayer.classList.add("show");
    state.screen = "app";
    state.activeApp = module.id;
    state.options = { ...(options || {}) };
    currentModule = module;
    currentAppearance = module.appearance === "dark" ? "dark" : "light";
    statusStyleOverride = null;
    pushRecent(module.id);
    const ctx = buildCtx(entry, layer, options);
    renderLockscreen();
    try {
      const node = module.mount(ctx);
      if (node && node.nodeType === 1 && node.parentNode !== layer) {
        layer.appendChild(node);
      }
    } catch (err) {
      console.error(`mount error (${module.id})`, err);
      layer.appendChild(
        h(
          "div",
          { class: "app-crash", "data-testid": "app-crash" },
          h("h2", {}, module.name || module.id),
          h(
            "p",
            {},
            `App gagal dimuat: ${err && err.message ? err.message : err}`,
          ),
        ),
      );
    }
    updateChrome();
    return true;
  }

  function goHome() {
    if (disposed) return;
    closeOverlay();
    closeSheet();
    const wasJiggle = state.jiggle;
    state.jiggle = false;
    disposeCurrentApp();
    state.locked = false;
    state.screen = "home";
    state.activeApp = null;
    state.options = {};
    currentAppearance = "light";
    if (wasJiggle || homeDirty) renderHome();
    renderLockscreen();
    updateChrome();
  }

  function lock() {
    if (disposed) return;
    closeOverlay();
    closeSheet();
    state.jiggle = false;
    disposeCurrentApp();
    state.screen = "lock";
    state.locked = true;
    state.activeApp = null;
    state.options = {};
    currentAppearance = "light";
    renderHome();
    renderLockscreen();
    updateChrome();
  }

  function unlock() {
    if (!state.locked && state.screen !== "lock") return;
    state.locked = false;
    state.screen = "home";
    renderLockscreen();
    updateChrome();
  }

  function renderLockscreen() {
    lockScreen.classList.toggle("show", !!state.locked);
    deviceEl.classList.toggle("is-locked", !!state.locked);
    renderLockNotifs();
  }

  function renderLockNotifs() {
    if (!lockNotifEl) return;
    lockNotifEl.replaceChildren();
    if (!state.locked) return;
    const items = notifications.slice(0, 3);
    for (const n of items) {
      const app = appById(n.appId);
      const btn = h(
        "button",
        {
          class: "lock-notif",
          type: "button",
          "data-testid": `lock-notif-${n.id}`,
          onclick: (e) => {
            e.stopPropagation();
            openNotifTarget(n);
          },
        },
        app ? appIconNode(app, "lock-notif-icon") : null,
        h(
          "span",
          { class: "lock-notif-main" },
          h("span", { class: "lock-notif-title" }, n.title),
          h("span", { class: "lock-notif-body" }, n.body),
        ),
        h("span", { class: "lock-notif-time" }, timeAgo(n.at)),
      );
      lockNotifEl.appendChild(btn);
    }
  }

  function timeAgo(at) {
    const diff = Math.max(0, Date.now() - Number(at || Date.now()));
    const min = Math.floor(diff / 60000);
    if (min < 1) return "now";
    if (min < 60) return `${min}m`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}d`;
  }

  function hideApp(id) {
    const entry = appById(id);
    if (!entry) return;
    const hidden = settings.hidden || [];
    if (hidden.includes(id)) return;
    setSetting("hidden", [...hidden, id]);
    toast(`${entry.name} dihapus dari Home`);
  }

  function unhideApp(id) {
    const entry = appById(id);
    const hidden = settings.hidden || [];
    if (!hidden.includes(id)) return;
    setSetting(
      "hidden",
      hidden.filter((x) => x !== id),
    );
    toast(`${entry ? entry.name : id} dikembalikan ke Home`);
  }

  // ------------------------------------------------------------------ home screen
  let homeDirty = false;
  let homePages = [[]];
  let homePageEls = [];
  let longPress = null;
  let drag = null;
  let hiPress = null;
  let sbPress = null;

  const winListeners = [];
  function onWin(type, fn, opts) {
    if (typeof window === "undefined" || !window.addEventListener) return;
    window.addEventListener(type, fn, opts);
    winListeners.push(() => window.removeEventListener(type, fn, opts));
  }

  function makeAppButton(app, { inDock = false } = {}) {
    const btn = h(
      "button",
      {
        class: `home-app${inDock ? " in-dock" : ""}`,
        type: "button",
        "data-testid": `home-app-${app.id}`,
        "data-app-id": app.id,
        "aria-label": app.name,
        onclick: (e) => {
          if (suppressClick) {
            suppressClick = false;
            e.preventDefault();
            return;
          }
          if (state.jiggle) return;
          openApp(app.id);
        },
      },
      appIconNode(app),
      inDock ? null : h("span", { class: "home-app-label" }, app.name),
    );
    if (state.jiggle) {
      btn.appendChild(
        h(
          "button",
          {
            class: "jiggle-minus",
            type: "button",
            "data-testid": `hide-${app.id}`,
            "aria-label": `Remove ${app.name}`,
            onclick: (e) => {
              e.stopPropagation();
              e.preventDefault();
              hideApp(app.id);
            },
          },
          "−",
        ),
      );
    }
    return btn;
  }

  function renderDots() {
    dotsEl.replaceChildren();
    for (let i = 0; i < homePages.length; i++) {
      dotsEl.appendChild(
        h("button", {
          class: `page-dot${state.page === i ? " on" : ""}`,
          type: "button",
          "data-testid": `page-dot-${i}`,
          "aria-label": `Home page ${i + 1}`,
          onclick: () => setPage(i),
        }),
      );
    }
    dotsEl.appendChild(
      h("button", {
        class: `page-dot library-dot${state.page === homePages.length ? " on" : ""}`,
        type: "button",
        "data-testid": "library-dot",
        "aria-label": "App Library",
        html: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.4 10.4L14 14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
        onclick: () => openAppLibrary(),
      }),
    );
  }

  function renderAppLibraryPage() {
    const page = h("div", {
      class: "home-page library-page",
      "data-testid": "app-library",
    });
    const panel = h("div", { class: "library-panel" });
    panel.appendChild(
      h(
        "button",
        {
          class: "library-search",
          type: "button",
          "data-testid": "app-library-search",
          onclick: () => openOverlay("spotlight"),
        },
        h("span", { class: "library-search-icon", html: GLYPH.search }),
        h("span", {}, "App Library"),
      ),
    );
    const groupsEl = h("div", { class: "library-groups" });
    const groups = groupLibrary(catalog, CATEGORY_ORDER);
    for (const group of groups) {
      const miniGrid = h("div", { class: "library-mini-grid" });
      for (const app of group.apps.slice(0, 9)) {
        miniGrid.appendChild(
          h(
            "button",
            {
              class: "library-mini",
              type: "button",
              title: app.name,
              "aria-label": app.name,
              "data-testid": `library-app-${app.id}`,
              onclick: (e) => {
                e.stopPropagation();
                openApp(app.id);
              },
            },
            appIconNode(app),
          ),
        );
      }
      const card = h(
        "div",
        {
          class: "library-group",
          "data-testid": `library-group-${group.name}`,
        },
        miniGrid,
        h(
          "button",
          {
            class: "library-group-head",
            type: "button",
            onclick: () => openOverlay("library-cat", { name: group.name }),
          },
          h("span", { class: "library-group-name" }, group.name),
          h(
            "span",
            { class: "library-group-count" },
            String(group.apps.length),
          ),
        ),
      );
      groupsEl.appendChild(card);
    }
    panel.appendChild(groupsEl);
    page.appendChild(panel);
    return page;
  }

  function renderHome() {
    homeDirty = false;
    const hidden = settings.hidden || [];
    // Di A92, app Android asli ikut tampil di Home (launcher sungguhan).
    const homeSource = profile.id === "iphone11" ? builtin : catalog;
    const dockList = dockApps(homeSource, profile.dock);
    const grid = gridApps(homeSource, { dockIds: profile.dock, hidden });
    homePages = paginate(grid, 24);

    homeTrack.replaceChildren();
    homePageEls = [];
    homePages.forEach((apps, i) => {
      const pageEl = h("div", {
        class: "home-page",
        "data-page": i,
        "data-testid": `home-page-${i}`,
      });
      for (const app of apps) pageEl.appendChild(makeAppButton(app));
      if (i === homePages.length - 1) pageEl.dataset.last = "true";
      homeTrack.appendChild(pageEl);
      homePageEls.push(pageEl);
    });
    homeTrack.appendChild(renderAppLibraryPage());
    dockEl.replaceChildren(
      ...dockList.map((app) => makeAppButton(app, { inDock: true })),
    );
    if (state.page > homePages.length) state.page = homePages.length;
    renderDots();
    applyPageTransform();
  }

  function applyPageTransform(dragDx = null) {
    const total = homePages.length + 1;
    const p = Math.max(0, Math.min(total - 1, state.page));
    state.page = p;
    if (dragDx === null) {
      homeTrack.style.transition = "";
      homeTrack.style.transform = `translateX(${-p * 100}%)`;
    } else {
      homeTrack.style.transition = "none";
      homeTrack.style.transform = `translateX(calc(${-p * 100}% + ${dragDx}px))`;
    }
    const dots = dotsEl.querySelectorAll(".page-dot");
    dots.forEach((d, i) => d.classList.toggle("on", i === p));
  }

  function setPage(i) {
    const total = homePages.length + 1;
    const next = Math.max(0, Math.min(total - 1, Number(i) || 0));
    state.page = next;
    if (state.overlay === "library-cat" && next !== homePages.length)
      closeOverlay();
    applyPageTransform();
  }

  function openAppLibrary() {
    setPage(homePages.length);
  }

  function setJiggle(on) {
    const next = !!on;
    if (state.jiggle === next) return;
    state.jiggle = next;
    homeDirty = true;
    renderHome();
    updateChrome();
  }

  function toggleOverlay(name) {
    if (state.overlay === name) closeOverlay();
    else openOverlay(name);
  }

  // Gestur ikon: long-press masuk mode jiggle, drag geser halaman.
  homeLayer.addEventListener("pointerdown", (e) => {
    if (state.locked || state.overlay) return;
    if (typeof e.button === "number" && e.button !== 0) return;
    if (e.target.closest && e.target.closest(".jiggle-minus")) return;
    if (e.target.closest && e.target.closest(".search-pill")) return;
    const icon = e.target.closest ? e.target.closest(".home-app") : null;
    if (state.jiggle) return;
    const startX = e.clientX || 0;
    const startY = e.clientY || 0;
    if (icon) {
      clearLongPress();
      longPress = {
        x: startX,
        y: startY,
        timer: later(() => {
          longPress = null;
          suppressClick = true;
          later(() => {
            suppressClick = false;
          }, 420);
          setJiggle(true);
        }, 520),
      };
    }
    // Swipe halaman hanya di area .home-pages (bukan dock)
    const inPages = e.target.closest && e.target.closest(".home-pages");
    if (inPages) {
      drag = {
        startX,
        startY,
        lastX: startX,
        lastT: Date.now(),
        active: false,
      };
    }
  });

  onWin(
    "pointermove",
    (e) => {
      const x = e.clientX || 0;
      const y = e.clientY || 0;
      if (longPress) {
        if (Math.abs(x - longPress.x) > 10 || Math.abs(y - longPress.y) > 10)
          clearLongPress();
      }
      if (drag) {
        const dx = x - drag.startX;
        const dy = y - drag.startY;
        if (!drag.active) {
          if (
            Math.abs(dx) > 9 &&
            Math.abs(dx) > Math.abs(dy) * 1.2 &&
            !state.locked &&
            !state.overlay
          ) {
            drag.active = true;
            clearLongPress();
            if (typeof e.preventDefault === "function") e.preventDefault();
          } else if (Math.abs(dy) > 14) {
            drag = null;
            return;
          }
        }
        if (drag && drag.active) {
          drag.lastX = x;
          drag.lastT = Date.now();
          applyPageTransform(dx);
        }
      }
    },
    { passive: false },
  );

  onWin("pointerup", (e) => {
    const x = e.clientX || 0;
    const y = e.clientY || 0;
    if (longPress) clearLongPress();
    if (drag) {
      const d = drag;
      drag = null;
      if (d.active) {
        const dx = x - d.startX;
        const width = homePagesEl.clientWidth || profile.width;
        const threshold = Math.min(60, width * 0.16);
        let target = state.page;
        if (dx < -threshold) target = state.page + 1;
        else if (dx > threshold) target = state.page - 1;
        suppressClick = true;
        later(() => {
          suppressClick = false;
        }, 160);
        setPage(target);
      }
    }
    // Home indicator
    if (hiPress) {
      const h0 = hiPress;
      hiPress = null;
      if (h0.timer) cancelLater(h0.timer);
      if (h0.longFired) return;
      handleHomeGesture(y - h0.y, Date.now() - h0.t);
    }
    // Status bar tap/swipe
    if (sbPress) {
      const s0 = sbPress;
      sbPress = null;
      const dx = Math.abs(x - s0.x);
      const dy = y - s0.y;
      if ((dx < 12 && Math.abs(dy) < 12) || (dy > 16 && dx < 80)) {
        if (state.locked) return;
        if (activeSheet) {
          if (s0.left) closeSheet();
          return;
        }
        toggleOverlay(s0.left ? "nc" : "cc");
      }
    }
  });

  function clearLongPress() {
    if (longPress) {
      if (longPress.timer) cancelLater(longPress.timer);
      longPress = null;
    }
  }

  function handleHomeGesture(dy, dt) {
    if (activeSheet) {
      closeSheet();
      return;
    }
    if (state.overlay) {
      closeOverlay();
      return;
    }
    if (state.locked || state.screen === "lock") {
      unlock();
      return;
    }
    if (state.screen === "app") {
      if (dy < -26) {
        openAppSwitcher();
        return;
      }
      goHome();
      return;
    }
    if (state.jiggle) {
      setJiggle(false);
      return;
    }
    if (state.page !== 0) {
      setPage(0);
      return;
    }
  }

  homeIndicator.addEventListener("pointerdown", (e) => {
    if (state.locked || state.screen === "lock") return;
    if (typeof e.button === "number" && e.button !== 0) return;
    const start = {
      x: e.clientX || 0,
      y: e.clientY || 0,
      t: Date.now(),
      longTimer: null,
    };
    start.timer = later(() => {
      if (hiPress !== start || state.overlay || activeSheet) return;
      start.longFired = true;
      if (state.screen === "app" || state.screen === "home") openAppSwitcher();
    }, 520);
    hiPress = start;
  });

  statusBar.addEventListener("pointerdown", (e) => {
    if (typeof e.button === "number" && e.button !== 0) return;
    const rect = deviceEl.getBoundingClientRect
      ? deviceEl.getBoundingClientRect()
      : { left: 0, width: profile.width };
    const width = rect.width || profile.width;
    const relX = (e.clientX || 0) - (rect.left || 0);
    sbPress = {
      x: e.clientX || 0,
      y: e.clientY || 0,
      left: relX < width * 0.5,
    };
  });

  lockScreen.addEventListener("pointerdown", (e) => {
    if (!state.locked) return;
    sbPress = null;
    hiPress = {
      y: (e.clientY || 0) + 1,
      x: e.clientX || 0,
      t: Date.now() - 400,
      timer: null,
      lockTap: true,
    };
  });

  deviceEl.addEventListener("contextmenu", (e) => e.preventDefault());

  // ------------------------------------------------------------------ overlays
  let ccRefs = null;

  function overlayBackdrop(cls, testid) {
    return h("div", {
      class: `${cls} overlay-backdrop`,
      "data-testid": testid,
      onclick: (e) => {
        if (e.target === e.currentTarget) closeOverlay();
      },
    });
  }

  function openOverlay(name, payload = {}) {
    if (disposed) return;
    closeSheet();
    state.overlay = name;
    state.overlayPayload = payload;
    ccRefs = null;
    overlayHost.replaceChildren();
    overlayHost.classList.add("show");
    let node = null;
    if (name === "cc") node = buildControlCenter();
    else if (name === "nc") node = buildNotificationCenter();
    else if (name === "switcher") node = buildSwitcher();
    else if (name === "spotlight") node = buildSpotlight();
    else if (name === "library-cat") node = buildLibraryCategory(payload.name);
    if (node) overlayHost.appendChild(node);
    updateChrome();
  }

  function closeOverlay() {
    if (!state.overlay && !overlayHost.firstChild) return;
    state.overlay = null;
    state.overlayPayload = null;
    ccRefs = null;
    overlayHost.replaceChildren();
    overlayHost.classList.remove("show");
    updateChrome();
  }

  function rerenderOverlay() {
    if (state.overlay) openOverlay(state.overlay, state.overlayPayload || {});
  }

  function paintRange(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const pct = ((Number(input.value) - min) / (max - min || 1)) * 100;
    input.style.setProperty("--pct", `${pct}%`);
  }

  function buildControlCenter() {
    const refs = { toggles: {}, sliders: {} };
    const backdrop = overlayBackdrop("cc-backdrop", "control-center");
    const panel = h("div", {
      class: "cc-panel",
      role: "dialog",
      "aria-label": "Control Center",
    });

    const head = h(
      "div",
      { class: "cc-head" },
      h("span", { class: "cc-heading" }, "Control Center"),
      h("button", {
        class: "cc-close round-icon-btn",
        type: "button",
        "data-testid": "cc-close",
        "aria-label": "Close Control Center",
        html: GLYPH.x,
        onclick: closeOverlay,
      }),
    );

    const grid = h("div", { class: "cc-grid" });

    // --- konektivitas 2x2
    const conn = h("div", { class: "cc-mod cc-conn" });
    const circle = (id, label, icon, on, accent, onclick) => {
      const btn = h(
        "button",
        {
          class: `cc-circle cc-toggle${on ? " on" : ""}`,
          type: "button",
          "data-testid": `cc-${id}`,
          title: label,
          "aria-label": label,
          "aria-pressed": on ? "true" : "false",
          style: `--tile-on:${accent}`,
          onclick,
        },
        h("span", { class: "cc-ico", html: icon }),
      );
      refs.toggles[id] = { btn, on };
      return btn;
    };

    conn.append(
      circle(
        "airplane",
        "Airplane Mode",
        GLYPH.airplane,
        settings.airplane,
        "#ff9f0a",
        () => {
          const on = !settings.airplane;
          if (on)
            updateSettings({
              airplane: true,
              cellular: false,
              wifi: false,
              bluetooth: false,
            });
          else updateSettings({ airplane: false, cellular: true });
          toast(on ? "Airplane Mode on" : "Airplane Mode off");
          rerenderOverlay();
        },
      ),
      circle(
        "cellular",
        "Cellular Data",
        GLYPH.cellular,
        settings.cellular && !settings.airplane,
        "#34c759",
        () => {
          const on = !settings.cellular;
          updateSettings({ cellular: on, airplane: false });
          toast(on ? "Cellular Data on" : "Cellular Data off");
          rerenderOverlay();
        },
      ),
      circle(
        "wifi",
        "Wi-Fi",
        GLYPH.wifi,
        settings.wifi && !settings.airplane,
        "#0a84ff",
        () => {
          const on = !(settings.wifi && !settings.airplane);
          updateSettings({
            wifi: on,
            airplane: on ? false : settings.airplane,
          });
          if (bridge.native) bridge.openPanel("wifi");
          toast(on ? "Wi-Fi on" : "Wi-Fi off");
          rerenderOverlay();
        },
      ),
      circle(
        "bluetooth",
        "Bluetooth",
        GLYPH.bluetooth,
        settings.bluetooth && !settings.airplane,
        "#0a84ff",
        () => {
          const on = !(settings.bluetooth && !settings.airplane);
          updateSettings({
            bluetooth: on,
            airplane: on ? false : settings.airplane,
          });
          if (bridge.native) bridge.openPanel("bluetooth");
          toast(on ? "Bluetooth on" : "Bluetooth off");
          rerenderOverlay();
        },
      ),
    );
    grid.appendChild(conn);

    // --- 4 tile kotak
    const tiles = h("div", { class: "cc-tiles" });
    const tile = (id, label, icon, on, accent, onclick) => {
      const btn = h(
        "button",
        {
          class: `cc-square cc-toggle${on ? " on" : ""}`,
          type: "button",
          "data-testid": `cc-${id}`,
          title: label,
          "aria-label": label,
          "aria-pressed": on ? "true" : "false",
          style: `--tile-on:${accent}`,
          onclick,
        },
        h("span", { class: "cc-ico", html: icon }),
        h("span", { class: "cc-square-label" }, label),
      );
      refs.toggles[id] = { btn, on };
      return btn;
    };
    tiles.append(
      tile(
        "rotation",
        "Rotation",
        GLYPH.rotation,
        settings.rotationLock,
        "#ff453a",
        () => {
          const on = !settings.rotationLock;
          setSetting("rotationLock", on);
          toast(on ? "Rotation Lock on" : "Rotation Lock off");
          rerenderOverlay();
        },
      ),
      tile("focus", "Focus", GLYPH.focus, settings.focus, "#bf5af2", () => {
        const on = !settings.focus;
        setSetting("focus", on);
        toast(on ? "Focus on" : "Focus off");
        rerenderOverlay();
      }),
      tile("torch", "Torch", GLYPH.torch, state.torchOn, "#ffffff", () => {
        const on = !state.torchOn;
        let res;
        try {
          res = bridge.torch(on);
        } catch {
          res = { ok: false };
        }
        if (res && res.ok === false && bridge.native) {
          toast("Flashlight tidak tersedia");
          return;
        }
        state.torchOn = on;
        deviceEl.classList.toggle("torch-on", on);
        toast(on ? "Flashlight on" : "Flashlight off");
        rerenderOverlay();
      }),
      tile(
        "lowpower",
        "Low Power",
        GLYPH.lowpower,
        settings.lowPower,
        "#ffd60a",
        () => {
          const on = !settings.lowPower;
          setSetting("lowPower", on);
          toast(on ? "Low Power Mode on" : "Low Power Mode off");
          rerenderOverlay();
        },
      ),
    );
    grid.appendChild(tiles);

    // --- music tile
    const track = TRACKS[musicState.index];
    const art = h("div", {
      class: "cc-music-art",
      style: `background: linear-gradient(150deg, ${track.c1}, ${track.c2} 55%, ${track.c3});`,
    });
    const titleEl = h(
      "div",
      { class: "cc-music-title", "data-testid": "cc-music-title" },
      track.title,
    );
    const artistEl = h("div", { class: "cc-music-artist" }, track.artist);
    const playBtn = h("button", {
      class: "cc-music-btn",
      type: "button",
      "data-testid": "cc-music-toggle",
      "aria-label": musicState.playing ? "Pause" : "Play",
      html: musicState.playing ? GLYPH.pause : GLYPH.play,
      onclick: (e) => {
        e.stopPropagation();
        musicApi.toggle();
      },
    });
    const nextBtn = h("button", {
      class: "cc-music-btn",
      type: "button",
      "data-testid": "cc-music-next",
      "aria-label": "Next track",
      html: GLYPH.next,
      onclick: (e) => {
        e.stopPropagation();
        musicApi.next();
      },
    });
    const musicInfo = h(
      "button",
      {
        class: "cc-music-info",
        type: "button",
        onclick: () => openApp("music"),
      },
      art,
      h("span", { class: "cc-music-text" }, titleEl, artistEl),
    );
    const musicMod = h(
      "div",
      { class: "cc-mod cc-music" },
      musicInfo,
      playBtn,
      nextBtn,
    );
    grid.appendChild(musicMod);
    refs.music = { titleEl, artistEl, playBtn, art };

    // --- slider kecerahan & volume
    const sliders = h("div", { class: "cc-mod cc-sliders" });
    const bright = h("input", {
      type: "range",
      min: 8,
      max: 100,
      step: 1,
      value: settings.brightness,
      class: "cc-slider",
      "data-testid": "cc-brightness",
      "aria-label": "Brightness",
    });
    paintRange(bright);
    bright.addEventListener("input", () => {
      paintRange(bright);
      updateSettings({ brightness: Number(bright.value) });
    });
    const vol = h("input", {
      type: "range",
      min: 0,
      max: 100,
      step: 1,
      value: settings.volume,
      class: "cc-slider",
      "data-testid": "cc-volume",
      "aria-label": "Volume",
    });
    paintRange(vol);
    vol.addEventListener("input", () => {
      paintRange(vol);
      updateSettings({ volume: Number(vol.value) });
    });
    refs.sliders.brightness = bright;
    refs.sliders.volume = vol;
    sliders.append(
      h(
        "div",
        { class: "cc-slider-row" },
        h("span", { class: "cc-slider-ico", html: GLYPH.sun }),
        bright,
      ),
      h(
        "div",
        { class: "cc-slider-row" },
        h("span", { class: "cc-slider-ico", html: GLYPH.volume }),
        vol,
      ),
    );
    grid.appendChild(sliders);

    // --- quick actions
    const quick = h("div", { class: "cc-mod cc-quick" });
    const qbtn = (id, label, icon, onclick) =>
      h(
        "button",
        {
          class: "cc-quick-btn",
          type: "button",
          "data-testid": `cc-${id}`,
          onclick,
        },
        h("span", { class: "cc-ico", html: icon }),
        h("span", { class: "cc-quick-label" }, label),
      );
    quick.append(
      qbtn("timer", "Timer", GLYPH.timer, () =>
        openApp("clock", { tab: "timer" }),
      ),
      qbtn("calc", "Calculator", GLYPH.calc, () => openApp("calculator")),
      qbtn("camera", "Camera", GLYPH.camera, () => openApp("camera")),
      qbtn("lock", "Lock", GLYPH.lock, () => lock()),
    );
    grid.appendChild(quick);

    panel.append(head, grid);
    backdrop.appendChild(panel);
    ccRefs = refs;
    return backdrop;
  }

  function updateCCMusic() {
    if (!ccRefs || !ccRefs.music) return;
    const { titleEl, artistEl, playBtn, art } = ccRefs.music;
    const track = TRACKS[musicState.index];
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
    playBtn.innerHTML = musicState.playing ? GLYPH.pause : GLYPH.play;
    playBtn.setAttribute("aria-label", musicState.playing ? "Pause" : "Play");
    art.style.background = `linear-gradient(150deg, ${track.c1}, ${track.c2} 55%, ${track.c3})`;
  }

  function updateCCSettings() {
    if (!ccRefs) return;
    const b = (key, on) => {
      const ref = ccRefs.toggles[key];
      if (!ref) return;
      ref.btn.classList.toggle("on", !!on);
      ref.btn.setAttribute("aria-pressed", on ? "true" : "false");
    };
    b("airplane", settings.airplane);
    b("cellular", settings.cellular && !settings.airplane);
    b("wifi", settings.wifi && !settings.airplane);
    b("bluetooth", settings.bluetooth && !settings.airplane);
    b("rotation", settings.rotationLock);
    b("focus", settings.focus);
    b("torch", state.torchOn);
    b("lowpower", settings.lowPower);
    for (const key of ["brightness", "volume"]) {
      const input = ccRefs.sliders[key];
      if (input && document.activeElement !== input) {
        input.value = settings[key];
        paintRange(input);
      }
    }
  }

  // ------------------------------------------------------------------ notification center
  function buildNotificationCenter() {
    const backdrop = overlayBackdrop("nc-backdrop", "notification-center");
    const panel = h("div", {
      class: "nc-panel",
      role: "dialog",
      "aria-label": "Notification Center",
    });
    const head = h(
      "div",
      { class: "nc-head" },
      h(
        "div",
        { class: "nc-clock" },
        h("div", { class: "nc-time", "data-testid": "nc-time" }, formatHM()),
        h(
          "div",
          { class: "nc-date", "data-testid": "nc-date" },
          formatDateLong(),
        ),
      ),
      h("button", {
        class: "nc-close round-icon-btn",
        type: "button",
        "data-testid": "nc-close",
        "aria-label": "Close Notification Center",
        html: GLYPH.x,
        onclick: closeOverlay,
      }),
    );
    const list = h("div", { class: "nc-list" });
    if (!notifications.length) {
      list.appendChild(h("div", { class: "nc-empty" }, "No Notifications"));
    } else {
      notifications.slice(0, 12).forEach((n, i) => {
        const app = appById(n.appId);
        list.appendChild(
          h(
            "button",
            {
              class: `nc-item${n.read ? "" : " unread"}`,
              type: "button",
              "data-testid": `nc-item-${i}`,
              onclick: () => openNotifTarget(n),
            },
            app ? appIconNode(app, "nc-icon") : null,
            h(
              "span",
              { class: "nc-main" },
              h(
                "span",
                { class: "nc-title-row" },
                h("span", { class: "nc-title" }, n.title),
                h("span", { class: "nc-time-small" }, timeAgo(n.at)),
              ),
              h("span", { class: "nc-body" }, n.body),
            ),
            n.read ? null : h("span", { class: "nc-dot" }),
          ),
        );
      });
    }
    const footer = h(
      "div",
      { class: "nc-footer" },
      h(
        "button",
        {
          class: "nc-clear pill-btn",
          type: "button",
          "data-testid": "nc-clear",
          disabled: notifications.length === 0,
          onclick: () => clearNotifications(),
        },
        "Clear All",
      ),
    );
    panel.append(head, list, footer);
    backdrop.appendChild(panel);
    return backdrop;
  }

  // ------------------------------------------------------------------ app switcher
  function buildSwitcher() {
    const backdrop = h("div", {
      class: "switcher-backdrop overlay-backdrop",
      "data-testid": "app-switcher",
    });
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) goHome();
    });
    const panel = h("div", { class: "switcher-panel" });
    const head = h(
      "div",
      { class: "switcher-head" },
      h("span", { class: "switcher-heading" }, "App Switcher"),
      h("button", {
        class: "switcher-close round-icon-btn",
        type: "button",
        "data-testid": "switcher-close",
        "aria-label": "Close App Switcher",
        html: GLYPH.x,
        onclick: goHome,
      }),
    );
    const cards = h("div", { class: "switcher-cards" });
    if (!recents.length) {
      cards.appendChild(
        h("div", { class: "switcher-empty" }, "No Recent Apps"),
      );
    }
    for (const id of recents) {
      const app = appById(id);
      if (!app) continue;
      const card = h(
        "div",
        {
          class: "switch-card",
          role: "button",
          tabindex: "0",
          "data-testid": `recent-card-${id}`,
          "aria-label": app.name,
          onclick: () => openApp(id),
          onkeydown: (e) => {
            if (e.key === "Enter" || e.key === " ") openApp(id);
          },
        },
        h(
          "div",
          { class: "switch-card-top" },
          appIconNode(app, "switch-icon"),
          h("span", { class: "switch-name" }, app.name),
          h("button", {
            class: "switch-remove",
            type: "button",
            "data-testid": `recent-remove-${id}`,
            "aria-label": `Remove ${app.name} from recents`,
            html: GLYPH.x,
            onclick: (e) => {
              e.stopPropagation();
              recents = recents.filter((x) => x !== id);
              rerenderOverlay();
            },
          }),
        ),
        h(
          "div",
          { class: "switch-preview" },
          h(
            "span",
            { class: "switch-preview-badge" },
            app.source === "native" ? "Android" : app.category,
          ),
          h("span", { class: "switch-preview-hint" }, "Tap to reopen"),
        ),
      );
      cards.appendChild(card);
    }
    panel.append(head, cards);
    backdrop.appendChild(panel);
    return backdrop;
  }

  // ------------------------------------------------------------------ spotlight
  function buildSpotlight() {
    const backdrop = overlayBackdrop("spotlight-backdrop", "spotlight");
    const panel = h("div", { class: "spotlight-panel" });
    const input = h("input", {
      type: "search",
      class: "spotlight-input",
      "data-testid": "spotlight-input",
      placeholder: "Search apps",
      autocomplete: "off",
      "aria-label": "Search apps",
    });
    const cancel = h(
      "button",
      {
        class: "spotlight-cancel",
        type: "button",
        "data-testid": "spotlight-close",
        onclick: closeOverlay,
      },
      "Cancel",
    );
    const searchRow = h(
      "div",
      { class: "spotlight-search" },
      h("span", { class: "spotlight-search-icon", html: GLYPH.search }),
      input,
      cancel,
    );
    const results = h("div", { class: "spotlight-results" });
    panel.append(searchRow, results);

    function renderResults() {
      const q = String(input.value || "").trim();
      results.replaceChildren();
      if (!q) {
        results.appendChild(
          h("div", { class: "spotlight-section-title" }, "Suggestions"),
        );
        const grid = h("div", { class: "spotlight-suggestions" });
        for (const app of suggestApps(
          catalog,
          ["phone", "messages", "safari", "music", "camera", "notes"],
          6,
        )) {
          grid.appendChild(
            h(
              "button",
              {
                class: "spot-suggest",
                type: "button",
                "data-testid": `spot-suggest-${app.id}`,
                onclick: () => openApp(app.id),
              },
              appIconNode(app),
              h("span", { class: "spot-suggest-name" }, app.name),
            ),
          );
        }
        results.appendChild(grid);
        return;
      }
      const matches = filterApps(catalog, q);
      if (!matches.length) {
        results.appendChild(
          h("div", { class: "spotlight-empty" }, `No Results for “${q}”`),
        );
        return;
      }
      for (const app of matches.slice(0, 12)) {
        results.appendChild(
          h(
            "button",
            {
              class: "spot-result",
              type: "button",
              "data-testid": `spot-result-${app.id}`,
              onclick: () => openApp(app.id),
            },
            appIconNode(app, "spot-result-icon"),
            h(
              "span",
              { class: "spot-result-main" },
              h("span", { class: "spot-result-name" }, app.name),
              h("span", { class: "spot-result-cat" }, app.category),
            ),
            h("span", { class: "spot-result-chev", html: GLYPH.chevron }),
          ),
        );
      }
    }

    input.addEventListener("input", renderResults);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = results.querySelector(".spot-result, .spot-suggest");
        if (first) first.click();
      } else if (e.key === "Escape") {
        closeOverlay();
      }
    });
    renderResults();
    backdrop.appendChild(panel);
    later(() => {
      if (state.overlay === "spotlight") input.focus();
    }, 40);
    return backdrop;
  }

  // ------------------------------------------------------------------ app library category
  function normalizedCategory(app) {
    return CATEGORY_ORDER.includes(app.category) &&
      app.category !== "Suggestions"
      ? app.category
      : "Other";
  }

  function buildLibraryCategory(name) {
    const backdrop = overlayBackdrop(
      "library-cat-backdrop",
      "library-category",
    );
    const panel = h("div", { class: "library-cat-panel" });
    const head = h(
      "div",
      { class: "library-cat-head" },
      h(
        "button",
        {
          class: "library-cat-back",
          type: "button",
          "data-testid": "library-cat-back",
          onclick: closeOverlay,
        },
        h("span", { class: "library-cat-chev", html: GLYPH.chevron }),
        h("span", {}, "Back"),
      ),
      h("h2", { class: "library-cat-title" }, name || "Apps"),
    );
    const grid = h("div", { class: "library-cat-grid" });
    const apps = catalog.filter((a) => normalizedCategory(a) === name);
    if (!apps.length) grid.appendChild(h("div", { class: "empty" }, "No Apps"));
    for (const app of apps) {
      grid.appendChild(
        h(
          "button",
          {
            class: "library-cat-app",
            type: "button",
            "data-testid": `cat-app-${app.id}`,
            onclick: () => openApp(app.id),
          },
          appIconNode(app),
          h("span", { class: "library-cat-app-name" }, app.name),
        ),
      );
    }
    panel.append(head, grid);
    backdrop.appendChild(panel);
    return backdrop;
  }

  // ------------------------------------------------------------------ back & lifecycle
  function handleBack() {
    if (activeSheet) {
      closeSheet();
      return true;
    }
    if (state.overlay) {
      if (state.overlay === "switcher") goHome();
      else closeOverlay();
      return true;
    }
    if (state.screen === "app") {
      goHome();
      return true;
    }
    if (state.locked) return true;
    if (state.jiggle) {
      setJiggle(false);
      return true;
    }
    if (state.page !== 0) {
      setPage(0);
      return true;
    }
    return false;
  }

  function openAppSwitcher() {
    if (state.locked) return;
    if (!recents.length && state.activeApp) pushRecent(state.activeApp);
    openOverlay("switcher");
  }

  function getState() {
    return {
      profile: profile.id,
      screen: state.screen,
      locked: !!state.locked,
      activeApp: state.activeApp,
      page: state.page,
      homePages: homePages.length,
      overlay: state.overlay,
      jiggle: !!state.jiggle,
      sheetOpen: !!activeSheet,
      settings: { ...settings, hidden: [...settings.hidden] },
      music: { ...musicState },
      recents: [...recents],
      notifications: notifications.length,
      unread: notifications.filter((n) => !n.read).length,
      statusStyle: deviceEl.classList.contains("status-light")
        ? "light"
        : "dark",
      appCount: catalog.length,
      builtinCount: builtin.length,
      nativeCount: nativeApps.length,
      mountedApp: currentModule ? currentModule.id : null,
      torchOn: !!state.torchOn,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearInterval(clockTimer);
    clearInterval(batteryTimer);
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    for (const id of runtimeTimers) clearTimeout(id);
    runtimeTimers.clear();
    disposeCurrentApp();
    closeSheet();
    if (win && win.__a92Back === handleBack) {
      try {
        delete win.__a92Back;
      } catch {
        win.__a92Back = null;
      }
    }
    for (const off of winListeners.splice(0)) {
      try {
        off();
      } catch {
        /* ignore */
      }
    }
    musicListeners.clear();
    settingsListeners.clear();
    if (deviceEl.parentNode) deviceEl.parentNode.removeChild(deviceEl);
  }

  // ------------------------------------------------------------------ init
  renderHome();
  renderLockscreen();
  applySettings();
  updateClock();
  updateChrome();
  if (options.hardwareBack || options.fullscreen) {
    if (typeof window !== "undefined") window.__a92Back = handleBack;
  }

  return {
    profile,
    bridge,
    deviceInfo,
    el: deviceEl,
    root: deviceEl,
    openApp,
    goHome,
    closeApp: goHome,
    lock,
    unlock,
    openOverlay,
    closeOverlay,
    toggleOverlay,
    toggleControlCenter: () => toggleOverlay("cc"),
    toggleNotificationCenter: () => toggleOverlay("nc"),
    openControlCenter: () => openOverlay("cc"),
    openNotificationCenter: () => openOverlay("nc"),
    openSpotlight: () => openOverlay("spotlight"),
    openAppSwitcher,
    openAppLibrary,
    openLibraryCategory: (name) => openOverlay("library-cat", { name }),
    setPage,
    nextPage: () => setPage(state.page + 1),
    prevPage: () => setPage(state.page - 1),
    setJiggle,
    showSheet,
    toast,
    notify,
    hideApp,
    unhideApp,
    setSetting,
    getSetting,
    music: musicApi,
    getState,
    getCatalog: publicCatalog,
    refreshDeviceInfo,
    handleBack,
    dispose,
  };
}
