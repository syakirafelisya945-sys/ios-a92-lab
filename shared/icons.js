// Ikon aplikasi & glyph status bar — semua vektor buatan sendiri (tanpa aset Apple).

const GRAD = (id, a, b) =>
  `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;

function wrap(id, a, b, inner, extra = "") {
  return (
    `<svg class="app-icon-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
    (a ? GRAD(id, a, b) : "") +
    extra +
    (a
      ? `<rect width="64" height="64" rx="14.5" fill="url(#g-${id})"/>`
      : `<rect width="64" height="64" rx="14.5" fill="${b}"/>`) +
    inner +
    `</svg>`
  );
}

function gear() {
  let s = "";
  for (let i = 0; i < 8; i++) {
    s += `<rect x="29" y="6" width="6" height="12" rx="2" fill="#fff" transform="rotate(${i * 45} 32 32)"/>`;
  }
  return (
    s +
    `<circle cx="32" cy="32" r="17" fill="#fff"/><circle cx="32" cy="32" r="8" fill="#636366"/>`
  );
}

function pinwheel(colors, rx = 5.6, ry = 10.5, cy = 20.5) {
  return colors
    .map(
      (c, i) =>
        `<ellipse cx="32" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".92" transform="rotate(${i * 45} 32 32)"/>`,
    )
    .join("");
}

const BUILDERS = {
  phone: () =>
    wrap(
      "phone",
      "#5df07c",
      "#1ba63a",
      `<path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="#fff" transform="translate(8 8) scale(2)"/>`,
    ),

  messages: () =>
    wrap(
      "messages",
      "#5df07c",
      "#1ba63a",
      `<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="#fff" transform="translate(8 8) scale(2)"/>`,
    ),

  safari: () =>
    wrap(
      "safari",
      "#36b7ff",
      "#0a6cff",
      `<circle cx="32" cy="32" r="21.5" fill="#fff"/><circle cx="32" cy="32" r="19.5" fill="#1a8bff"/>` +
        `<g transform="rotate(45 32 32)"><polygon points="32,12 37.5,32 32,32" fill="#ff3b30"/><polygon points="32,12 26.5,32 32,32" fill="#ff6961"/><polygon points="32,52 37.5,32 32,32" fill="#9a9aa0"/><polygon points="32,52 26.5,32 32,32" fill="#d1d1d6"/></g>` +
        `<circle cx="32" cy="32" r="2.2" fill="#fff"/><circle cx="32" cy="32" r="21.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`,
    ),

  music: () =>
    wrap(
      "music",
      "#ff5f6d",
      "#fa233b",
      `<path d="M26 15 L48 10 V37" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="21" cy="42" rx="8" ry="6" fill="#fff" transform="rotate(-18 21 42)"/>` +
        `<ellipse cx="43" cy="37" rx="8" ry="6" fill="#fff" transform="rotate(-18 43 37)"/>`,
    ),

  camera: () =>
    wrap(
      "camera",
      "#5b5b60",
      "#2c2c2e",
      `<rect x="25" y="15" width="14" height="8" rx="2.5" fill="#e5e5ea"/>` +
        `<rect x="9" y="20" width="46" height="29" rx="7" fill="#e5e5ea"/>` +
        `<circle cx="32" cy="34.5" r="10" fill="#2c2c2e"/><circle cx="32" cy="34.5" r="6.5" fill="#5b5b60"/><circle cx="29" cy="31.5" r="2" fill="#b8b8be"/>` +
        `<circle cx="47" cy="26" r="2" fill="#ff9f0a"/>`,
    ),

  photos: () =>
    wrap(
      "photos",
      null,
      "#f7f7fa",
      pinwheel([
        "#ffcc00",
        "#ff9500",
        "#ff3b30",
        "#ff2d55",
        "#af52de",
        "#007aff",
        "#34c759",
        "#5ac8fa",
      ]),
    ),

  calculator: () => {
    let btns = "";
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 9 + c * 12.2;
        const y = 12 + r * 11.6;
        const fill = c === 3 ? "#ff9f0a" : r === 0 ? "#a5a5a5" : "#5a5a5e";
        btns += `<rect x="${x}" y="${y}" width="9.4" height="8.8" rx="2.4" fill="${fill}"/>`;
      }
    }
    return wrap("calculator", "#3a3a3c", "#1c1c1e", btns);
  },

  clock: () => {
    let ticks = "";
    for (let i = 0; i < 12; i++) {
      ticks += `<rect x="31.2" y="12" width="1.6" height="4" rx="0.8" fill="${i % 3 === 0 ? "#1c1c1e" : "#8e8e93"}" transform="rotate(${i * 30} 32 32)"/>`;
    }
    return wrap(
      "clock",
      "#3a3a3c",
      "#0b0b0c",
      `<circle cx="32" cy="32" r="25" fill="#fff"/>` +
        ticks +
        `<line x1="32" y1="32" x2="32" y2="19" stroke="#1c1c1e" stroke-width="3" stroke-linecap="round"/>` +
        `<line x1="32" y1="32" x2="42" y2="35" stroke="#1c1c1e" stroke-width="2.4" stroke-linecap="round"/>` +
        `<line x1="32" y1="32" x2="25" y2="42" stroke="#ff9f0a" stroke-width="1.5" stroke-linecap="round"/>` +
        `<circle cx="32" cy="32" r="2.4" fill="#ff9f0a"/>`,
    );
  },

  notes: () =>
    wrap(
      "notes",
      "#ffe066",
      "#f7c948",
      `<rect x="9" y="11" width="46" height="44" rx="5" fill="#fff"/>` +
        `<rect x="9" y="11" width="46" height="10" rx="5" fill="#ffd60a"/>` +
        `<rect x="9" y="18" width="46" height="3" fill="#ffd60a"/>` +
        [22, 29, 36, 43]
          .map(
            (y) =>
              `<rect x="16" y="${y}" width="32" height="2.2" rx="1.1" fill="#d1d1d6"/>`,
          )
          .join(""),
    ),

  weather: () =>
    wrap(
      "weather",
      "#4facfe",
      "#1366ff",
      `<circle cx="23" cy="24" r="10" fill="#ffd60a"/>` +
        `<g fill="#fff"><circle cx="25" cy="41" r="9"/><circle cx="37" cy="35" r="12"/><circle cx="48" cy="42" r="8"/><rect x="17" y="40" width="35" height="11" rx="5.5"/></g>`,
    ),

  settings: () => wrap("settings", "#a7a7ad", "#636366", gear()),

  calendar: () => {
    const d = new Date();
    const day = d.getDate();
    const names = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    return wrap(
      "calendar",
      "#ffffff",
      "#f2f2f7",
      `<text x="32" y="21" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" fill="#ff3b30">${names[d.getDay()]}</text>` +
        `<text x="32" y="51" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="28" font-weight="500" fill="#1c1c1e">${day}</text>`,
    );
  },

  reminders: () =>
    wrap(
      "reminders",
      "#ffffff",
      "#f2f2f7",
      [18, 30, 42]
        .map((y, i) => {
          const cols = ["#ff3b30", "#007aff", "#ff9500"];
          return `<circle cx="16" cy="${y}" r="3.2" fill="${cols[i]}"/><rect x="24" y="${y - 1.6}" width="29" height="3.2" rx="1.6" fill="#c7c7cc"/>`;
        })
        .join(""),
    ),

  contacts: () =>
    wrap(
      "contacts",
      "#d8d2c7",
      "#b8ad9d",
      `<rect x="10" y="8" width="48" height="48" rx="8" fill="#f7f4ee"/>` +
        `<circle cx="34" cy="26" r="9" fill="#8e8e93"/><path d="M18 50c0-8 7.2-13 16-13s16 5 16 13z" fill="#8e8e93"/>` +
        `<rect x="8" y="16" width="4" height="6" rx="1.5" fill="#ff3b30"/><rect x="8" y="25" width="4" height="6" rx="1.5" fill="#34c759"/><rect x="8" y="34" width="4" height="6" rx="1.5" fill="#007aff"/>`,
    ),

  appstore: () =>
    wrap(
      "appstore",
      "#2ea7ff",
      "#0a6cff",
      `<path d="M22 46 L37 20 M42 46 L27 20 M17 39 H47" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    ),

  mail: () =>
    wrap(
      "mail",
      "#6bc8ff",
      "#0a7cff",
      `<path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#fff" transform="translate(8 8) scale(2)"/>`,
    ),

  facetime: () =>
    wrap(
      "facetime",
      "#5df07c",
      "#1ba63a",
      `<path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" fill="#fff" transform="translate(8 8) scale(2)"/>`,
    ),

  voicememos: () =>
    wrap(
      "voicememos",
      null,
      "#ffffff",
      `<g fill="#ff3b30">` +
        [8, 14, 20, 26, 20, 12, 22, 30, 26, 18, 28, 22, 14, 18, 10, 6]
          .map(
            (h, i) =>
              `<rect x="${5.5 + i * 3.4}" y="${32 - h / 2}" width="2.2" height="${h}" rx="1.1"/>`,
          )
          .join("") +
        `</g>`,
    ),

  maps: () =>
    wrap(
      "maps",
      "#c8f0c0",
      "#8fd6a8",
      `<path d="M0 44 L22 38 L42 46 L64 38 V64 H0 Z" fill="#6fc3e8" opacity=".7"/>` +
        `<path d="M8 64 L26 10 L33 64 Z" fill="#fff" opacity=".85"/><path d="M30 64 L46 28 L58 64 Z" fill="#fff" opacity=".6"/>` +
        `<path d="M12 18 H52 M4 50 H60" stroke="#ffd60a" stroke-width="3" opacity=".85"/>` +
        `<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#ff3b30" transform="translate(22 26) scale(1.9)"/>`,
    ),

  tips: () =>
    wrap(
      "tips",
      "#ffffff",
      "#f2f2f7",
      `<circle cx="32" cy="27" r="15" fill="#ffd60a"/><rect x="25" y="41" width="14" height="5" rx="2.5" fill="#8e8e93"/><rect x="27" y="47" width="10" height="4" rx="2" fill="#636366"/>` +
        `<path d="M32 17 V24 M23 25 L27 29 M41 25 L37 29" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`,
    ),

  files: () =>
    wrap(
      "files",
      "#ffffff",
      "#f2f2f7",
      `<path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" fill="#2f9bff" transform="translate(8 8) scale(2)"/>`,
    ),

  shortcuts: () =>
    wrap(
      "shortcuts",
      "#ff2d55",
      "#af52de",
      `<rect x="12" y="12" width="25" height="25" rx="8" fill="#fff" opacity=".9" transform="rotate(-10 26 26)"/>` +
        `<rect x="27" y="27" width="25" height="25" rx="8" fill="#fff" opacity=".65" transform="rotate(10 38 38)"/>`,
    ),

  wallet: () =>
    wrap(
      "wallet",
      "#2c2c2e",
      "#0b0b0c",
      [
        ["#0a84ff", 14],
        ["#34c759", 22],
        ["#ffd60a", 30],
        ["#ff3b30", 38],
      ]
        .map(
          ([c, y]) =>
            `<rect x="10" y="${y}" width="44" height="14" rx="4" fill="${c}"/>`,
        )
        .join("") +
        `<rect x="10" y="46" width="44" height="12" rx="4" fill="#1c1c1e"/>`,
    ),

  podcasts: () =>
    wrap(
      "podcasts",
      "#c86dff",
      "#5856d6",
      `<circle cx="32" cy="27" r="6" fill="#fff"/><path d="M22 46c0-7 4.5-11 10-11s10 4 10 11z" fill="#fff"/>` +
        `<path d="M17 32a15 15 0 0 1 30 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>` +
        `<path d="M12 36a20 20 0 0 1 40 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>`,
    ),

  books: () =>
    wrap(
      "books",
      "#ffb340",
      "#ff7a00",
      `<path d="M10 17 C18 13 28 14 32 18 C36 14 46 13 54 17 V49 C46 45 36 46 32 50 C28 46 18 45 10 49 Z" fill="#fff"/>` +
        `<path d="M32 18 V50" stroke="#ffd0a0" stroke-width="2"/>` +
        `<path d="M16 24 H26 M16 31 H26 M38 24 H48 M38 31 H48" stroke="#d1d1d6" stroke-width="2" stroke-linecap="round"/>`,
    ),

  health: () =>
    wrap(
      "health",
      "#ffffff",
      "#f2f2f7",
      `<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#ff2d55" transform="translate(8 10) scale(2)"/>`,
    ),

  compass: () =>
    wrap(
      "compass",
      "#2c2c2e",
      "#0b0b0c",
      `<circle cx="32" cy="32" r="22" fill="#1c1c1e" stroke="#8e8e93" stroke-width="2.5"/>` +
        [0, 90, 180, 270]
          .map(
            (a) =>
              `<rect x="31" y="11" width="2" height="5" fill="#fff" transform="rotate(${a} 32 32)"/>`,
          )
          .join("") +
        `<g transform="rotate(35 32 32)"><polygon points="32,14 37,32 32,32" fill="#ff3b30"/><polygon points="32,50 27,32 32,32" fill="#fff"/></g><circle cx="32" cy="32" r="2.2" fill="#fff"/>`,
    ),

  journal: () =>
    wrap(
      "journal",
      "#ff9f0a",
      "#ff2d55",
      `<rect x="13" y="9" width="38" height="46" rx="6" fill="#fff"/>` +
        `<rect x="13" y="9" width="7" height="46" rx="3" fill="#ffb340"/>` +
        [22, 30, 38]
          .map(
            (y) =>
              `<rect x="25" y="${y}" width="19" height="2.4" rx="1.2" fill="#d1d1d6"/>`,
          )
          .join(""),
    ),

  translate: () =>
    wrap(
      "translate",
      "#58c7ff",
      "#0a6cff",
      `<circle cx="21" cy="23" r="13" fill="#fff" opacity=".95"/><circle cx="43" cy="41" r="13" fill="#fff" opacity=".8"/>` +
        `<text x="21" y="28.5" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="16" font-weight="700" fill="#0a6cff">A</text>` +
        `<text x="43" y="46.5" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700" fill="#0a6cff">文</text>`,
    ),

  stocks: () =>
    wrap(
      "stocks",
      "#2c2c2e",
      "#0b0b0c",
      `<path d="M10 46 L22 34 L31 40 L46 20 L54 26" fill="none" stroke="#30d158" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M46 20 H54 V28" fill="none" stroke="#30d158" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M10 16 H54" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>`,
    ),

  // ---- ikon aplikasi native (mock; di APK pakai ikon asli dari PackageManager) ----
  chrome: () =>
    wrap(
      "chrome",
      null,
      "#ffffff",
      `<defs><clipPath id="cp-chrome"><circle cx="32" cy="32" r="20"/></clipPath></defs>` +
        `<g clip-path="url(#cp-chrome)"><rect x="0" y="0" width="64" height="64" fill="#34a853"/>` +
        `<rect x="0" y="0" width="64" height="40" fill="#ea4335" transform="rotate(-30 32 32)"/>` +
        `<rect x="0" y="0" width="64" height="64" fill="#fbbc05" transform="rotate(30 32 32)" opacity=".95"/>` +
        `<circle cx="32" cy="32" r="20" fill="none"/></g>` +
        `<circle cx="32" cy="32" r="12" fill="#fff"/><circle cx="32" cy="32" r="8.5" fill="#4285f4"/>` +
        `<path d="M0 0 H64 V64 H0 Z" fill="none"/>`,
    ),

  gallery: () =>
    wrap(
      "gallery",
      null,
      "#ffffff",
      pinwheel(
        [
          "#ff9f0a",
          "#34c759",
          "#007aff",
          "#af52de",
          "#ff2d55",
          "#ffd60a",
          "#5ac8fa",
          "#ff3b30",
        ],
        6,
        11.5,
        19.5,
      ),
    ),

  youtube: () =>
    wrap(
      "youtube",
      null,
      "#ffffff",
      `<rect x="10" y="17" width="44" height="30" rx="8" fill="#ff0033"/><polygon points="28,24 28,40 41,32" fill="#fff"/>`,
    ),

  whatsapp: () =>
    wrap(
      "whatsapp",
      "#48e07a",
      "#0d8a4a",
      `<path d="M32 12c-11 0-20 8.6-20 19.2 0 3.6 1 7 2.9 10L12 52l11.2-2.8c2.6 1.4 5.6 2.2 8.8 2.2 11 0 20-8.6 20-19.2S43 12 32 12z" fill="#fff"/>` +
        `<path d="M26 25c1 0 2 .2 2.4 1.1l1.4 3.4c.3.7.1 1.5-.5 2l-1.4 1.3c1.3 2.6 3.3 4.5 5.9 5.7l1.3-1.5c.5-.6 1.3-.8 2-.5l3.5 1.5c.8.4 1.2 1.3 1 2.2-.4 2-2.3 3.8-5.4 3.5-7.5-.8-14-7.2-14.7-14.6-.3-3 1.2-4.1 2.5-4.1z" fill="#0d8a4a"/>`,
    ),

  playstore: () =>
    wrap(
      "playstore",
      null,
      "#ffffff",
      `<polygon points="15,9 42,32 15,55" fill="#00c3ff"/><polygon points="15,9 42,32 33,32" fill="#00d66b"/>` +
        `<polygon points="42,32 51,26 51,38" fill="#ffd60a"/><polygon points="42,32 15,55 34,36" fill="#ff3b30"/>`,
    ),

  gmail: () =>
    wrap(
      "gmail",
      null,
      "#ffffff",
      `<rect x="10" y="16" width="44" height="32" rx="5" fill="none" stroke="#ea4335" stroke-width="4"/>` +
        `<path d="M11 18 L32 35 L53 18" fill="none" stroke="#ea4335" stroke-width="4" stroke-linejoin="round"/>`,
    ),

  drive: () =>
    wrap(
      "drive",
      null,
      "#ffffff",
      `<polygon points="24,10 40,10 58,42 50,54 32,22" fill="#ffd60a"/>` +
        `<polygon points="24,10 10,36 24,54 40,24" fill="#34a853"/>` +
        `<polygon points="10,36 58,36 50,54 18,54" fill="#4285f4"/>`,
    ),

  gmaps: () =>
    wrap(
      "gmaps",
      "#e8f5e9",
      "#b9e3c0",
      `<path d="M0 40 L20 34 L40 44 L64 36 V64 H0 Z" fill="#7cc4f0" opacity=".7"/>` +
        `<path d="M6 60 L24 14 L30 60 Z" fill="#fff"/><path d="M32 60 L48 26 L58 60 Z" fill="#fff" opacity=".7"/>` +
        `<path d="M12 4C8.13 4 5 7.13 5 11c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#ea4335" transform="translate(22 28) scale(1.9)"/>`,
    ),

  // Ikon generik untuk aplikasi native mana pun yang belum punya desain khusus.
  genericApp: () =>
    wrap(
      "generic",
      "#8e8e93",
      "#48484a",
      `<circle cx="32" cy="32" r="14" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="32" r="5" fill="#fff"/>`,
    ),
};

export const KNOWN_ICON_IDS = Object.keys(BUILDERS);

function fallbackIcon(label = "?", seed = "x") {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  const a = `hsl(${hue} 70% 55%)`;
  const b = `hsl(${(hue + 50) % 360} 70% 40%)`;
  const letter = String(label).trim().charAt(0).toUpperCase() || "?";
  return wrap(
    "generic-" + (h % 97),
    a,
    b,
    `<text x="32" y="43" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="28" font-weight="700" fill="#fff">${letter.replace(/[<>&]/g, "")}</text>`,
  );
}

/** Kembalikan markup SVG ikon berdasarkan id. */
export function iconSvg(id, label = "", seed = "") {
  const b = BUILDERS[id];
  if (b) return b();
  return fallbackIcon(label || id, seed || id);
}

export function iconDataUrl(id, label = "", seed = "") {
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(iconSvg(id, label, seed))
  );
}

/** Glyph status bar (currentColor). */
export const STATUS_GLYPHS = {
  signal: () =>
    `<svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="6" width="3" height="6" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>`,
  wifi: () =>
    `<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><path d="M9 11.5 L6.2 8.2 A4.4 4.4 0 0 1 11.8 8.2 Z" fill="currentColor"/><path d="M3.6 5.4 A8 8 0 0 1 14.4 5.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M1 2.8 A11.6 11.6 0 0 1 17 2.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  battery: (level = 80, charging = false) =>
    `<svg viewBox="0 0 28 14" width="28" height="14" aria-hidden="true"><rect x="1" y="1.5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".5"/><rect x="2.8" y="3.3" width="${Math.max(2, (19.4 * Math.min(100, Math.max(0, level))) / 100)}" height="7.4" rx="2" fill="currentColor"/><path d="M25.6 5 v4 a2 2 0 0 0 0-4z" fill="currentColor" opacity=".5"/>${charging ? '<path d="M13 2.6 L9.6 8 H12.4 L11.6 11.4 L15 6 H12.2 Z" fill="#000" opacity=".8"/>' : ""}</svg>`,
};
