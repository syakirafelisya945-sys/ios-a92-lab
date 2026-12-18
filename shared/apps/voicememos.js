import { clearNode, h, injectStyle } from "../ui.js";
import { formatDateShort } from "../logic/clock.js";

const CSS = `
.app-voicememos { position:relative; height:100%; display:flex; flex-direction:column; box-sizing:border-box; padding-top:calc(var(--status-h,44px) + 4px); background:var(--bg,#f2f2f7); color:var(--fg,#000); }
.app-voicememos * { box-sizing:border-box; }
.app-voicememos .vm-head { flex:none; padding:6px 18px 2px; }
.app-voicememos .vm-head h1 { margin:0; font-size:34px; line-height:1.12; font-weight:700; letter-spacing:-.6px; }
.app-voicememos .vm-record-area { flex:none; display:flex; flex-direction:column; align-items:center; padding:2px 18px 12px; }
.app-voicememos .vm-wave { height:52px; display:flex; align-items:center; gap:3px; }
.app-voicememos .vm-bar { display:block; width:3px; min-height:4px; border-radius:2px; background:rgba(120,120,128,.38); }
.app-voicememos.recording .vm-wave .vm-bar { background:#ff3b30; opacity:.9; animation:vm-wave .68s ease-in-out infinite alternate; transform-origin:center; }
@keyframes vm-wave { from { transform:scaleY(.32); } to { transform:scaleY(1.12); } }
.app-voicememos .vm-timer { margin-top:2px; font-size:36px; font-weight:300; letter-spacing:.5px; line-height:1.15; font-variant-numeric:tabular-nums; }
.app-voicememos .vm-rec-label { margin-top:2px; height:16px; font-size:12px; color:var(--sub,rgba(60,60,67,.6)); }
.app-voicememos .vm-rec { margin-top:10px; width:72px; height:72px; border-radius:50%; border:none; background:#ff3b30; color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; box-shadow:0 4px 14px rgba(255,59,48,.32); }
.app-voicememos .vm-rec:active { filter:brightness(.9); }
.app-voicememos.recording .vm-rec { animation:vm-pulse 1.5s ease-out infinite; }
@keyframes vm-pulse { 0% { box-shadow:0 4px 14px rgba(255,59,48,.32), 0 0 0 0 rgba(255,59,48,.42); } 100% { box-shadow:0 4px 14px rgba(255,59,48,.32), 0 0 0 18px rgba(255,59,48,0); } }
.app-voicememos .vm-rec-mic { display:flex; align-items:center; justify-content:center; }
.app-voicememos .vm-rec-mic svg { width:30px; height:30px; display:block; }
.app-voicememos .vm-rec-stop { display:none; width:22px; height:22px; border-radius:5px; background:#fff; }
.app-voicememos.recording .vm-rec-mic { display:none; }
.app-voicememos.recording .vm-rec-stop { display:block; }
.app-voicememos .vm-section { flex:none; padding:0 27px 6px; font-size:12.5px; font-weight:600; text-transform:uppercase; letter-spacing:.4px; color:var(--sub,rgba(60,60,67,.6)); }
.app-voicememos .vm-list { flex:1; min-height:0; overflow-y:auto; padding:0 14px 44px; -webkit-overflow-scrolling:touch; }
.app-voicememos .vm-card { background:var(--card,#fff); border-radius:14px; overflow:hidden; }
.app-voicememos .vm-row { display:flex; align-items:center; gap:11px; padding:11px 13px; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); }
.app-voicememos .vm-row:last-child { border-bottom:none; }
.app-voicememos .vm-play { flex:none; width:38px; height:38px; border-radius:50%; border:none; background:rgba(0,122,255,.12); color:var(--accent,#007aff); display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-voicememos .vm-play:active { background:rgba(0,122,255,.22); }
.app-voicememos .vm-play svg { width:16px; height:16px; display:block; }
.app-voicememos .vm-info { flex:1; min-width:0; }
.app-voicememos .vm-name { font-size:15.5px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-voicememos .vm-meta { font-size:12px; color:var(--sub,rgba(60,60,67,.6)); margin-top:2px; font-variant-numeric:tabular-nums; }
.app-voicememos .vm-progress { height:3px; border-radius:2px; background:rgba(120,120,128,.22); margin-top:7px; overflow:hidden; }
.app-voicememos .vm-progress-fill { height:100%; width:0%; background:var(--accent,#007aff); border-radius:2px; transition:width .25s linear; }
.app-voicememos .vm-del { flex:none; width:32px; height:32px; border-radius:50%; border:none; background:transparent; color:var(--sub,rgba(60,60,67,.6)); display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-voicememos .vm-del:active { background:rgba(120,120,128,.16); color:#ff3b30; }
.app-voicememos .vm-del svg { width:18px; height:18px; display:block; }
.app-voicememos .vm-empty { text-align:center; color:var(--sub,rgba(60,60,67,.6)); font-size:14px; padding:36px 20px; }
`;

const SVG_MIC = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z"/><path d="M17.5 11a5.5 5.5 0 0 1-11 0H5a7 7 0 0 0 6 6.92V21H8v1.8h8V21h-3v-3.08A7 7 0 0 0 19 11z"/></svg>`;
const SVG_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>`;
const SVG_PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>`;
const SVG_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>`;

const WAVE = [
  18, 34, 54, 28, 66, 42, 24, 58, 82, 46, 30, 62, 44, 22, 54, 74, 38, 26, 60,
  86, 50, 32, 68, 42, 24, 56, 78, 46, 30, 64, 48, 22, 16,
];

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function clockLabel(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
}

export default {
  id: "voicememos",
  name: "Voice Memos",
  category: "Utilities",
  icon: "voicememos",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-voicememos", CSS);

    const root = h("div", {
      class: "app app-voicememos",
      "data-testid": "app-voicememos",
    });

    let seq = 0;
    const nextRecId = () => `vm_${Date.now().toString(36)}_${++seq}`;

    const dateDaysAgo = (days) => {
      const n = new Date();
      return formatDateShort(
        new Date(n.getFullYear(), n.getMonth(), n.getDate() - days),
      );
    };

    let recordings = ctx.storage.get("recordings", null);
    if (!Array.isArray(recordings)) {
      recordings = [
        {
          id: "vm_seed_1",
          name: "Ide podcast",
          date: dateDaysAgo(2),
          duration: 42,
        },
        {
          id: "vm_seed_2",
          name: "Catatan rapat",
          date: dateDaysAgo(4),
          duration: 95,
        },
      ];
      ctx.storage.set("recordings", recordings);
    }
    const save = () => ctx.storage.set("recordings", recordings);

    const nextRecordingName = () => {
      let max = 0;
      for (const rec of recordings) {
        const m = /^Rekaman (\d+)$/.exec(String(rec.name || ""));
        if (m) max = Math.max(max, Number(m[1]));
      }
      return `Rekaman ${max + 1}`;
    };

    // ---------- Header ----------
    root.appendChild(
      h("div", { class: "vm-head" }, h("h1", {}, "Voice Memos")),
    );

    // ---------- Record area ----------
    const wave = h("div", { class: "vm-wave" });
    WAVE.forEach((pct, i) => {
      wave.appendChild(
        h("span", {
          class: "vm-bar",
          style: {
            height: `${pct}%`,
            animationDelay: `${(i % 8) * 0.085}s`,
          },
        }),
      );
    });

    const timerEl = h(
      "div",
      { class: "vm-timer", "data-testid": "vm-timer" },
      "00:00",
    );
    const recLabel = h("div", { class: "vm-rec-label" }, "Tap to record");
    const recBtn = h(
      "button",
      {
        class: "vm-rec",
        type: "button",
        "data-testid": "vm-record",
        "aria-label": "Record",
        "aria-pressed": "false",
        onclick: () => toggleRecord(),
      },
      h("span", { class: "vm-rec-mic", html: SVG_MIC }),
      h("span", { class: "vm-rec-stop" }),
    );

    root.appendChild(
      h("div", { class: "vm-record-area" }, wave, timerEl, recLabel, recBtn),
    );

    // ---------- List ----------
    const listEl = h("div", { class: "vm-list" });
    const sectionTitle = h("div", { class: "vm-section" }, "Recordings");
    root.appendChild(sectionTitle);
    root.appendChild(listEl);

    const refs = new Map();
    const playback = { id: null, pos: 0, timer: null };

    const stopPlayTimer = () => {
      if (playback.timer !== null) {
        clearInterval(playback.timer);
        playback.timer = null;
      }
    };

    const resetPlayback = () => {
      stopPlayTimer();
      playback.id = null;
      playback.pos = 0;
    };

    const updateRow = (id) => {
      const ref = refs.get(id);
      if (!ref) return;
      const active = playback.id === id;
      const playing = active && playback.timer !== null;
      clearNode(ref.btn);
      ref.btn.appendChild(h("span", { html: playing ? SVG_PAUSE : SVG_PLAY }));
      ref.btn.setAttribute("aria-label", playing ? "Pause" : "Play");
      const dur = Math.max(1, Number(ref.rec.duration) || 0);
      const pos = active ? Math.min(playback.pos, dur) : 0;
      ref.fill.style.width = `${Math.min(100, (pos / dur) * 100)}%`;
      ref.meta.textContent =
        active && playback.pos > 0
          ? `${ref.rec.date} \u00b7 ${clockLabel(playback.pos)} / ${clockLabel(dur)}`
          : `${ref.rec.date} \u00b7 ${clockLabel(dur)}`;
    };

    const togglePlay = (rec) => {
      if (playback.id === rec.id && playback.timer !== null) {
        stopPlayTimer();
        updateRow(rec.id);
        return;
      }
      if (playback.id !== rec.id) {
        const prev = playback.id;
        stopPlayTimer();
        playback.id = rec.id;
        playback.pos = 0;
        if (prev) updateRow(prev);
      }
      const duration = Math.max(1, Number(rec.duration) || 0);
      playback.timer = setInterval(() => {
        playback.pos += 1;
        if (playback.pos >= duration) {
          stopPlayTimer();
          playback.id = null;
          playback.pos = 0;
          updateRow(rec.id);
          return;
        }
        updateRow(rec.id);
      }, 1000);
      updateRow(rec.id);
    };

    const deleteRec = (rec) => {
      resetPlayback();
      recordings = recordings.filter((r) => r.id !== rec.id);
      save();
      renderList();
      ctx.device.toast("Rekaman dihapus");
    };

    const renderList = () => {
      resetPlayback();
      refs.clear();
      clearNode(listEl);

      sectionTitle.textContent = recordings.length
        ? `Recordings \u00b7 ${recordings.length}`
        : "Recordings";

      if (!recordings.length) {
        listEl.appendChild(
          h(
            "div",
            { class: "vm-empty" },
            "No voice memos yet. Tap the red button to record.",
          ),
        );
        return;
      }

      const card = h("div", { class: "vm-card" });
      for (const rec of recordings) {
        const btn = h(
          "button",
          {
            class: "vm-play",
            type: "button",
            "data-testid": `vm-play-${rec.id}`,
            "aria-label": "Play",
            onclick: () => togglePlay(rec),
          },
          h("span", { html: SVG_PLAY }),
        );
        const meta = h(
          "div",
          { class: "vm-meta" },
          `${rec.date} \u00b7 ${clockLabel(rec.duration)}`,
        );
        const fill = h("div", { class: "vm-progress-fill" });
        const row = h(
          "div",
          { class: "vm-row", "data-testid": `vm-item-${rec.id}` },
          btn,
          h(
            "div",
            { class: "vm-info" },
            h("div", { class: "vm-name" }, rec.name),
            meta,
            h("div", { class: "vm-progress" }, fill),
          ),
          h(
            "button",
            {
              class: "vm-del",
              type: "button",
              "data-testid": `vm-delete-${rec.id}`,
              "aria-label": "Delete",
              onclick: () => deleteRec(rec),
            },
            h("span", { html: SVG_TRASH }),
          ),
        );
        refs.set(rec.id, { rec, row, btn, fill, meta });
        card.appendChild(row);
      }
      listEl.appendChild(card);
    };

    // ---------- Recording ----------
    let recording = false;
    let recordStarted = 0;
    let recTimer = null;

    const setRecordUI = () => {
      root.classList.toggle("recording", recording);
      recBtn.setAttribute("aria-pressed", recording ? "true" : "false");
      recBtn.setAttribute(
        "aria-label",
        recording ? "Stop recording" : "Record",
      );
      recLabel.textContent = recording ? "Recording..." : "Tap to record";
    };

    const stopRecording = () => {
      const elapsedMs = Date.now() - recordStarted;
      if (recTimer !== null) {
        clearInterval(recTimer);
        recTimer = null;
      }
      recording = false;
      setRecordUI();
      timerEl.textContent = "00:00";
      const duration = Math.max(1, Math.round(elapsedMs / 1000));
      const rec = {
        id: nextRecId(),
        name: nextRecordingName(),
        date: formatDateShort(new Date()),
        duration,
      };
      recordings.unshift(rec);
      save();
      renderList();
      ctx.device.toast("Rekaman disimpan");
    };

    const startRecording = () => {
      recording = true;
      recordStarted = Date.now();
      const prev = playback.id;
      resetPlayback();
      if (prev) updateRow(prev);
      setRecordUI();
      timerEl.textContent = "00:00";
      recTimer = setInterval(() => {
        timerEl.textContent = clockLabel((Date.now() - recordStarted) / 1000);
      }, 200);
    };

    const toggleRecord = () => {
      if (recording) stopRecording();
      else startRecording();
    };

    ctx.onDispose(() => {
      if (recTimer !== null) {
        clearInterval(recTimer);
        recTimer = null;
      }
      stopPlayTimer();
    });

    renderList();
    return root;
  },
};
