// Penyimpanan kecil berbasis Web Storage / memori. Semua nilai JSON.

export function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    key(i) {
      return Array.from(map.keys())[i] ?? null;
    },
    get length() {
      return map.size;
    },
    dump() {
      return Object.fromEntries(map);
    },
  };
}

export function createStore(storage, prefix = "") {
  const full = (k) => prefix + k;
  return {
    get(key, fallback = null) {
      try {
        const raw = storage.getItem(full(key));
        if (raw === null || raw === undefined) return fallback;
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        storage.setItem(full(key), JSON.stringify(value));
      } catch {
        /* kuota penuh / private mode: abaikan */
      }
      return value;
    },
    remove(key) {
      try {
        storage.removeItem(full(key));
      } catch {
        /* abaikan */
      }
    },
  };
}

export function uid(prefix, counter) {
  return `${prefix}_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}_${counter ?? 0}`;
}

/** Deret id deterministik untuk pengujian. */
export function makeIdGen(prefix = "id") {
  let n = 0;
  return () => `${prefix}_${++n}`;
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** PRNG mulberry32 — deterministik dari angka seed. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
