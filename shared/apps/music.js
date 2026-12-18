import { h, injectStyle } from "../ui.js";
import { TRACKS, formatTime } from "../logic/music.js";

const SVG_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';

const ART_PATTERNS = [
  `${SVG_OPEN}<circle cx="64" cy="34" r="19" fill="#fff" opacity=".3"/><circle cx="64" cy="34" r="31" fill="none" stroke="#fff" stroke-width="1.6" opacity=".28"/><circle cx="64" cy="34" r="43" fill="none" stroke="#fff" stroke-width="1.2" opacity=".16"/><path d="M0 72 Q22 62 44 72 T88 70 T100 70 V100 H0 Z" fill="#150627" opacity=".32"/><path d="M0 82 Q26 74 52 82 T100 80 V100 H0 Z" fill="#10051f" opacity=".36"/></svg>`,
  `${SVG_OPEN}<circle cx="26" cy="26" r="11" fill="#fff" opacity=".5"/><path d="M0 54 Q18 40 36 54 T72 54 T108 54 V100 H0 Z" fill="#fff" opacity=".2"/><path d="M0 68 Q18 54 36 68 T72 68 T108 68 V100 H0 Z" fill="#fff" opacity=".17"/><path d="M0 82 Q18 68 36 82 T72 82 T108 82 V100 H0 Z" fill="#0a1520" opacity=".32"/></svg>`,
  `${SVG_OPEN}<circle cx="50" cy="44" r="22" fill="#fff" opacity=".28"/><circle cx="50" cy="44" r="34" fill="none" stroke="#fff" stroke-width="1.6" opacity=".18"/><g stroke="#fff" stroke-width="1.4" opacity=".3" stroke-linecap="round"><path d="M10 62h80M16 72h68M24 82h52M34 92h32"/></g><rect x="0" y="96" width="100" height="4" fill="#141414" opacity=".35"/></svg>`,
  `${SVG_OPEN}<circle cx="66" cy="28" r="14" fill="#fff" opacity=".32"/><g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".42"><path d="M22 46l-4 12M38 40l-4 12M54 46l-4 12M70 40l-4 12M86 46l-4 12"/><path d="M30 66l-4 12M46 60l-4 12M62 66l-4 12M78 60l-4 12"/></g><path d="M0 84 Q25 76 50 84 T100 84 V100 H0 Z" fill="#0a0a20" opacity=".35"/></svg>`,
  `${SVG_OPEN}<g fill="none" stroke="#fff" stroke-width="1.6" opacity=".38"><rect x="16" y="16" width="68" height="68" rx="8"/><path d="M16 36h68M16 56h68M16 76h68M36 16v68M56 16v68"/></g><rect x="36" y="38" width="18" height="16" fill="#fff" opacity=".38"/><circle cx="67" cy="67" r="9" fill="#fff" opacity=".5"/></svg>`,
  `${SVG_OPEN}<circle cx="34" cy="64" r="20" fill="#fff" opacity=".24"/><circle cx="68" cy="36" r="15" fill="#fff" opacity=".34"/><circle cx="76" cy="70" r="10" fill="#fff" opacity=".2"/><path d="M0 76 Q24 60 48 76 T100 72 V100 H0 Z" fill="#2a0d1c" opacity=".32"/><g fill="#fff" opacity=".55"><circle cx="22" cy="22" r="1.6"/><circle cx="50" cy="16" r="1.2"/><circle cx="84" cy="18" r="1.4"/></g></svg>`,
];

const PLAY_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.52.85l11.2-6.8a1 1 0 0 0 0-1.7L9.52 4.35A1 1 0 0 0 8 5.2z"/></svg>`;
const PAUSE_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.4"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.4"/></svg>`;
const PREV_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5.5" width="2.4" height="13" rx="1.2"/><path d="M19 6.4v11.2a1 1 0 0 1-1.55.83l-8.3-5.6a1 1 0 0 1 0-1.66l8.3-5.6A1 1 0 0 1 19 6.4z"/></svg>`;
const NEXT_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="16.6" y="5.5" width="2.4" height="13" rx="1.2"/><path d="M5 6.4v11.2a1 1 0 0 0 1.55.83l8.3-5.6a1 1 0 0 0 0-1.66l-8.3-5.6A1 1 0 0 0 5 6.4z"/></svg>`;

const CSS = `
.app-music, .app-music * { box-sizing:border-box; }
.app-music { height:100%; overflow-y:auto; -webkit-overflow-scrolling:touch; color:#fff; background:linear-gradient(180deg,#2a1638 0%,#160f22 32%,#07060b 64%,#000 100%); padding:calc(var(--status-h) + 10px) 20px 40px; }
.app-music .mu-wrap { max-width:440px; margin:0 auto; }
.app-music .mu-eyebrow { text-align:center; font-size:11px; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:rgba(235,235,245,.55); }
.app-music .mu-art-wrap { display:flex; justify-content:center; padding:10px 0 18px; }
.app-music .mu-art { position:relative; width:min(72vw,290px); aspect-ratio:1/1; border-radius:22px; overflow:hidden; background:#1c1c1e center/cover no-repeat; box-shadow:0 24px 50px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08) inset; transition:transform .35s ease; }
.app-music .mu-art.playing { animation:muBreath 4.5s ease-in-out infinite; }
@keyframes muBreath { 0%,100% { transform:scale(1); } 50% { transform:scale(1.018); } }
.app-music .mu-art-pattern { position:absolute; inset:0; display:block; }
.app-music .mu-art-pattern svg { width:100%; height:100%; display:block; }
.app-music .mu-art::after { content:""; position:absolute; inset:0; background:linear-gradient(150deg,rgba(255,255,255,.2),rgba(255,255,255,0) 42%,rgba(0,0,0,.22)); pointer-events:none; }
.app-music .mu-title { font-size:23px; font-weight:700; letter-spacing:-.015em; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-music .mu-artist { margin-top:4px; font-size:18px; font-weight:500; text-align:center; color:#ff6b81; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-music .mu-album { margin-top:2px; font-size:13.5px; text-align:center; color:rgba(235,235,245,.55); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-music .mu-progress { position:relative; margin-top:20px; height:26px; display:flex; align-items:center; cursor:pointer; touch-action:none; -webkit-tap-highlight-color:transparent; outline:none; }
.app-music .mu-rail { position:relative; width:100%; height:5px; border-radius:999px; background:rgba(255,255,255,.22); }
.app-music .mu-fill { position:absolute; left:0; top:0; bottom:0; width:0%; border-radius:999px; background:linear-gradient(90deg,#ff5f6d,#ffb56b); }
.app-music .mu-knob { position:absolute; top:50%; left:0%; width:14px; height:14px; border-radius:50%; background:#fff; transform:translate(-50%,-50%); box-shadow:0 1px 6px rgba(0,0,0,.5); pointer-events:none; transition:transform .12s ease; }
.app-music .mu-progress.dragging .mu-knob, .app-music .mu-progress:active .mu-knob { transform:translate(-50%,-50%) scale(1.3); }
.app-music .mu-progress:focus-visible .mu-rail { box-shadow:0 0 0 3px rgba(255,255,255,.25); }
.app-music .mu-times { display:flex; justify-content:space-between; margin-top:2px; font-size:12px; font-weight:500; color:rgba(235,235,245,.6); font-variant-numeric:tabular-nums; letter-spacing:.02em; }
.app-music .mu-controls { display:flex; align-items:center; justify-content:center; gap:34px; padding:14px 0 4px; }
.app-music .mu-ctrl { border:none; background:transparent; color:#fff; padding:0; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:transform .1s ease,opacity .12s ease; }
.app-music .mu-ctrl:active { transform:scale(.9); opacity:.85; }
.app-music .mu-ctrl svg { display:block; width:32px; height:32px; }
.app-music .mu-play { width:68px; height:68px; border-radius:50%; background:#fff; color:#0b0b0d; box-shadow:0 8px 22px rgba(0,0,0,.4); }
.app-music .mu-play svg { width:30px; height:30px; }
.app-music .mu-library { margin-top:22px; }
.app-music .mu-lib-head { display:flex; align-items:baseline; justify-content:space-between; padding:0 4px 8px; }
.app-music .mu-lib-title { font-size:20px; font-weight:700; letter-spacing:-.01em; }
.app-music .mu-lib-count { font-size:12.5px; color:rgba(235,235,245,.55); }
.app-music .mu-tracks { border-radius:16px; overflow:hidden; background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.08); }
.app-music .mu-track { width:100%; display:grid; grid-template-columns:40px minmax(0,1fr) auto; align-items:center; gap:12px; padding:9px 12px; border:none; border-top:1px solid rgba(255,255,255,.07); background:transparent; color:#fff; font:inherit; text-align:left; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:background .12s ease; }
.app-music .mu-track:first-child { border-top:none; }
.app-music .mu-track:active { background:rgba(255,255,255,.11); }
.app-music .mu-track.active { background:rgba(255,255,255,.09); }
.app-music .mu-track-art { width:40px; height:40px; border-radius:8px; display:block; box-shadow:0 0 0 1px rgba(255,255,255,.1) inset; }
.app-music .mu-track-main { min-width:0; display:flex; flex-direction:column; gap:2px; }
.app-music .mu-track-title { font-size:15px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-music .mu-track.active .mu-track-title { color:#ff7989; }
.app-music .mu-track-sub { font-size:12.5px; color:rgba(235,235,245,.58); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-music .mu-track-dur { font-size:12.5px; color:rgba(235,235,245,.55); font-variant-numeric:tabular-nums; display:flex; align-items:center; gap:8px; }
.app-music .mu-eq { display:none; align-items:flex-end; gap:2px; height:12px; }
.app-music .mu-track.active .mu-eq { display:inline-flex; }
.app-music .mu-eq i { display:block; width:2.5px; height:35%; border-radius:1px; background:#ff7989; }
.app-music .mu-eq.anim i { animation:muEq .9s ease-in-out infinite; }
.app-music .mu-eq i:nth-child(2) { animation-delay:.15s; }
.app-music .mu-eq i:nth-child(3) { animation-delay:.3s; }
@keyframes muEq { 0%,100% { height:30%; } 50% { height:100%; } }
`;

export default {
  id: "music",
  name: "Music",
  category: "Entertainment",
  icon: "music",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-music", CSS);

    const player = ctx.device.music;
    let current = player.getState();
    let dragging = false;
    let dragRatio = 0;
    let artIndex = -1;
    let playingShown = null;
    let unsub = null;
    let disposed = false;

    const artPattern = h("span", {
      class: "mu-art-pattern",
      "aria-hidden": "true",
    });
    const art = h("div", { class: "mu-art" }, artPattern);
    const titleEl = h("div", {
      class: "mu-title",
      "data-testid": "music-title",
    });
    const artistEl = h("div", {
      class: "mu-artist",
      "data-testid": "music-artist",
    });
    const albumEl = h("div", {
      class: "mu-album",
      "data-testid": "music-album",
    });

    const fillEl = h("span", { class: "mu-fill" });
    const knobEl = h("span", { class: "mu-knob" });
    const bar = h(
      "div",
      {
        class: "mu-progress",
        "data-testid": "music-progress",
        role: "slider",
        tabindex: "0",
        "aria-label": "Playback position",
        "aria-valuemin": "0",
        "aria-valuemax": "100",
        "aria-valuenow": "0",
        onpointerdown: onPointerDown,
        onclick: onBarClick,
        onkeydown: onBarKey,
      },
      h("span", { class: "mu-rail" }, fillEl, knobEl),
    );
    const elapsedEl = h(
      "span",
      { class: "mu-elapsed", "data-testid": "music-elapsed" },
      "0:00",
    );
    const durationEl = h(
      "span",
      { class: "mu-duration", "data-testid": "music-duration" },
      "0:00",
    );

    const prevBtn = h("button", {
      type: "button",
      class: "mu-ctrl mu-prev",
      "data-testid": "music-prev",
      "aria-label": "Previous track",
      html: PREV_SVG,
      onclick: () => {
        player.prev();
        render(player.getState());
      },
    });
    const playBtn = h("button", {
      type: "button",
      class: "mu-ctrl mu-play",
      "data-testid": "music-play",
      "aria-label": "Play",
      onclick: () => {
        player.toggle();
        render(player.getState());
      },
    });
    const nextBtn = h("button", {
      type: "button",
      class: "mu-ctrl mu-next",
      "data-testid": "music-next",
      "aria-label": "Next track",
      html: NEXT_SVG,
      onclick: () => {
        player.next();
        render(player.getState());
      },
    });

    const trackRows = TRACKS.map((t, i) => {
      const eq = h(
        "span",
        { class: "mu-eq", "aria-hidden": "true" },
        h("i"),
        h("i"),
        h("i"),
      );
      const el = h(
        "button",
        {
          type: "button",
          class: "mu-track",
          "data-testid": `music-track-${t.id}`,
          "aria-label": `${t.title} by ${t.artist}`,
          onclick: () => selectTrack(i),
        },
        h("span", {
          class: "mu-track-art",
          style: `background: linear-gradient(150deg, ${t.c1} 0%, ${t.c2} 55%, ${t.c3} 100%);`,
        }),
        h(
          "span",
          { class: "mu-track-main" },
          h("span", { class: "mu-track-title" }, t.title),
          h("span", { class: "mu-track-sub" }, `${t.artist} · ${t.album}`),
        ),
        h("span", { class: "mu-track-dur" }, eq, formatTime(t.duration)),
      );
      return { el, eq };
    });

    const root = h(
      "div",
      { class: "app app-music" },
      h(
        "div",
        { class: "mu-wrap" },
        h("div", { class: "mu-eyebrow" }, "Now Playing"),
        h("div", { class: "mu-art-wrap" }, art),
        titleEl,
        artistEl,
        albumEl,
        bar,
        h("div", { class: "mu-times" }, elapsedEl, durationEl),
        h("div", { class: "mu-controls" }, prevBtn, playBtn, nextBtn),
        h(
          "div",
          { class: "mu-library" },
          h(
            "div",
            { class: "mu-lib-head" },
            h("span", { class: "mu-lib-title" }, "Library"),
            h("span", { class: "mu-lib-count" }, `${TRACKS.length} Songs`),
          ),
          h(
            "div",
            { class: "mu-tracks", role: "list" },
            trackRows.map((r) => r.el),
          ),
        ),
      ),
    );

    function safeIndex(state) {
      const n = TRACKS.length;
      const raw = Math.floor(Number(state && state.index) || 0);
      return ((raw % n) + n) % n;
    }

    function updateProgress(ratio, elapsedSec, dur) {
      const r = Math.max(0, Math.min(1, Number(ratio) || 0));
      const pct = `${(r * 100).toFixed(2)}%`;
      fillEl.style.width = pct;
      knobEl.style.left = pct;
      elapsedEl.textContent = formatTime(elapsedSec);
      durationEl.textContent = formatTime(dur);
      bar.setAttribute("aria-valuenow", String(Math.round(r * 100)));
      bar.setAttribute(
        "aria-valuetext",
        `${formatTime(elapsedSec)} of ${formatTime(dur)}`,
      );
    }

    function render(state) {
      if (!state) state = player.getState();
      if (!state) return;
      current = state;
      const idx = safeIndex(state);
      const track = TRACKS[idx];

      if (artIndex !== idx) {
        artIndex = idx;
        art.style.cssText = `background: linear-gradient(150deg, ${track.c1} 0%, ${track.c2} 52%, ${track.c3} 100%);`;
        artPattern.innerHTML = ART_PATTERNS[idx % ART_PATTERNS.length];
        titleEl.textContent = track.title;
        artistEl.textContent = track.artist;
        albumEl.textContent = track.album;
      }

      const dur = track.duration;
      if (!dragging) {
        const progress = Math.max(
          0,
          Math.min(dur, Number(state.progress) || 0),
        );
        updateProgress(dur > 0 ? progress / dur : 0, progress, dur);
      }

      const playing = !!state.playing;
      if (playing !== playingShown) {
        playingShown = playing;
        playBtn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
        playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
        art.classList.toggle("playing", playing);
      }

      trackRows.forEach((row, i) => {
        const active = i === idx;
        row.el.classList.toggle("active", active);
        if (active) row.el.setAttribute("aria-current", "true");
        else row.el.removeAttribute("aria-current");
        row.eq.classList.toggle("anim", active && playing);
      });
    }

    function ratioFromEvent(e) {
      const rect = bar.getBoundingClientRect();
      if (!rect || rect.width <= 0) return 0;
      const clientX = Number.isFinite(e && e.clientX) ? e.clientX : 0;
      return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    }

    function onPointerDown(e) {
      if (e && e.button !== undefined && e.button !== 0) return;
      dragging = true;
      dragRatio = ratioFromEvent(e);
      bar.classList.add("dragging");
      const track = TRACKS[safeIndex(current)];
      updateProgress(dragRatio, dragRatio * track.duration, track.duration);
      if (bar.setPointerCapture && e && e.pointerId !== undefined) {
        try {
          bar.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      if (e && typeof e.preventDefault === "function") e.preventDefault();
    }

    function onPointerMove(e) {
      if (!dragging) return;
      dragRatio = ratioFromEvent(e);
      const track = TRACKS[safeIndex(current)];
      updateProgress(dragRatio, dragRatio * track.duration, track.duration);
    }

    function onPointerUp(e) {
      if (!dragging) return;
      if (e && e.type !== "pointercancel") dragRatio = ratioFromEvent(e);
      dragging = false;
      bar.classList.remove("dragging");
      seekTo(dragRatio);
    }

    function onBarClick(e) {
      seekTo(ratioFromEvent(e));
    }

    function onBarKey(e) {
      const track = TRACKS[safeIndex(current)];
      const dur = track.duration;
      const st = player.getState() || current;
      const base =
        dur > 0
          ? Math.max(0, Math.min(1, (Number(st.progress) || 0) / dur))
          : 0;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekTo(base - 0.05);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seekTo(base + 0.05);
      } else if (e.key === "Home") {
        e.preventDefault();
        seekTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        seekTo(1);
      }
    }

    function seekTo(ratio) {
      const r = Math.max(0, Math.min(1, Number(ratio) || 0));
      if (typeof player.seek === "function") player.seek(r);
      render(player.getState());
    }

    function selectTrack(target) {
      const n = TRACKS.length;
      const st = player.getState() || current;
      const curIdx = safeIndex(st);
      if (typeof player.select === "function") {
        player.select(target);
      } else if (target !== curIdx) {
        const steps = (target - curIdx + n) % n;
        for (let i = 0; i < steps; i++) player.next();
      }
      const now = player.getState() || current;
      if (!now.playing && typeof player.play === "function") player.play();
      render(player.getState());
    }

    const win = typeof window !== "undefined" ? window : null;
    if (win && typeof win.addEventListener === "function") {
      win.addEventListener("pointermove", onPointerMove);
      win.addEventListener("pointerup", onPointerUp);
      win.addEventListener("pointercancel", onPointerUp);
    }

    function handleChange(state) {
      if (disposed) return;
      render(state);
    }
    if (typeof player.onChange === "function") {
      const ret = player.onChange(handleChange);
      if (typeof ret === "function") unsub = ret;
      else if (ret && typeof ret.unsubscribe === "function")
        unsub = () => ret.unsubscribe();
    }

    ctx.onDispose(() => {
      disposed = true;
      if (win && typeof win.removeEventListener === "function") {
        win.removeEventListener("pointermove", onPointerMove);
        win.removeEventListener("pointerup", onPointerUp);
        win.removeEventListener("pointercancel", onPointerUp);
      }
      if (typeof unsub === "function") unsub();
      else if (typeof player.offChange === "function")
        player.offChange(handleChange);
    });

    render(player.getState());
    return root;
  },
};
