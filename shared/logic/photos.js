// Foto: koleksi contoh (gradien buatan sendiri) + hasil jepretan kamera.

export const SAMPLE_PHOTOS = [
  {
    id: "p1",
    title: "Senja Pantai",
    date: "16 Des",
    c1: "#ff9966",
    c2: "#ff5e62",
    c3: "#2b1055",
    motif: "sun",
  },
  {
    id: "p2",
    title: "Bukit Hijau",
    date: "15 Des",
    c1: "#56ab2f",
    c2: "#a8e063",
    c3: "#0f3d2e",
    motif: "hills",
  },
  {
    id: "p3",
    title: "Langit Biru",
    date: "14 Des",
    c1: "#2193b0",
    c2: "#6dd5ed",
    c3: "#0b3d91",
    motif: "clouds",
  },
  {
    id: "p4",
    title: "Kota Malam",
    date: "13 Des",
    c1: "#141e30",
    c2: "#243b55",
    c3: "#ffb347",
    motif: "city",
  },
  {
    id: "p5",
    title: "Bunga Merah",
    date: "12 Des",
    c1: "#ee9ca7",
    c2: "#ffdde1",
    c3: "#b31241",
    motif: "bloom",
  },
  {
    id: "p6",
    title: "Gunung Ungu",
    date: "11 Des",
    c1: "#7f5a83",
    c2: "#a1887f",
    c3: "#1a1a40",
    motif: "peak",
  },
  {
    id: "p7",
    title: "Ombak Pagi",
    date: "10 Des",
    c1: "#00c6ff",
    c2: "#0072ff",
    c3: "#003366",
    motif: "wave",
  },
  {
    id: "p8",
    title: "Hutan Kabut",
    date: "09 Des",
    c1: "#134e5e",
    c2: "#71b280",
    c3: "#0b1f1a",
    motif: "hills",
  },
  {
    id: "p9",
    title: "Lampion",
    date: "08 Des",
    c1: "#f12711",
    c2: "#f5af19",
    c3: "#2b0b0b",
    motif: "sun",
  },
  {
    id: "p10",
    title: "Salju Tokyo",
    date: "07 Des",
    c1: "#e0eafc",
    c2: "#cfdef3",
    c3: "#4b6cb7",
    motif: "clouds",
  },
  {
    id: "p11",
    title: "Padang Gurun",
    date: "06 Des",
    c1: "#f2994a",
    c2: "#f2c94c",
    c3: "#5c3d1e",
    motif: "peak",
  },
  {
    id: "p12",
    title: "Bintang Jatuh",
    date: "05 Des",
    c1: "#0f2027",
    c2: "#203a43",
    c3: "#f7b733",
    motif: "city",
  },
];

/** deskriptor gradien untuk dirender jadi CSS/SVG di UI. */
export function photoStyle(photo) {
  return `background: linear-gradient(160deg, ${photo.c1} 0%, ${photo.c2} 48%, ${photo.c3} 100%);`;
}

export function createPhotosStore(
  store,
  { now = () => new Date(), idGen } = {},
) {
  let counter = 0;
  const nextId = idGen || (() => `cap_${now().getTime()}_${++counter}`);
  let captured = store.get("captured", null);
  if (!Array.isArray(captured)) {
    captured = [];
    store.set("captured", captured);
  }
  const save = () => store.set("captured", captured);
  return {
    all() {
      return [
        ...captured.map((p) => ({ ...p })),
        ...SAMPLE_PHOTOS.map((p) => ({ ...p })),
      ];
    },
    captured() {
      return captured.map((p) => ({ ...p }));
    },
    add(photo) {
      const coll = [
        ["#ff9966", "#ff5e62", "#2b1055"],
        ["#56ab2f", "#a8e063", "#0f3d2e"],
        ["#2193b0", "#6dd5ed", "#0b3d91"],
        ["#ee9ca7", "#ffdde1", "#b31241"],
        ["#7f5a83", "#a1887f", "#1a1a40"],
        ["#00c6ff", "#0072ff", "#003366"],
      ];
      const pick = coll[(captured.length + (photo?.seed || 0)) % coll.length];
      const d = now();
      const item = {
        id: nextId(),
        title: photo?.title || `Jepretan ${captured.length + 1}`,
        date: `${String(d.getDate()).padStart(2, "0")} ${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][d.getMonth()]}`,
        c1: photo?.c1 || pick[0],
        c2: photo?.c2 || pick[1],
        c3: photo?.c3 || pick[2],
        motif: photo?.motif || "peak",
      };
      captured.unshift(item);
      save();
      return { ...item };
    },
    remove(id) {
      const before = captured.length;
      captured = captured.filter((p) => p.id !== id);
      if (captured.length !== before) {
        save();
        return true;
      }
      return false;
    },
  };
}
