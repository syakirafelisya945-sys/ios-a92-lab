// Kalender: matriks bulan + penyimpanan agenda.

import { DAYS_ID, MONTHS_ID, pad2 } from "./clock.js";

/** Matriks minggu (Minggu pertama) untuk bulan tertentu. month: 0..11. */
export function monthMatrix(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function formatMonthYear(year, month) {
  return `${MONTHS_ID[month]} ${year}`;
}

export function dateKey(year, month, day) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

export function dateKeyFromDate(d = new Date()) {
  return dateKey(d.getFullYear(), d.getMonth(), d.getDate());
}

export function parseDateKey(key) {
  const [y, m, d] = String(key).split("-").map(Number);
  return { year: y, month: m - 1, day: d };
}

export function longDateLabel(key) {
  const { year, month, day } = parseDateKey(key);
  const d = new Date(year, month, day);
  return `${DAYS_ID[d.getDay()]}, ${day} ${MONTHS_ID[month]} ${year}`;
}

export function dayEvents(events, key) {
  return events
    .filter((e) => e.date === key)
    .sort((a, b) => String(a.start).localeCompare(String(b.start)));
}

export const EVENTS_SEED = [
  {
    id: "ev_1",
    date: null,
    title: "Rapat Akira Squad",
    start: "10:00",
    note: "Review lab iOS A92",
  },
  {
    id: "ev_2",
    date: null,
    title: "Tes APK di OPPO A92",
    start: "15:30",
    note: "Checklist parity",
  },
];

export function createCalendarStore(
  store,
  { todayKey, idGen, seed = EVENTS_SEED } = {},
) {
  let counter = 0;
  const nextId = idGen || (() => `ev_${++counter}`);
  let events = store.get("events", null);
  if (!Array.isArray(events)) {
    events = seed.map((e) => ({
      id: e.id || nextId(),
      date: e.date || todayKey,
      title: e.title,
      start: e.start || "09:00",
      note: e.note || "",
    }));
    store.set("events", events);
  }
  const save = () => store.set("events", events);
  const byDate = (key) => dayEvents(events, key).map((e) => ({ ...e }));
  return {
    all() {
      return events.map((e) => ({ ...e }));
    },
    byDate,
    countFor(key) {
      return events.filter((e) => e.date === key).length;
    },
    add({ date, title, start = "09:00", note = "" }) {
      const t = String(title ?? "").trim();
      if (!t || !date) return null;
      const ev = { id: nextId(), date, title: t, start, note };
      events.push(ev);
      save();
      return { ...ev };
    },
    remove(id) {
      const before = events.length;
      events = events.filter((e) => e.id !== id);
      if (events.length !== before) {
        save();
        return true;
      }
      return false;
    },
  };
}
