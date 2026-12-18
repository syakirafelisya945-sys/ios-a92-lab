// Wallpaper buatan sendiri (gradien CSS), dipakai di home & lock screen.

export const WALLPAPERS = [
  {
    id: "dusk",
    name: "Senja",
    darkText: false,
    css:
      "radial-gradient(90% 65% at 18% 8%, rgba(255,157,108,.92) 0%, rgba(255,157,108,0) 56%)," +
      "radial-gradient(85% 60% at 88% 18%, rgba(192,106,255,.85) 0%, rgba(192,106,255,0) 62%)," +
      "radial-gradient(120% 90% at 50% 108%, rgba(39,84,255,.72) 0%, rgba(39,84,255,0) 62%)," +
      "linear-gradient(165deg, #0d0b24 0%, #16123c 45%, #070812 100%)",
  },
  {
    id: "aurora",
    name: "Aurora",
    darkText: false,
    css:
      "radial-gradient(80% 55% at 78% 6%, rgba(0,224,180,.75) 0%, rgba(0,224,180,0) 58%)," +
      "radial-gradient(90% 60% at 12% 22%, rgba(90,120,255,.8) 0%, rgba(90,120,255,0) 60%)," +
      "radial-gradient(100% 80% at 55% 100%, rgba(120,40,180,.75) 0%, rgba(120,40,180,0) 60%)," +
      "linear-gradient(170deg, #051220 0%, #0b2436 50%, #050a12 100%)",
  },
  {
    id: "pearl",
    name: "Mutiara",
    darkText: true,
    css:
      "radial-gradient(80% 60% at 20% 12%, rgba(255,214,230,.95) 0%, rgba(255,214,230,0) 60%)," +
      "radial-gradient(80% 65% at 82% 20%, rgba(189,214,255,.95) 0%, rgba(189,214,255,0) 62%)," +
      "radial-gradient(100% 75% at 50% 102%, rgba(196,181,253,.8) 0%, rgba(196,181,253,0) 62%)," +
      "linear-gradient(165deg, #fbf7f2 0%, #e7ecff 52%, #f6e3f0 100%)",
  },
  {
    id: "amber",
    name: "Nektar",
    darkText: true,
    css:
      "radial-gradient(85% 60% at 16% 12%, rgba(255,214,102,.95) 0%, rgba(255,214,102,0) 60%)," +
      "radial-gradient(80% 60% at 86% 22%, rgba(255,146,146,.85) 0%, rgba(255,146,146,0) 60%)," +
      "radial-gradient(110% 80% at 50% 104%, rgba(140,220,180,.8) 0%, rgba(140,220,180,0) 62%)," +
      "linear-gradient(165deg, #fff6e5 0%, #ffe7d1 52%, #f8e7f0 100%)",
  },
];

export function getWallpaper(id) {
  return WALLPAPERS.find((w) => w.id === id) || WALLPAPERS[0];
}

/** Gambar wallpaper ke canvas (untuk dikirim ke Android WallpaperManager). */
export function drawWallpaper(canvas, id, w = 1080, h = 2400) {
  const wp = getWallpaper(id);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  // Latar dasar sesuai wallpaper
  const base = {
    dusk: ["#0d0b24", "#16123c", "#070812"],
    aurora: ["#051220", "#0b2436", "#050a12"],
    pearl: ["#fbf7f2", "#e7ecff", "#f6e3f0"],
    amber: ["#fff6e5", "#ffe7d1", "#f8e7f0"],
  }[wp.id] || ["#0d0b24", "#16123c", "#070812"];
  const g = ctx.createLinearGradient(0, 0, w * 0.25, h);
  g.addColorStop(0, base[0]);
  g.addColorStop(0.5, base[1]);
  g.addColorStop(1, base[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const blobs =
    {
      dusk: [
        [w * 0.18, h * 0.08, w * 0.75, "rgba(255,157,108,.92)"],
        [w * 0.88, h * 0.18, w * 0.7, "rgba(192,106,255,.85)"],
        [w * 0.5, h * 1.08, w * 0.95, "rgba(39,84,255,.72)"],
      ],
      aurora: [
        [w * 0.78, h * 0.06, w * 0.66, "rgba(0,224,180,.75)"],
        [w * 0.12, h * 0.22, w * 0.75, "rgba(90,120,255,.8)"],
        [w * 0.55, h * 1.0, w * 0.85, "rgba(120,40,180,.75)"],
      ],
      pearl: [
        [w * 0.2, h * 0.12, w * 0.68, "rgba(255,214,230,.95)"],
        [w * 0.82, h * 0.2, w * 0.68, "rgba(189,214,255,.95)"],
        [w * 0.5, h * 1.02, w * 0.82, "rgba(196,181,253,.8)"],
      ],
      amber: [
        [w * 0.16, h * 0.12, w * 0.7, "rgba(255,214,102,.95)"],
        [w * 0.86, h * 0.22, w * 0.66, "rgba(255,146,146,.85)"],
        [w * 0.5, h * 1.04, w * 0.88, "rgba(140,220,180,.8)"],
      ],
    }[wp.id] || [];

  for (const [x, y, r, color] of blobs) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, color);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }
  return canvas;
}
