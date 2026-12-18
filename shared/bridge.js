// Jembatan perangkat: mock (web) ↔ native (APK Android).
// Versi native membungkus window.A92Native yang disuntik Java lewat addJavascriptInterface.

const MOCK_NATIVE_APPS = [
  { id: "chrome", name: "Chrome", iconId: "chrome", category: "Other" },
  { id: "gallery", name: "Galeri", iconId: "gallery", category: "Other" },
  { id: "youtube", name: "YouTube", iconId: "youtube", category: "Other" },
  { id: "whatsapp", name: "WhatsApp", iconId: "whatsapp", category: "Other" },
  {
    id: "playstore",
    name: "Play Store",
    iconId: "playstore",
    category: "Other",
  },
  { id: "gmail", name: "Gmail", iconId: "gmail", category: "Other" },
  { id: "drive", name: "Drive", iconId: "drive", category: "Other" },
  { id: "gmaps", name: "Google Maps", iconId: "gmaps", category: "Other" },
];

export function createMockBridge(profileId) {
  const info =
    profileId === "iphone11"
      ? {
          model: "iPhone 11",
          os: "iOS 18 (Web Reference)",
          native: false,
          battery: 86,
          charging: false,
          width: 414,
          height: 896,
        }
      : {
          model: "OPPO A92 (CPH2059)",
          os: "Android 11 (ColorOS)",
          native: false,
          battery: 79,
          charging: false,
          width: 360,
          height: 800,
        };
  return {
    native: false,
    getApps() {
      // Panel kiri (referensi iPhone) tidak menampilkan app native Android.
      if (profileId === "iphone11") return [];
      return MOCK_NATIVE_APPS.map((a) => ({
        ...a,
        source: "native",
        iconId: a.iconId,
      }));
    },
    getDeviceInfo() {
      return { ...info };
    },
    getStatus() {
      return {
        wifi: true,
        bluetooth: true,
        airplane: false,
        brightness: 82,
        volume: 65,
      };
    },
    launchApp() {
      return {
        ok: false,
        mock: true,
        message: "Mode web: app Android native disimulasikan",
      };
    },
    torch() {
      return { ok: true, mock: true };
    },
    setBrightness() {
      return { ok: true, mock: true };
    },
    setVolume() {
      return { ok: true, mock: true };
    },
    setRotationLock() {
      return { ok: true, mock: true };
    },
    openPanel() {
      return { ok: true, mock: true };
    },
    openAppInfo() {
      return { ok: true, mock: true };
    },
    dial() {
      return { ok: false, mock: true };
    },
    sms() {
      return { ok: false, mock: true };
    },
    openUrl() {
      return { ok: false, mock: true };
    },
    openCamera() {
      return { ok: false, mock: true };
    },
    setWallpaper() {
      return { ok: false, mock: true };
    },
    toast() {},
  };
}

function safeCall(name, ...args) {
  try {
    const fn = window.A92Native && window.A92Native[name];
    if (typeof fn !== "function") return null;
    return fn.apply(window.A92Native, args);
  } catch (err) {
    return JSON.stringify({ ok: false, error: String(err) });
  }
}

function parseJson(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "object") return raw;
  try {
    const v = JSON.parse(String(raw));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

/** Dipakai di APK: semua panggilan diteruskan ke Java (window.A92Native). */
export function createNativeBridge() {
  if (typeof window === "undefined" || !window.A92Native)
    return createMockBridge("a92");
  return {
    native: true,
    getApps() {
      const list = parseJson(safeCall("getApps"), []);
      return list.map((a) => ({
        id: `native:${a.id || a.pkg}`,
        pkgId: a.id || a.pkg,
        name: a.name || a.label || a.pkg,
        category: "Other",
        source: "native",
        iconUrl: a.icon || "",
        pkg: a.pkg,
        cls: a.cls || null,
      }));
    },
    getDeviceInfo() {
      const info = parseJson(safeCall("getDeviceInfo"), {});
      return {
        model: info.model || "OPPO A92",
        os: info.os || "Android",
        native: true,
        battery: typeof info.battery === "number" ? info.battery : 80,
        charging: !!info.charging,
        width: info.width || 360,
        height: info.height || 800,
        density: info.density || 3,
      };
    },
    getStatus() {
      return parseJson(safeCall("getStatus"), {});
    },
    launchApp(app) {
      const raw = parseJson(
        safeCall("launchApp", app.pkg || app.native?.pkg, app.cls || ""),
        {},
      );
      return raw && typeof raw === "object" ? raw : { ok: !!raw };
    },
    torch(on) {
      return boolResult(safeCall("torch", !!on));
    },
    setBrightness(pct) {
      return boolResult(safeCall("setBrightness", Math.round(pct)), true);
    },
    setVolume(pct) {
      return boolResult(safeCall("setVolume", Math.round(pct)));
    },
    setRotationLock(on) {
      return boolResult(safeCall("setRotationLock", !!on));
    },
    openPanel(panel) {
      return boolResult(safeCall("openPanel", panel));
    },
    openAppInfo(pkg) {
      return boolResult(safeCall("openAppInfo", pkg));
    },
    dial(number) {
      return boolResult(safeCall("dial", String(number || "")));
    },
    sms(number) {
      return boolResult(safeCall("sms", String(number || "")));
    },
    openUrl(url) {
      return boolResult(safeCall("openUrl", String(url || "")));
    },
    openCamera() {
      return boolResult(safeCall("openCamera"));
    },
    setWallpaper(pngBase64) {
      return boolResult(safeCall("setWallpaper", String(pngBase64 || "")));
    },
    toast(msg) {
      safeCall("toast", String(msg || ""));
    },
  };
}

function boolResult(raw, allowUndefined = false) {
  if (raw === undefined || raw === null) {
    try {
      const parsed = JSON.parse(String(raw));
      return parsed && typeof parsed === "object" ? parsed : { ok: !!parsed };
    } catch {
      return { ok: raw === "" ? !!allowUndefined : false };
    }
  }
  if (typeof raw === "boolean") return { ok: raw };
  if (typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(String(raw));
    if (parsed && typeof parsed === "object") return parsed;
    return { ok: !!parsed };
  } catch {
    return { ok: String(raw) === "true" };
  }
}
