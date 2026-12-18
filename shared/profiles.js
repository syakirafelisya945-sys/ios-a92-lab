// Profil perangkat untuk lab: referensi iPhone 11 & target OPPO A92.

export const PROFILES = {
  iphone11: {
    id: "iphone11",
    name: "iPhone 11",
    subtitle: "iOS 18 · Referensi",
    osLabel: "iOS 18 (Web Reference)",
    model: "iPhone 11",
    width: 414,
    height: 896,
    dock: ["phone", "safari", "messages", "music"],
    defaultWallpaper: "dusk",
    statusHeight: 44,
    iconSize: 62,
    notch: true,
    safeLeft: 0,
    labels: { lockHint: "Geser ke atas untuk membuka", home: "Home" },
  },
  a92: {
    id: "a92",
    name: "OPPO A92",
    subtitle: "CPH2059 · Proyek A92",
    osLabel: "Android 11 (ColorOS)",
    model: "OPPO A92 (CPH2059)",
    width: 360,
    height: 800,
    dock: ["phone", "messages", "safari", "camera"],
    defaultWallpaper: "dusk",
    statusHeight: 28,
    iconSize: 60,
    notch: false,
    safeLeft: 30,
    labels: { lockHint: "Geser ke atas untuk membuka", home: "Home" },
  },
};

export function getProfile(id) {
  return PROFILES[id] || PROFILES.a92;
}
