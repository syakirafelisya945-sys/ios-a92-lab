// Test suite ios-a92-lab: logika murni + smoke test DOM (happy-dom) untuk runtime & 29 app.
// Jalankan: node test.js   (butuh: bun install untuk happy-dom)

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const APPS_DIR = join(ROOT, "shared", "apps");

let passed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failures.push({ name, err });
    console.log(`  ✗ ${name}\n      ${err && err.message ? err.message : err}`);
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failures.push({ name, err });
    console.log(`  ✗ ${name}\n      ${err && err.message ? err.message : err}`);
  }
}

function section(title) {
  console.log(`\n${title}`);
}

// ============================================================ 1. logika murni
section("Logic modules");

const store = await import("./shared/logic/store.js");
const calc = await import("./shared/logic/calc.js");
const clock = await import("./shared/logic/clock.js");
const grid = await import("./shared/logic/grid.js");
const musicLogic = await import("./shared/logic/music.js");
const notesLogic = await import("./shared/logic/notes.js");
const remindersLogic = await import("./shared/logic/reminders.js");
const calendarLogic = await import("./shared/logic/calendar.js");
const weatherLogic = await import("./shared/logic/weather.js");
const messagesLogic = await import("./shared/logic/messages.js");
const photosLogic = await import("./shared/logic/photos.js");
const deviceState = await import("./shared/logic/device-state.js");
const icons = await import("./shared/icons.js");

test("store: set/get JSON + fallback", () => {
  const mem = store.createMemoryStorage();
  const s = store.createStore(mem, "p:");
  s.set("k", { a: 1 });
  assert.deepEqual(s.get("k"), { a: 1 });
  assert.equal(s.get("missing", "def"), "def");
  s.remove("k");
  assert.equal(s.get("k"), null);
});

test("store: data rusak tidak melempar", () => {
  const mem = store.createMemoryStorage({ x: "{bukan json" });
  const s = store.createStore(mem);
  assert.equal(s.get("x", 42), 42);
});

test("calc: 7 + 8 = 15", () => {
  const c = new calc.CalcEngine();
  c.digit("7").operator("+").digit("8").equals();
  assert.equal(c.display, "15");
});

test("calc: berantai 2 + 3 × 4 = 20 (kalkulator klasik)", () => {
  const c = new calc.CalcEngine();
  c.digit("2").operator("+").digit("3").operator("×").digit("4").equals();
  assert.equal(c.display, "20");
});

test("calc: pembagian nol → Error lalu pulih", () => {
  const c = new calc.CalcEngine();
  c.digit("5").operator("÷").digit("0").equals();
  assert.equal(c.display, "Error");
  c.digit("3");
  assert.equal(c.display, "3");
});

test("calc: desimal, persen, backspace", () => {
  const c = new calc.CalcEngine();
  c.digit("1").dot().digit("5");
  assert.equal(c.display, "1.5");
  c.backspace();
  assert.equal(c.display, "1.");
  c.clear().digit("2").digit("0").digit("0").percent();
  assert.equal(c.display, "2");
});

test("calc: format angka besar", () => {
  assert.equal(calc.formatCalc(1234567890123), "1.23457e12");
  assert.equal(calc.formatCalc(0.0000000001), "1e-10");
});

test("clock: format dasar", () => {
  const d = new Date(2026, 11, 18, 9, 5, 7);
  assert.equal(clock.formatHM(d), "09:05");
  assert.equal(clock.formatHMS(d), "09:05:07");
  assert.equal(clock.formatStopwatch(65010), "01:05.01");
  assert.equal(clock.formatCountdown(65000), "01:05");
  assert.equal(clock.formatCountdown(3600000), "01:00:00");
});

test("clock: alarm berikutnya", () => {
  const from = new Date(2026, 11, 18, 6, 0, 0);
  const next = clock.nextAlarmTime({ hour: 7, minute: 0, enabled: true }, from);
  assert.equal(new Date(next).getHours(), 7);
  assert.equal(
    clock.nextAlarmTime({ hour: 7, minute: 0, enabled: false }, from),
    null,
  );
});

test("grid: paginasi, dock, filter, library", () => {
  const apps = Array.from({ length: 30 }, (_, i) => ({
    id: `a${i}`,
    name: `App ${i}`,
    category: i % 2 ? "Utilities" : "Productivity",
  }));
  const pages = grid.paginate(apps, 24);
  assert.equal(pages.length, 2);
  assert.equal(pages[0].length, 24);
  const dock = grid.dockApps(apps, ["a1", "a2"]);
  assert.equal(dock.length, 4);
  assert.equal(dock[0].id, "a1");
  const rest = grid.gridApps(apps, { dockIds: ["a1"], hidden: ["a3"] });
  assert.ok(!rest.some((a) => a.id === "a1" || a.id === "a3"));
  assert.equal(grid.filterApps(apps, "app 2")[0].id, "a2");
  assert.deepEqual(grid.filterApps(apps, ""), []);
  const groups = grid.groupLibrary(apps);
  assert.ok(groups.length >= 2);
});

test("music: tick, next, prev, toggle", () => {
  let s = musicLogic.createMusicState(0);
  s = musicLogic.togglePlay(s);
  assert.equal(s.playing, true);
  s = musicLogic.tickMusic(s, 10);
  assert.equal(s.progress, 10);
  s = musicLogic.tickMusic(s, musicLogic.TRACKS[0].duration);
  assert.equal(s.index, 1);
  s = musicLogic.nextTrack(s);
  assert.equal(s.index, 2);
  s = musicLogic.prevTrack({ ...s, progress: 0 });
  assert.equal(s.index, 1);
});

test("notes store: CRUD + search", () => {
  const s = notesLogic.createNotesStore(
    store.createStore(store.createMemoryStorage()),
    {
      seed: [{ title: "Belanja", body: "susu" }],
    },
  );
  assert.equal(s.list().length, 1);
  const n = s.create({ title: "Rapat", body: "jam 10" });
  assert.equal(s.search("rapat").length, 1);
  s.update(n.id, { body: "jam 11" });
  assert.equal(s.get(n.id).body, "jam 11");
  assert.equal(s.remove(n.id), true);
  assert.equal(s.remove("nope"), false);
  assert.equal(
    notesLogic.noteTitle({ title: "", body: "\n  Halo dunia" }),
    "Halo dunia",
  );
});

test("reminders store", () => {
  const s = remindersLogic.createRemindersStore(
    store.createStore(store.createMemoryStorage()),
    {
      seed: [{ text: "a" }, { text: "b", done: true }],
    },
  );
  assert.equal(s.remaining(), 1);
  const it = s.add("c");
  assert.equal(s.remaining(), 2);
  s.toggle(it.id);
  assert.equal(s.remaining(), 1);
  s.clearDone();
  assert.equal(s.list().length, 1);
});

test("calendar: matriks bulan & event", () => {
  const feb = calendarLogic.monthMatrix(2024, 1);
  assert.equal(feb.flat().filter(Boolean).length, 29);
  assert.ok(feb.every((w) => w.length === 7));
  const s = calendarLogic.createCalendarStore(
    store.createStore(store.createMemoryStorage()),
    {
      todayKey: "2026-12-18",
    },
  );
  assert.equal(s.byDate("2026-12-18").length, 2);
  s.add({ date: "2026-12-18", title: "Tes", start: "08:00" });
  assert.equal(s.countFor("2026-12-18"), 3);
});

test("weather: deterministik per hari", () => {
  const d = new Date(2026, 11, 18, 10, 0, 0);
  const a = weatherLogic.getWeather("jakarta", d);
  const b = weatherLogic.getWeather("jakarta", d);
  assert.equal(a.current, b.current);
  assert.equal(a.condition, b.condition);
  assert.equal(a.hourly.length, 24);
  assert.equal(a.daily.length, 10);
  const other = weatherLogic.getWeather("tokyo", d);
  assert.notEqual(other.city.id, a.city.id);
});

test("messages store: kirim & terima", () => {
  const s = messagesLogic.createMessagesStore(
    store.createStore(store.createMemoryStorage()),
  );
  const conv = s.list()[0];
  const sent = s.send(conv.id, "Halo");
  assert.equal(sent.from, "me");
  const recv = s.receive(conv.id, "Hai");
  assert.equal(recv.from, "them");
  assert.equal(s.lastMessage(conv.id).text, "Hai");
  assert.equal(s.send(conv.id, "   "), null);
});

test("photos store: tambah & hapus", () => {
  const s = photosLogic.createPhotosStore(
    store.createStore(store.createMemoryStorage()),
  );
  const before = s.all().length;
  const p = s.add({ title: "Tes" });
  assert.equal(s.all().length, before + 1);
  assert.equal(s.remove(p.id), true);
  assert.equal(s.all().length, before);
});

test("device-state: normalisasi & konversi kecerahan", () => {
  const s = deviceState.normalizeSettings({
    theme: "light",
    brightness: 999,
    hidden: ["a", "a", 3],
  });
  assert.equal(s.theme, "light");
  assert.equal(s.brightness, 100);
  assert.deepEqual(s.hidden, ["a"]);
  assert.equal(deviceState.dimOpacity(82), 0);
  assert.ok(deviceState.dimOpacity(8) > 0);
  assert.equal(deviceState.brightnessToAndroid(100), 255);
  assert.equal(deviceState.androidToBrightness(255), 100);
});

test("icons: id ikon inti tersedia", () => {
  for (const id of [
    "phone",
    "messages",
    "safari",
    "music",
    "camera",
    "photos",
    "calculator",
    "clock",
    "notes",
    "weather",
    "settings",
    "calendar",
  ]) {
    assert.ok(icons.KNOWN_ICON_IDS.includes(id), `ikon ${id} tidak ada`);
    assert.ok(
      icons.iconSvg(id, "X", id).startsWith("<svg"),
      `svg ${id} tidak valid`,
    );
  }
  assert.ok(icons.STATUS_GLYPHS.battery(50).includes("svg"));
});

// ============================================================ 2. registry app
section("App registry");

const registry = await import("./shared/apps/index.js");

test("29 app bawaan dengan id unik", () => {
  const ids = registry.BUILTIN_APPS.map((a) => a.id);
  assert.equal(ids.length, 29);
  assert.equal(new Set(ids).size, 29);
});

test("setiap ikon app bawaan dikenal", () => {
  for (const app of registry.BUILTIN_APPS) {
    assert.ok(
      icons.KNOWN_ICON_IDS.includes(app.icon),
      `ikon ${app.icon} (${app.id}) tidak ada`,
    );
  }
});

test("metadata lengkap & mount fungsi", () => {
  for (const app of registry.BUILTIN_APPS) {
    assert.ok(app.id, "id kosong");
    assert.ok(app.name, `${app.id}: name kosong`);
    assert.ok(app.category, `${app.id}: category kosong`);
    assert.ok(app.icon, `${app.id}: icon kosong`);
    assert.ok(
      ["dark", "light"].includes(app.appearance),
      `${app.id}: appearance`,
    );
    assert.equal(typeof app.mount, "function", `${app.id}: mount bukan fungsi`);
  }
});

test("semua file app terdaftar di registry", () => {
  const files = readdirSync(APPS_DIR)
    .filter((f) => f.endsWith(".js") && f !== "index.js")
    .map((f) => f.replace(/\.js$/, ""));
  const ids = new Set(registry.BUILTIN_APPS.map((a) => a.id));
  for (const file of files) {
    assert.ok(ids.has(file), `${file}.js tidak ada di index.js`);
  }
});

test("setiap app memakai injectStyle dengan CSS ber-scope .app-", () => {
  for (const app of registry.BUILTIN_APPS) {
    const src = readFileSync(join(APPS_DIR, `${app.id}.js`), "utf8");
    assert.ok(
      src.includes("injectStyle"),
      `${app.id}: tidak memanggil injectStyle`,
    );
    assert.ok(src.includes(".app-"), `${app.id}: CSS tidak di-scope .app-`);
  }
});

// ============================================================ ringkasan
console.log(`\n${passed} lulus, ${failures.length} gagal`);
if (failures.length) {
  console.log("\nGagal:");
  for (const f of failures)
    console.log(
      ` - ${f.name}: ${f.err && f.err.message ? f.err.message : f.err}`,
    );
  process.exitCode = 1;
}
