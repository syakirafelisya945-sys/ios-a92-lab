// Cuaca deterministik (offline): data per kota & per hari dari PRNG ber-seed.

import { hashString, mulberry32 } from "./store.js";
import { DAYS_SHORT_ID } from "./clock.js";

export const CITIES = [
  { id: "jakarta", name: "Jakarta", base: 30 },
  { id: "bandung", name: "Bandung", base: 23 },
  { id: "tokyo", name: "Tokyo", base: 16 },
];

export const CONDITIONS = {
  sun: { label: "Cerah", icon: "sun" },
  partly: { label: "Sebagian Berawan", icon: "partly" },
  cloud: { label: "Berawan", icon: "cloud" },
  rain: { label: "Hujan", icon: "rain" },
  storm: { label: "Hujan Petir", icon: "storm" },
};

const ORDER = ["sun", "partly", "cloud", "rain", "storm"];

function pick(rand, weights) {
  const r = rand();
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (r < acc) return ORDER[i];
  }
  return ORDER[ORDER.length - 1];
}

export function dayOfYear(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  return Math.floor(
    (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
      start) /
      86400000,
  );
}

export function getCity(id) {
  return CITIES.find((c) => c.id === id) || CITIES[0];
}

/** Cuaca untuk kota pada hari tertentu (deterministik). */
export function getWeather(cityId, date = new Date()) {
  const city = getCity(cityId);
  const doy = dayOfYear(date);
  const seed = hashString(`${city.id}:${date.getUTCFullYear()}:${doy}`);
  const rand = mulberry32(seed);
  const weights =
    city.id === "tokyo"
      ? [0.32, 0.28, 0.2, 0.15, 0.05]
      : [0.2, 0.3, 0.22, 0.2, 0.08];
  const condKey = pick(rand, weights);
  const swing = Math.floor(rand() * 5) - 2;
  const current = city.base + swing + Math.floor(rand() * 3);
  const hi = current + 2 + Math.floor(rand() * 3);
  const lo = current - 2 - Math.floor(rand() * 3);

  const hourly = [];
  for (let h = 0; h < 24; h++) {
    const r = mulberry32(seed ^ (h * 2654435761));
    const frac = Math.sin(((h - 5) / 24) * Math.PI * 2); // puncak siang, terendah dini hari
    const temp = Math.round(city.base + frac * 4 + (r() * 2 - 1));
    const c = r() < 0.7 ? condKey : ORDER[Math.floor(r() * 4)];
    hourly.push({ hour: h, temp, cond: c });
  }

  const daily = [];
  const baseDate = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  for (let i = 0; i < 10; i++) {
    const d = new Date(baseDate.getTime() + i * 86400000);
    const r = mulberry32(
      hashString(`${city.id}:daily:${d.getUTCFullYear()}:${dayOfYear(d)}`),
    );
    const c = pick(r, weights);
    const t = city.base + Math.floor(r() * 5) - 2;
    daily.push({
      key: d.toISOString().slice(0, 10),
      day:
        i === 0
          ? "Hari ini"
          : DAYS_SHORT_ID[
              new Date(d.getTime() + 12 * 3600000).getUTCDay() === 0
                ? 0
                : (d.getUTCDay() + 1) % 7
            ],
      weekday: d.getUTCDay(),
      hi: t + 3 + Math.floor(r() * 2),
      lo: t - 3 - Math.floor(r() * 2),
      cond: c,
    });
  }
  // Hari ini memakai kondisi utama supaya konsisten dengan kartu besar.
  daily[0].cond = condKey;

  return {
    city,
    condition: condKey,
    conditionLabel: CONDITIONS[condKey].label,
    current,
    hi,
    lo,
    hourly,
    daily,
  };
}
