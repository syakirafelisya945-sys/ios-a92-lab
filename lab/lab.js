// Lab: dua panel (iPhone 11 referensi & OPPO A92 target) + parity harness.
import { createRuntime } from "../shared/runtime.js";
import { PROFILES } from "../shared/profiles.js";
import { createMemoryStorage } from "../shared/logic/store.js";

const $ = (sel, root = document) => root.querySelector(sel);

const stage = {
  iphone11: $("#stage-iphone11"),
  a92: $("#stage-a92"),
};

const runtimes = { iphone11: null, a92: null };

function mountPanel(profileId, { memory = false } = {}) {
  const old = runtimes[profileId];
  if (old) old.dispose();
  stage[profileId].replaceChildren();
  const rt = createRuntime({
    profileId,
    mountEl: stage[profileId],
    storage: memory ? createMemoryStorage() : undefined,
    namespace: memory ? `${profileId}:parity` : profileId,
  });
  runtimes[profileId] = rt;
  return rt;
}

function mountAll(opts) {
  mountPanel("iphone11", opts);
  mountPanel("a92", opts);
}

mountAll();

// ---------------------------------------------------------------- tampilan panel
const stageEl = $("#lab-stage");
const viewButtons = [...document.querySelectorAll(".lab-seg")];
function setView(view) {
  stageEl.classList.remove("view-iphone11", "view-a92");
  if (view !== "both") stageEl.classList.add(`view-${view}`);
  for (const b of viewButtons)
    b.classList.toggle("on", b.dataset.view === view);
}
for (const b of viewButtons)
  b.addEventListener("click", () => setView(b.dataset.view));

$("#reload-lab").addEventListener("click", () => {
  mountAll();
  resetParity();
});
$("#run-parity").addEventListener("click", runParity);

// ---------------------------------------------------------------- helpers skenario
const q = (rt, testid) => rt.el.querySelector(`[data-testid="${testid}"]`);
const click = (rt, testid) => {
  const el = q(rt, testid);
  if (!el) throw new Error(`Elemen ${testid} tidak ada`);
  el.click();
  return el;
};
const setInput = (rt, testid, value) => {
  const el = q(rt, testid);
  if (!el) throw new Error(`Input ${testid} tidak ada`);
  el.value = value;
  el.dispatchEvent(new window.Event("input", { bubbles: true }));
  return el;
};
const text = (rt, testid) => {
  const el = q(rt, testid);
  return el ? el.textContent.trim() : null;
};

// Skenario dijalankan identik di kedua panel; hasil `pick` dibandingkan.
const SCENARIO = [
  {
    name: "Buka kunci",
    act: (rt) => rt.unlock(),
    pick: (rt) => rt.getState().screen,
    expect: "home",
  },
  {
    name: "Buka Calculator",
    act: (rt) => rt.openApp("calculator"),
    pick: (rt) => rt.getState().activeApp,
    expect: "calculator",
  },
  {
    name: "Hitung 7 + 8 =",
    act: (rt) => {
      click(rt, "calc-7");
      click(rt, "calc-add");
      click(rt, "calc-8");
      click(rt, "calc-eq");
    },
    pick: (rt) => text(rt, "calc-display"),
    expect: "15",
  },
  {
    name: "Kembali ke Home",
    act: (rt) => rt.goHome(),
    pick: (rt) => `${rt.getState().screen}/page-${rt.getState().page}`,
    expect: "home/page-0",
  },
  {
    name: "Notes: buat catatan",
    act: (rt) => {
      rt.openApp("notes");
      click(rt, "notes-new");
      setInput(rt, "note-title", "Parity");
      setInput(rt, "note-body", "Sama di dua panel");
      click(rt, "note-back");
    },
    pick: (rt) => rt.el.querySelectorAll('[data-testid^="note-row-"]').length,
    expect: 3,
  },
  {
    name: "Reminders: tambah tugas",
    act: (rt) => {
      rt.openApp("reminders");
      setInput(rt, "rem-add-input", "Tugas parity");
      click(rt, "rem-add-btn");
    },
    pick: (rt) => rt.el.querySelectorAll('[data-testid^="rem-row-"]').length,
    expect: 4,
  },
  {
    name: "Control Center: Wi-Fi off",
    act: (rt) => {
      rt.goHome();
      rt.openControlCenter();
      click(rt, "cc-wifi");
    },
    pick: (rt) => `${rt.getState().overlay}:wifi=${rt.getSetting("wifi")}`,
    expect: "cc:wifi=false",
  },
  {
    name: "Notification Center",
    act: (rt) => {
      rt.closeOverlay();
      rt.openNotificationCenter();
    },
    pick: (rt) =>
      `${rt.getState().overlay}:items=${rt.el.querySelectorAll('[data-testid^="nc-item-"]').length}`,
    expect: "nc:items=2",
  },
  {
    name: 'Spotlight: cari "wea"',
    act: (rt) => {
      rt.openSpotlight();
      setInput(rt, "spotlight-input", "wea");
    },
    pick: (rt) => rt.el.querySelector(".spot-result")?.dataset.testid,
    expect: "spot-result-weather",
  },
  {
    name: "App Library",
    act: (rt) => {
      rt.closeOverlay();
      rt.openAppLibrary();
    },
    pick: (rt) => {
      const s = rt.getState();
      return s.page === s.homePages ? "library" : `page-${s.page}`;
    },
    expect: "library",
  },
  {
    name: "Music: play",
    act: (rt) => {
      rt.setPage(0);
      rt.music.play();
    },
    pick: (rt) => {
      const m = rt.music.getState();
      return `playing=${m.playing}:track=${m.index}`;
    },
    expect: "playing=true:track=0",
  },
  {
    name: "Music: pause",
    act: (rt) => rt.music.pause(),
    pick: (rt) => rt.music.getState().playing,
    expect: false,
  },
  {
    name: "Settings: ganti tema",
    act: (rt) => {
      rt.openApp("settings");
      click(rt, "settings-theme");
    },
    pick: (rt) => rt.getSetting("theme"),
    expect: "light",
  },
  {
    name: "Kunci layar",
    act: (rt) => rt.lock(),
    pick: (rt) =>
      `${rt.getState().locked}:${rt.el.querySelector('[data-testid="lock-screen"]').classList.contains("show")}`,
    expect: "true:true",
  },
];

function normalize(v) {
  return JSON.stringify(v);
}

function formatValue(v) {
  if (v === undefined) return "undefined";
  if (typeof v === "string") return v.length > 60 ? `${v.slice(0, 57)}…` : v;
  const s = JSON.stringify(v);
  return s && s.length > 60 ? `${s.slice(0, 57)}…` : String(s);
}

function stopMusic() {
  for (const rt of Object.values(runtimes)) rt.music.pause();
}

function runParity() {
  const btn = $("#run-parity");
  btn.disabled = true;
  // Panel parity memakai memori bersih supaya hasil deterministik.
  mountAll({ memory: true });
  const rows = [];
  let failed = 0;
  let skipped = 0;

  for (const step of SCENARIO) {
    let left;
    let right;
    let leftErr = null;
    let rightErr = null;
    try {
      step.act(runtimes.iphone11);
      left = step.pick(runtimes.iphone11);
    } catch (err) {
      leftErr = String(err && err.message ? err.message : err);
    }
    try {
      step.act(runtimes.a92);
      right = step.pick(runtimes.a92);
    } catch (err) {
      rightErr = String(err && err.message ? err.message : err);
    }

    const same = leftErr === rightErr && normalize(left) === normalize(right);
    const expected = step.expect;
    const expectsOk =
      expected === undefined
        ? true
        : leftErr === null &&
          rightErr === null &&
          normalize(left) === normalize(expected);
    let status = "pass";
    if (!same || !expectsOk) {
      status = "fail";
      failed += 1;
    } else if (leftErr) {
      status = "skip";
      skipped += 1;
    }
    rows.push({ step: step.name, left, right, leftErr, rightErr, status });
  }
  stopMusic();

  const summary = $("#parity-summary");
  const total = SCENARIO.length;
  if (failed === 0) {
    summary.textContent = `${total - skipped}/${total} lulus — dua panel identik`;
    summary.className = "parity-summary pass";
  } else {
    summary.textContent = `${total - failed}/${total} lulus — ${failed} gagal`;
    summary.className = "parity-summary fail";
  }

  const table = document.createElement("table");
  table.className = "parity-table";
  const thead = document.createElement("thead");
  thead.innerHTML =
    "<tr><th>Langkah</th><th>iPhone 11</th><th>OPPO A92</th><th>Status</th></tr>";
  table.appendChild(thead);
  const tbody = document.createElement("tbody");
  for (const row of rows) {
    const tr = document.createElement("tr");
    const cells = [
      ["step", row.step],
      ["val", row.leftErr ? `error: ${row.leftErr}` : formatValue(row.left)],
      ["val", row.rightErr ? `error: ${row.rightErr}` : formatValue(row.right)],
    ];
    for (const [cls, value] of cells) {
      const td = document.createElement("td");
      td.className = cls;
      td.textContent = value;
      tr.appendChild(td);
    }
    const st = document.createElement("td");
    st.innerHTML =
      row.status === "pass"
        ? '<span class="parity-status pass">✓ PASS</span>'
        : row.status === "skip"
          ? '<span class="parity-status skip">• SKIP</span>'
          : '<span class="parity-status fail">✕ FAIL</span>';
    tr.appendChild(st);
    tbody.appendChild(tr);
    if (row.status === "fail") {
      const detail = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 4;
      td.className = "parity-detail";
      td.textContent =
        row.leftErr || row.rightErr
          ? `Error: ${row.leftErr || row.rightErr}`
          : `Beda / tak sesuai harapan → kiri: ${formatValue(row.left)} | kanan: ${formatValue(row.right)}`;
      detail.appendChild(td);
      tbody.appendChild(detail);
    }
  }
  table.appendChild(tbody);
  $("#parity-body").replaceChildren(table);
  btn.disabled = false;
}

function resetParity() {
  $("#parity-summary").textContent = "Belum dijalankan";
  $("#parity-summary").className = "parity-summary";
  const body = $("#parity-body");
  body.replaceChildren();
  const p = document.createElement("p");
  p.className = "parity-empty";
  p.textContent = "Klik Jalankan Parity Test untuk membandingkan kedua panel.";
  body.appendChild(p);
}
