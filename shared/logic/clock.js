// Utilitas waktu & jam (format Indonesia).

export const DAYS_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];
export const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
export const DAYS_SHORT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function formatHM(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function formatHMS(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function formatDateLong(date = new Date()) {
  return `${DAYS_ID[date.getDay()]}, ${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateShort(date = new Date()) {
  return `${DAYS_SHORT_ID[date.getDay()]}, ${date.getDate()} ${MONTHS_SHORT_ID[date.getMonth()]}`;
}

export function formatDateNumeric(date = new Date()) {
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** Stopwatch: MM:SS.cc (menit bisa lebih dari 59). */
export function formatStopwatch(ms) {
  const total = Math.max(0, Math.floor(ms));
  const cs = Math.floor((total % 1000) / 10);
  const totalSec = Math.floor(total / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${pad2(min)}:${pad2(sec)}.${pad2(cs)}`;
}

/** Timer: MM:SS atau HH:MM:SS bila >= 1 jam (dibulatkan ke atas detik). */
export function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

export const WORLD_CLOCKS = [
  { city: "Jakarta", offset: 7 },
  { city: "Tokyo", offset: 9 },
  { city: "London", offset: 0 },
  { city: "New York", offset: -5 },
];

/** Jam kota pada zona offset jam UTC tertentu, dibaca lewat getter UTC. */
export function cityParts(epochMs, offsetHours) {
  const d = new Date(epochMs + offsetHours * 3600000);
  return {
    hours: d.getUTCHours(),
    minutes: d.getUTCMinutes(),
    seconds: d.getUTCSeconds(),
    day: d.getUTCDate(),
    month: d.getUTCMonth(),
    weekday: d.getUTCDay(),
  };
}

export function formatCityTime(epochMs, offsetHours) {
  const p = cityParts(epochMs, offsetHours);
  return `${pad2(p.hours)}:${pad2(p.minutes)}`;
}

export function cityDayLabel(epochMs, offsetHours, baseEpochMs = Date.now()) {
  const p = cityParts(epochMs, offsetHours);
  const base = cityParts(baseEpochMs, offsetHours);
  if (p.day === base.day && p.month === base.month) return "Hari ini";
  if (p.hours < base.hours) return "Besok";
  if (p.hours > base.hours) return "Kemarin";
  return "Hari ini";
}

/** Waktu alarm berikutnya (epoch ms). alarm: {hour, minute, enabled}. */
export function nextAlarmTime(alarm, from = new Date()) {
  if (!alarm || !alarm.enabled) return null;
  const d = new Date(from.getTime());
  d.setHours(alarm.hour, alarm.minute, 0, 0);
  if (d.getTime() <= from.getTime()) d.setDate(d.getDate() + 1);
  return d.getTime();
}

export function formatAlarmLabel(alarm) {
  return `${pad2(alarm.hour)}:${pad2(alarm.minute)}`;
}

/** Sisa waktu sampai alarm, mis. "7 jam 20 mnt" / "20 mnt". */
export function alarmCountdownLabel(alarm, from = new Date()) {
  const t = nextAlarmTime(alarm, from);
  if (t === null) return "";
  const diffMin = Math.ceil((t - from.getTime()) / 60000);
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (h > 0 && m > 0) return `${h} jam ${m} mnt`;
  if (h > 0) return `${h} jam`;
  return `${m} mnt`;
}
