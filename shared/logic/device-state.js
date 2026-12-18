// State pengaturan perangkat (default + normalisasi).

export const DEFAULT_SETTINGS = {
  theme: "dark", // 'dark' | 'light' untuk panel & app
  wallpaper: "dusk", // id wallpaper
  brightness: 82, // 0..100 (min efektif 10)
  volume: 65, // 0..100
  hidden: [], // id app yang dihapus dari Home (tetap di App Library)
  lockOnStart: true,
  focus: false,
  rotationLock: false,
  lowPower: false,
  screenRecord: false,
  wifi: true,
  bluetooth: true,
  airplane: false,
  cellular: true,
};

const num = (v, fallback, min, max) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
};

export function normalizeSettings(saved) {
  const s = saved && typeof saved === "object" ? saved : {};
  const out = { ...DEFAULT_SETTINGS };
  out.theme = s.theme === "light" ? "light" : "dark";
  if (typeof s.wallpaper === "string" && s.wallpaper)
    out.wallpaper = s.wallpaper;
  out.brightness = num(s.brightness, DEFAULT_SETTINGS.brightness, 8, 100);
  out.volume = num(s.volume, DEFAULT_SETTINGS.volume, 0, 100);
  out.hidden = Array.isArray(s.hidden)
    ? [...new Set(s.hidden.filter((x) => typeof x === "string"))]
    : [];
  for (const k of [
    "lockOnStart",
    "focus",
    "rotationLock",
    "lowPower",
    "screenRecord",
    "wifi",
    "bluetooth",
    "airplane",
    "cellular",
  ]) {
    if (typeof s[k] === "boolean") out[k] = s[k];
  }
  return out;
}

/** Nilai opasitas lapisan gelap dari persentase kecerahan (0..100). */
export function dimOpacity(brightnessPct) {
  const b = Math.min(100, Math.max(0, Number(brightnessPct) || 0));
  if (b >= 82) return 0;
  return Math.round(((82 - b) / 82) * 0.62 * 100) / 100;
}

/** Persentase kecerahan ke nilai Android 0..255. */
export function brightnessToAndroid(pct) {
  const b = Math.min(100, Math.max(1, Number(pct) || 1));
  return Math.round((b / 100) * 255);
}

export function androidToBrightness(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return DEFAULT_SETTINGS.brightness;
  return Math.min(100, Math.max(8, Math.round((n / 255) * 100)));
}
