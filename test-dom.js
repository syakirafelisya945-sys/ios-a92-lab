// Test DOM untuk runtime & semua app (happy-dom).
// Jalankan: node test-dom.js   (butuh: bun install)

import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { BUILTIN_APPS } from "./shared/apps/index.js";
import { createMemoryStorage } from "./shared/logic/store.js";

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

const domWindow = new Window({ url: "http://localhost/" });
const g = globalThis;
g.window = domWindow;
g.document = domWindow.document;
g.Node = domWindow.Node;
g.Element = domWindow.Element;
g.HTMLElement = domWindow.HTMLElement;
g.Event = domWindow.Event;
g.CustomEvent = domWindow.CustomEvent;
g.KeyboardEvent = domWindow.KeyboardEvent;
g.MouseEvent = domWindow.MouseEvent;
g.getComputedStyle = domWindow.getComputedStyle.bind(domWindow);

const { createRuntime } = await import("./shared/runtime.js");

let seq = 0;
const mount = (profileId = "a92") => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const rt = createRuntime({
    profileId,
    mountEl: host,
    storage: createMemoryStorage(),
    namespace: `test-${profileId}-${++seq}`,
  });
  return { rt, host };
};

const q = (rt, testid) => rt.el.querySelector(`[data-testid="${testid}"]`);
const click = (rt, testid) => {
  const el = q(rt, testid);
  assert.ok(el, `elemen ${testid} tidak ada`);
  el.click();
  return el;
};
const setInput = (rt, testid, value) => {
  const el = q(rt, testid);
  assert.ok(el, `input ${testid} tidak ada`);
  el.value = value;
  el.dispatchEvent(new domWindow.Event("input", { bubbles: true }));
  return el;
};

section("DOM runtime & app (happy-dom)");

const { rt, host } = mount("a92");

test("runtime: mount membuat device & home grid", () => {
  assert.ok(rt.el.classList.contains("device"));
  assert.ok(rt.el.querySelector(".device-screen"));
  assert.ok(rt.el.querySelectorAll(".home-app").length >= 4);
  assert.equal(rt.el.querySelectorAll(".dock .home-app").length, 4);
  assert.equal(rt.getState().screen, "lock");
});

test("runtime: buka kunci", () => {
  rt.unlock();
  assert.equal(rt.getState().locked, false);
  assert.equal(q(rt, "lock-screen").classList.contains("show"), false);
});

for (const app of BUILTIN_APPS) {
  test(`app mount: ${app.id}`, () => {
    rt.openApp(app.id);
    const screen = rt.el.querySelector(`[data-testid="app-screen-${app.id}"]`);
    assert.ok(screen, `app-screen ${app.id} tidak ada`);
    assert.ok(screen.children.length > 0, `${app.id}: root kosong`);
    assert.equal(
      rt.el.querySelector('[data-testid="app-crash"]'),
      null,
      `${app.id}: crash`,
    );
    assert.equal(rt.getState().activeApp, app.id);
    rt.goHome();
  });
}

test("calculator: 7 + 8 = 15", () => {
  rt.openApp("calculator");
  click(rt, "calc-7");
  click(rt, "calc-add");
  click(rt, "calc-8");
  click(rt, "calc-eq");
  assert.equal(q(rt, "calc-display").textContent, "15");
  rt.goHome();
});

test("clock: buka tab timer lewat options", () => {
  rt.openApp("clock", { tab: "timer" });
  assert.ok(q(rt, "timer-minutes"), "timer-minutes tidak ada");
  rt.goHome();
});

test("notes: buat catatan baru tersimpan", () => {
  rt.openApp("notes");
  const before = rt.el.querySelectorAll('[data-testid^="note-row-"]').length;
  click(rt, "notes-new");
  setInput(rt, "note-title", "Catatan Uji");
  setInput(rt, "note-body", "Isi catatan uji");
  click(rt, "note-back");
  assert.equal(
    rt.el.querySelectorAll('[data-testid^="note-row-"]').length,
    before + 1,
  );
  rt.goHome();
});

test("reminders: tambah item", () => {
  rt.openApp("reminders");
  const before = rt.el.querySelectorAll('[data-testid^="rem-row-"]').length;
  setInput(rt, "rem-add-input", "Tugas Uji");
  click(rt, "rem-add-btn");
  assert.equal(
    rt.el.querySelectorAll('[data-testid^="rem-row-"]').length,
    before + 1,
  );
  rt.goHome();
});

test("calendar: pindah bulan", () => {
  rt.openApp("calendar");
  const before = q(rt, "cal-month")?.textContent;
  click(rt, "cal-next");
  const after = q(rt, "cal-month")?.textContent;
  assert.ok(
    before && after && before !== after,
    `bulan tidak berubah: ${before} -> ${after}`,
  );
  rt.goHome();
});

test("weather: ganti kota", () => {
  rt.openApp("weather");
  const before = q(rt, "weather-city")?.textContent;
  click(rt, "weather-city");
  const after = q(rt, "weather-city")?.textContent;
  assert.ok(
    before && after && before !== after,
    `kota tidak berubah: ${before} -> ${after}`,
  );
  rt.goHome();
});

test("photos: buka viewer & tutup", () => {
  rt.openApp("photos");
  const first = rt.el.querySelector('[data-testid^="photo-item-"]');
  assert.ok(first, "tidak ada foto");
  first.click();
  click(rt, "photo-close");
  rt.goHome();
});

test("camera: shutter menambah foto", () => {
  rt.openApp("photos");
  const before = rt.el.querySelectorAll('[data-testid^="photo-item-"]').length;
  rt.goHome();
  rt.openApp("camera");
  click(rt, "camera-shutter");
  assert.ok(q(rt, "camera-thumb"), "thumbnail tidak ada");
  rt.goHome();
  rt.openApp("photos");
  assert.equal(
    rt.el.querySelectorAll('[data-testid^="photo-item-"]').length,
    before + 1,
  );
  rt.goHome();
});

test("music: play/pause lewat runtime", () => {
  rt.openApp("music");
  click(rt, "music-play");
  assert.equal(rt.music.getState().playing, true);
  click(rt, "music-play");
  assert.equal(rt.music.getState().playing, false);
  rt.goHome();
});

test("messages: kirim pesan", () => {
  rt.openApp("messages");
  const conv = rt.el.querySelector('[data-testid^="conversation-"]');
  assert.ok(conv, "tidak ada percakapan");
  conv.click();
  const before = rt.el.querySelectorAll("[class*='bubble']").length;
  setInput(rt, "msg-input", "Halo dari test");
  click(rt, "msg-send");
  const after = rt.el.querySelectorAll("[class*='bubble']").length;
  assert.ok(after > before, "bubble pesan tidak bertambah");
  rt.goHome();
});

test("phone: keypad & panggilan mock", () => {
  rt.openApp("phone");
  click(rt, "phone-key-0");
  click(rt, "phone-key-8");
  click(rt, "phone-key-1");
  assert.ok((q(rt, "phone-number")?.textContent || "").includes("081"));
  click(rt, "phone-call");
  assert.ok(q(rt, "phone-end"), "overlay panggilan tidak muncul");
  click(rt, "phone-end");
  rt.goHome();
});

test("contacts: search", () => {
  rt.openApp("contacts");
  setInput(rt, "contacts-search", "Budi");
  assert.ok(rt.el.querySelectorAll('[data-testid^="contact-"]').length >= 1);
  rt.goHome();
});

test("settings: toggle tema", () => {
  rt.openApp("settings");
  const before = rt.getSetting("theme");
  click(rt, "settings-theme");
  assert.notEqual(rt.getSetting("theme"), before);
  rt.goHome();
});

test("safari: cari offline", () => {
  rt.openApp("safari");
  setInput(rt, "safari-url", "cuaca jakarta");
  click(rt, "safari-go");
  assert.ok(
    rt.el.querySelector('[data-testid^="safari-result-"]'),
    "hasil pencarian tidak muncul",
  );
  rt.goHome();
});

test("maps: pilih tempat menggeser pin", () => {
  rt.openApp("maps");
  const pin = q(rt, "maps-pin");
  const before = pin?.getAttribute("style") || "";
  const places = rt.el.querySelectorAll('[data-testid^="maps-place-"]');
  assert.ok(places.length >= 2, "tempat kurang dari 2");
  places[1].click();
  const after = q(rt, "maps-pin")?.getAttribute("style") || "";
  assert.notEqual(before, after);
  rt.goHome();
});

test("files: buat file baru", () => {
  rt.openApp("files");
  click(rt, "files-new");
  setInput(rt, "files-name", "uji.txt");
  click(rt, "files-create");
  assert.ok(
    [...rt.el.querySelectorAll('[data-testid^="files-item-"]')].some((el) =>
      el.textContent.includes("uji.txt"),
    ),
    "file uji.txt tidak muncul",
  );
  rt.goHome();
});

test("shortcuts: aksi ganti tema", () => {
  rt.openApp("shortcuts");
  const before = rt.getSetting("theme");
  click(rt, "shortcut-theme");
  assert.notEqual(rt.getSetting("theme"), before);
  rt.goHome();
});

test("tips: navigasi slide", () => {
  rt.openApp("tips");
  assert.ok(rt.el.querySelectorAll('[data-testid^="tips-dot-"]').length >= 2);
  click(rt, "tips-next");
  rt.goHome();
});

test("health: tambah langkah", () => {
  rt.openApp("health");
  const before = q(rt, "health-steps-value")?.textContent;
  click(rt, "health-steps");
  assert.notEqual(q(rt, "health-steps-value")?.textContent, before);
  rt.goHome();
});

test("compass: slider mengubah heading", () => {
  rt.openApp("compass");
  const slider = q(rt, "compass-slider");
  slider.value = "123";
  slider.dispatchEvent(new domWindow.Event("input", { bubbles: true }));
  assert.ok((q(rt, "compass-heading")?.textContent || "").includes("123"));
  rt.goHome();
});

test("journal: simpan entri baru", () => {
  rt.openApp("journal");
  click(rt, "journal-new");
  setInput(rt, "journal-title", "Hari Uji");
  setInput(rt, "journal-body", "Semua test hijau.");
  click(rt, "journal-save");
  assert.ok(rt.el.textContent.includes("Hari Uji"));
  rt.goHome();
});

test("translate: terjemahkan offline", () => {
  rt.openApp("translate");
  setInput(rt, "translate-input", "terima kasih");
  click(rt, "translate-go");
  assert.ok((q(rt, "translate-output")?.textContent || "").trim().length > 0);
  rt.goHome();
});

test("stocks: refresh harga", () => {
  rt.openApp("stocks");
  click(rt, "stocks-refresh");
  rt.goHome();
});

test("books: buka buku & ganti halaman", () => {
  rt.openApp("books");
  const book = rt.el.querySelector('[data-testid^="book-"]');
  assert.ok(book, "tidak ada buku");
  book.click();
  click(rt, "books-next");
  rt.goHome();
});

test("appstore: filter pencarian", () => {
  rt.openApp("appstore");
  setInput(rt, "appstore-search", "weather");
  assert.ok(
    rt.el.querySelector('[data-testid^="appstore-open-"]'),
    "hasil appstore kosong",
  );
  rt.goHome();
});

test("facetime: mulai & akhiri panggilan", () => {
  rt.openApp("facetime");
  const start = rt.el.querySelector('[data-testid^="facetime-start-"]');
  assert.ok(start, "tidak ada tombol mulai");
  start.click();
  click(rt, "facetime-end");
  rt.goHome();
});

test("voicememos: rekam lalu berhenti", () => {
  rt.openApp("voicememos");
  click(rt, "vm-record");
  click(rt, "vm-record");
  rt.goHome();
});

test("control center: toggle wifi & slider", () => {
  rt.openControlCenter();
  assert.equal(rt.getState().overlay, "cc");
  const before = rt.getSetting("wifi");
  click(rt, "cc-wifi");
  assert.notEqual(rt.getSetting("wifi"), before);
  const slider = q(rt, "cc-brightness");
  slider.value = "40";
  slider.dispatchEvent(new domWindow.Event("input", { bubbles: true }));
  assert.equal(rt.getSetting("brightness"), 40);
  click(rt, "cc-close");
  assert.equal(rt.getState().overlay, null);
});

test("notification center: tampil & clear", () => {
  rt.notify({ appId: "messages", title: "Tes", body: "Notifikasi uji" });
  rt.openNotificationCenter();
  assert.ok(rt.el.querySelectorAll('[data-testid^="nc-item-"]').length >= 1);
  click(rt, "nc-clear");
  assert.equal(rt.el.querySelectorAll('[data-testid^="nc-item-"]').length, 0);
  click(rt, "nc-close");
});

test("spotlight: cari app", () => {
  rt.openSpotlight();
  setInput(rt, "spotlight-input", "calc");
  const result = rt.el.querySelector('[data-testid="spot-result-calculator"]');
  assert.ok(result, "calculator tidak muncul di spotlight");
  result.click();
  assert.equal(rt.getState().activeApp, "calculator");
  rt.goHome();
});

test("app library: halaman & kategori", () => {
  rt.openAppLibrary();
  assert.equal(rt.getState().page, rt.getState().homePages);
  const groupBtn = rt.el.querySelector(".library-group-head");
  assert.ok(groupBtn, "tidak ada grup library");
  groupBtn.click();
  assert.equal(rt.getState().overlay, "library-cat");
  click(rt, "library-cat-back");
  rt.setPage(0);
});

test("app switcher: recents & tutup", () => {
  rt.openApp("calculator");
  rt.goHome();
  rt.openAppSwitcher();
  assert.equal(rt.getState().overlay, "switcher");
  assert.ok(
    rt.el.querySelector('[data-testid^="recent-card-"]'),
    "tidak ada kartu recents",
  );
  click(rt, "switcher-close");
});

test("jiggle mode: hide & unhide app", () => {
  rt.setJiggle(true);
  assert.equal(rt.getState().jiggle, true);
  assert.ok(q(rt, "hide-calculator"), "tombol minus tidak ada");
  click(rt, "hide-calculator");
  assert.ok(rt.getSetting("hidden").includes("calculator"));
  click(rt, "jiggle-done");
  assert.equal(rt.getState().jiggle, false);
  rt.unhideApp("calculator");
});

test("native app: preview di mode web", () => {
  const native = rt.getCatalog().find((a) => a.source === "native");
  assert.ok(native, "tidak ada app native di mock bridge");
  rt.openApp(native.id);
  assert.ok(q(rt, "native-preview"), "preview native tidak muncul");
  click(rt, "native-preview-close");
});

test("toast & banner notifikasi", () => {
  rt.toast("Pesan uji");
  assert.ok(q(rt, "toast"), "toast tidak muncul");
  rt.notify({ appId: "tips", title: "Judul", body: "Isi" });
  assert.ok(q(rt, "banner"), "banner tidak muncul");
});

await testAsync("sheet: aksi mengembalikan promise", async () => {
  const promise = rt.showSheet({
    title: "Hapus?",
    message: "Data akan hilang",
    actions: [
      { label: "Hapus", style: "destructive" },
      { label: "Batal", style: "cancel" },
    ],
  });
  assert.ok(q(rt, "sheet"));
  click(rt, "sheet-action-0");
  const result = await promise;
  assert.equal(result.label, "Hapus");
});

test("lock: kembali ke layar kunci lalu buka", () => {
  rt.lock();
  assert.equal(rt.getState().locked, true);
  assert.equal(q(rt, "lock-screen").classList.contains("show"), true);
  rt.unlock();
  assert.equal(rt.getState().locked, false);
});

test("profil iPhone 11: mount terpisah dengan dock berbeda", () => {
  const second = mount("iphone11");
  assert.ok(second.rt.el.classList.contains("device-iphone11"));
  assert.ok(second.rt.el.querySelector(".device-notch"));
  const dockIds = [...second.rt.el.querySelectorAll(".dock .home-app")].map(
    (el) => el.dataset.appId,
  );
  assert.deepEqual(dockIds, ["phone", "safari", "messages", "music"]);
  second.rt.dispose();
  assert.equal(second.host.querySelector(".device"), null);
});

test("runtime: dispose menghapus root", () => {
  rt.dispose();
  assert.equal(host.querySelector(".device"), null);
});

console.log(`\n${passed} lulus, ${failures.length} gagal`);
if (failures.length) {
  console.log("\nGagal:");
  for (const f of failures)
    console.log(
      ` - ${f.name}: ${f.err && f.err.message ? f.err.message : f.err}`,
    );
  process.exitCode = 1;
}
