// Musik: daftar lagu fiktif sendiri + logika pemutar.

export const TRACKS = [
  {
    id: "t1",
    title: "Fajar di Kota",
    artist: "Mega Langit",
    album: "Langit Pertama",
    duration: 214,
    c1: "#ff6a88",
    c2: "#ff99ac",
    c3: "#5b247a",
  },
  {
    id: "t2",
    title: "Gelombang Sabtu",
    artist: "Awan Barat",
    album: "Dermaga",
    duration: 187,
    c1: "#36d1dc",
    c2: "#5b86e5",
    c3: "#0f2027",
  },
  {
    id: "t3",
    title: "Senja Neon",
    artist: "Kodam 37",
    album: "Nokturnal",
    duration: 242,
    c1: "#f7971e",
    c2: "#ffd200",
    c3: "#2c3e50",
  },
  {
    id: "t4",
    title: "Hujan Bulan Juni",
    artist: "Sekar Ayu",
    album: "Musim",
    duration: 198,
    c1: "#a18cd1",
    c2: "#fbc2eb",
    c3: "#1f1c2c",
  },
  {
    id: "t5",
    title: "Terminal Tiga",
    artist: "Akira Squad",
    album: "Lab Malam",
    duration: 226,
    c1: "#43cea2",
    c2: "#185a9d",
    c3: "#0b132b",
  },
  {
    id: "t6",
    title: "Pagi Tanpa Alarm",
    artist: "Langit Datar",
    album: "Rutinitas",
    duration: 205,
    c1: "#ee9ca7",
    c2: "#ffdde1",
    c3: "#3a1c71",
  },
];

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function createMusicState(index = 0) {
  return {
    index: ((index % TRACKS.length) + TRACKS.length) % TRACKS.length,
    progress: 0,
    playing: false,
  };
}

export function tickMusic(state, deltaSec) {
  if (!state.playing) return { ...state };
  let idx = state.index;
  let progress = state.progress + deltaSec;
  let guard = 0;
  while (progress >= TRACKS[idx].duration && guard++ < TRACKS.length + 2) {
    progress -= TRACKS[idx].duration;
    idx = (idx + 1) % TRACKS.length;
  }
  return { ...state, index: idx, progress: Math.max(0, progress) };
}

export function nextTrack(state) {
  return { ...state, index: (state.index + 1) % TRACKS.length, progress: 0 };
}

export function prevTrack(state) {
  if (state.progress > 3) return { ...state, progress: 0 };
  return {
    ...state,
    index: (state.index - 1 + TRACKS.length) % TRACKS.length,
    progress: 0,
  };
}

export function togglePlay(state) {
  return { ...state, playing: !state.playing };
}

export function progressRatio(state) {
  const dur = TRACKS[state.index].duration;
  return Math.min(1, Math.max(0, state.progress / dur));
}
