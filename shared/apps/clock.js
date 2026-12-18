import { h, injectStyle, switchButton, clearNode } from "../ui.js";
import {
  WORLD_CLOCKS,
  cityParts,
  formatCityTime,
  formatDateLong,
  pad2,
  formatAlarmLabel,
  alarmCountdownLabel,
  formatStopwatch,
  formatCountdown,
} from "../logic/clock.js";

const CSS = `
.app-clock { height:100%; display:flex; flex-direction:column; background:var(--bg, #000); color:var(--fg, #fff); overflow:hidden; }
.app-clock .clock-pane { flex:1; min-height:0; overflow-y:auto; display:none; padding:calc(var(--status-h, 44px) + 8px) 18px 18px; }
.app-clock .clock-pane.on { display:block; }
.app-clock .clock-h1 { font-size:34px; font-weight:700; letter-spacing:-.6px; margin:4px 0 14px; }
.app-clock .clock-sub { color:var(--sub, #8e8e93); font-size:13px; margin:-8px 0 14px; }
.app-clock .clock-empty { color:var(--sub, #8e8e93); font-size:14px; padding:26px 0; text-align:center; }

.app-clock .wc-row { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; padding:15px 2px; border-bottom:.5px solid var(--sep, rgba(84,84,88,.65)); }
.app-clock .wc-row:last-child { border-bottom:none; }
.app-clock .wc-city { font-size:19px; font-weight:600; }
.app-clock .wc-day { font-size:12px; color:var(--sub, #8e8e93); margin-top:4px; }
.app-clock .wc-time { font-size:42px; font-weight:300; line-height:1; letter-spacing:-1px; font-variant-numeric:tabular-nums; white-space:nowrap; }
.app-clock .wc-sec { font-size:16px; color:var(--sub, #8e8e93); margin-left:2px; font-variant-numeric:tabular-nums; }

.app-clock .alarm-row { display:flex; align-items:center; gap:10px; padding:13px 0; border-bottom:.5px solid var(--sep, rgba(84,84,88,.65)); }
.app-clock .alarm-main { flex:1; min-width:0; }
.app-clock .alarm-time { font-size:38px; font-weight:300; line-height:1.05; letter-spacing:-1px; font-variant-numeric:tabular-nums; }
.app-clock .alarm-sub { font-size:12px; color:var(--sub, #8e8e93); margin-top:4px; }
.app-clock .alarm-del { flex:none; border:none; background:transparent; color:#ff453a; font:inherit; font-size:21px; width:28px; height:28px; line-height:1; padding:0; cursor:pointer; border-radius:50%; }
.app-clock .alarm-del:active { background:rgba(255,69,58,.18); }
.app-clock .alarm-add { display:flex; align-items:center; gap:10px; margin-top:18px; }
.app-clock .clock-time-input { flex:1; min-width:0; background:var(--card, #1c1c1e); color:var(--fg, #fff); border:none; border-radius:12px; padding:12px 14px; font:inherit; font-size:17px; outline:none; color-scheme:dark; }
.app-clock .clock-btn { flex:none; border:none; border-radius:12px; background:var(--accent, #0a84ff); color:#fff; font:inherit; font-size:15px; font-weight:600; padding:12px 16px; cursor:pointer; }
.app-clock .clock-btn:active { opacity:.75; }

.app-clock .ios-switch { position:relative; flex:none; width:51px; height:31px; padding:0; border:none; border-radius:16px; background:#39393d; cursor:pointer; transition:background .2s; }
.app-clock .ios-switch.on { background:#30d158; }
.app-clock .ios-switch .ios-switch-knob { position:absolute; top:2px; left:2px; width:27px; height:27px; border-radius:50%; background:#fff; box-shadow:0 2px 4px rgba(0,0,0,.3); transition:transform .2s; }
.app-clock .ios-switch.on .ios-switch-knob { transform:translateX(20px); }

.app-clock .sw-display { font-size:62px; font-weight:200; text-align:center; letter-spacing:-2px; font-variant-numeric:tabular-nums; margin:26px 0 24px; white-space:nowrap; }
.app-clock .sw-controls { display:flex; justify-content:center; gap:12px; margin-bottom:24px; }
.app-clock .sw-btn { min-width:88px; border:none; border-radius:999px; background:var(--card-2, #2c2c2e); color:var(--fg, #fff); font:inherit; font-size:16px; font-weight:500; padding:12px 16px; cursor:pointer; }
.app-clock .sw-btn:active { opacity:.75; }
.app-clock .sw-btn:disabled { opacity:.35; cursor:default; }
.app-clock .sw-btn.primary { background:#30d158; color:#fff; }
.app-clock .sw-btn.primary.stop { background:#ff453a; }
.app-clock .sw-laps { margin-top:2px; }
.app-clock .sw-lap { display:flex; justify-content:space-between; gap:12px; padding:11px 2px; border-bottom:.5px solid var(--sep, rgba(84,84,88,.65)); font-size:15px; font-variant-numeric:tabular-nums; }
.app-clock .sw-lap .lap-name { color:var(--sub, #8e8e93); }

.app-clock .timer-display { font-size:62px; font-weight:200; text-align:center; letter-spacing:-2px; font-variant-numeric:tabular-nums; margin:24px 0 18px; white-space:nowrap; }
.app-clock .timer-presets { display:flex; justify-content:center; gap:10px; margin-bottom:18px; }
.app-clock .timer-preset { border:.5px solid var(--sep, rgba(84,84,88,.65)); border-radius:999px; background:var(--card, #1c1c1e); color:var(--fg, #fff); font:inherit; font-size:14px; padding:9px 16px; cursor:pointer; }
.app-clock .timer-preset:active { opacity:.7; }
.app-clock .timer-preset:disabled { opacity:.4; }
.app-clock .timer-inputs { display:flex; gap:12px; margin-bottom:18px; }
.app-clock .timer-field { flex:1; display:flex; align-items:center; gap:8px; background:var(--card, #1c1c1e); border-radius:12px; padding:10px 14px; min-width:0; }
.app-clock .timer-field span { color:var(--sub, #8e8e93); font-size:13px; }
.app-clock .timer-field input { flex:1; min-width:0; width:100%; background:transparent; border:none; color:var(--fg, #fff); font:inherit; font-size:19px; font-variant-numeric:tabular-nums; outline:none; color-scheme:dark; }
.app-clock .timer-controls { display:flex; gap:12px; }
.app-clock .timer-controls .clock-btn { flex:1; padding:14px; font-size:17px; }
.app-clock .timer-controls .clock-btn.secondary { background:var(--card-2, #2c2c2e); color:var(--fg, #fff); }
.app-clock .timer-status { min-height:18px; margin-top:14px; text-align:center; color:var(--sub, #8e8e93); font-size:13px; }

.app-clock .clock-tabbar { flex:none; display:flex; padding:6px 6px calc(26px + env(safe-area-inset-bottom, 0px)); background:rgba(28,28,30,.96); border-top:.5px solid var(--sep, rgba(84,84,88,.65)); }
.app-clock .clock-tab { flex:1; border:none; background:transparent; color:var(--sub, #8e8e93); font:inherit; font-size:10.5px; font-weight:500; padding:6px 2px; border-radius:10px; cursor:pointer; }
.app-clock .clock-tab.on { color:var(--accent, #0a84ff); }
`;

const TABS = [
  { id: "world", label: "World Clock" },
  { id: "alarm", label: "Alarm" },
  { id: "stopwatch", label: "Stopwatch" },
  { id: "timer", label: "Timer" },
];

const SEED_ALARMS = [{ id: "alarm_1", hour: 7, minute: 0, enabled: true }];

function loadAlarms(ctx) {
  const saved = ctx.storage.get("alarms", null);
  if (Array.isArray(saved)) return saved;
  const seed = SEED_ALARMS.map((a) => ({ ...a }));
  ctx.storage.set("alarms", seed);
  return seed;
}

/** Label hari kota terhadap tanggal lokal perangkat. */
function cityDayDiff(nowMs, offsetHours) {
  const city = new Date(nowMs + offsetHours * 3600000);
  const local = new Date(nowMs);
  const cityKey = Date.UTC(
    city.getUTCFullYear(),
    city.getUTCMonth(),
    city.getUTCDate(),
  );
  const localKey = Date.UTC(
    local.getFullYear(),
    local.getMonth(),
    local.getDate(),
  );
  const diff = Math.round((cityKey - localKey) / 86400000);
  if (diff > 0) return "Besok";
  if (diff < 0) return "Kemarin";
  return "Hari ini";
}

function buildWorldPane() {
  const dateLabel = h(
    "div",
    { class: "clock-sub" },
    formatDateLong(new Date()),
  );
  const pane = h(
    "section",
    { class: "clock-pane", "data-testid": "clock-pane-world" },
    h("h1", { class: "clock-h1" }, "World Clock"),
    dateLabel,
  );
  const rows = [];
  for (const city of WORLD_CLOCKS) {
    const time = h("span", { class: "wc-time" });
    const sec = h("span", { class: "wc-sec" });
    const day = h("div", { class: "wc-day" });
    const testid = "world-" + city.city.toLowerCase().replace(/\s+/g, "-");
    pane.appendChild(
      h(
        "div",
        { class: "wc-row", "data-testid": testid },
        h("div", {}, h("div", { class: "wc-city" }, city.city), day),
        h("div", {}, time, sec),
      ),
    );
    rows.push({ city, time, sec, day });
  }
  const tick = (nowDate = new Date()) => {
    const now = nowDate.getTime();
    dateLabel.textContent = formatDateLong(nowDate);
    for (const row of rows) {
      const parts = cityParts(now, row.city.offset);
      row.time.textContent = formatCityTime(now, row.city.offset);
      row.sec.textContent = ":" + pad2(parts.seconds);
      row.day.textContent = cityDayDiff(now, row.city.offset);
    }
  };
  tick();
  return { el: pane, tick };
}

function buildAlarmPane(ctx) {
  let alarms = loadAlarms(ctx);
  let subs = new Map();
  const fired = new Set();

  const list = h("div", { class: "alarm-list" });
  const timeInput = h("input", {
    class: "clock-time-input",
    type: "time",
    value: "07:00",
    "data-testid": "alarm-time",
    "aria-label": "Alarm time",
  });
  const addBtn = h(
    "button",
    {
      class: "clock-btn",
      type: "button",
      "data-testid": "alarm-add",
      onclick: addAlarm,
    },
    "+ Add",
  );

  const pane = h(
    "section",
    { class: "clock-pane", "data-testid": "clock-pane-alarm" },
    h("h1", { class: "clock-h1" }, "Alarm"),
    h("div", { class: "clock-sub" }, "Active alarms will ring."),
    list,
    h("div", { class: "alarm-add" }, timeInput, addBtn),
  );

  const persist = () => ctx.storage.set("alarms", alarms);

  const updateSubs = (now) => {
    for (const alarm of alarms) {
      const sub = subs.get(alarm.id);
      if (!sub) continue;
      sub.textContent = alarm.enabled
        ? "On · " + alarmCountdownLabel(alarm, now)
        : "Off";
    }
  };

  const render = () => {
    clearNode(list);
    subs = new Map();
    if (!alarms.length) {
      list.appendChild(
        h(
          "div",
          { class: "clock-empty" },
          "No Alarms. Tap + Add to create one.",
        ),
      );
      return;
    }
    const sorted = [...alarms].sort(
      (a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute),
    );
    for (const alarm of sorted) {
      const sub = h("div", { class: "alarm-sub" });
      subs.set(alarm.id, sub);
      const sw = switchButton(
        alarm.enabled,
        (on) => {
          const item = alarms.find((x) => x.id === alarm.id);
          if (!item) return;
          item.enabled = on;
          persist();
          updateSubs(new Date());
        },
        {
          "data-testid": "alarm-toggle-" + alarm.id,
          "aria-label": "Alarm " + formatAlarmLabel(alarm),
        },
      );
      const del = h(
        "button",
        {
          class: "alarm-del",
          type: "button",
          "data-testid": "alarm-delete-" + alarm.id,
          "aria-label": "Delete alarm",
          onclick: () => {
            alarms = alarms.filter((x) => x.id !== alarm.id);
            persist();
            render();
          },
        },
        "×",
      );
      list.appendChild(
        h(
          "div",
          { class: "alarm-row" },
          h(
            "div",
            { class: "alarm-main" },
            h("div", { class: "alarm-time" }, formatAlarmLabel(alarm)),
            sub,
          ),
          sw,
          del,
        ),
      );
    }
    updateSubs(new Date());
  };

  function addAlarm() {
    const raw = String(timeInput.value || "");
    const [hourStr, minuteStr] = raw.split(":");
    const hour = Number(hourStr);
    const minute = Number(minuteStr);
    if (!raw || !Number.isFinite(hour) || !Number.isFinite(minute)) {
      ctx.device.toast("Pick an alarm time first");
      return;
    }
    alarms.push({
      id: "alarm_" + Date.now().toString(36),
      hour,
      minute,
      enabled: true,
    });
    persist();
    render();
    ctx.device.toast("Alarm " + formatAlarmLabel({ hour, minute }) + " added");
  }

  const tick = (nowDate = new Date()) => {
    updateSubs(nowDate);
    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      if (nowDate.getHours() !== alarm.hour) continue;
      if (nowDate.getMinutes() !== alarm.minute) continue;
      const key =
        alarm.id +
        "|" +
        nowDate.getFullYear() +
        "-" +
        nowDate.getMonth() +
        "-" +
        nowDate.getDate() +
        "-" +
        alarm.hour +
        ":" +
        alarm.minute;
      if (fired.has(key)) continue;
      fired.add(key);
      if (ctx.device && typeof ctx.device.notify === "function") {
        ctx.device.notify({
          appId: "clock",
          title: "Alarm",
          body: "Alarm " + formatAlarmLabel(alarm) + " berbunyi",
        });
      }
      if (ctx.device && typeof ctx.device.toast === "function") {
        ctx.device.toast("Alarm berbunyi");
      }
    }
  };

  render();
  return { el: pane, tick };
}

function buildStopwatchPane(ctx) {
  const display = h(
    "div",
    { class: "sw-display", "data-testid": "stopwatch-display" },
    "00:00.00",
  );
  const lapBtn = h(
    "button",
    {
      class: "sw-btn",
      type: "button",
      "data-testid": "stopwatch-lap",
      disabled: true,
      onclick: lap,
    },
    "Lap",
  );
  const toggleBtn = h(
    "button",
    {
      class: "sw-btn primary",
      type: "button",
      "data-testid": "stopwatch-toggle",
      onclick: toggle,
    },
    "Start",
  );
  const resetBtn = h(
    "button",
    {
      class: "sw-btn",
      type: "button",
      "data-testid": "stopwatch-reset",
      onclick: reset,
    },
    "Reset",
  );
  const lapsEl = h("div", { class: "sw-laps" });
  const pane = h(
    "section",
    { class: "clock-pane", "data-testid": "clock-pane-stopwatch" },
    h("h1", { class: "clock-h1" }, "Stopwatch"),
    display,
    h("div", { class: "sw-controls" }, lapBtn, toggleBtn, resetBtn),
    lapsEl,
  );

  let running = false;
  let startedAt = 0;
  let accumulated = 0;
  let handle = null;
  let laps = [];

  const elapsed = () => accumulated + (running ? Date.now() - startedAt : 0);

  const paint = () => {
    display.textContent = formatStopwatch(elapsed());
  };

  const stopTicker = () => {
    if (handle !== null) {
      clearInterval(handle);
      handle = null;
    }
  };

  const startTicker = () => {
    stopTicker();
    handle = setInterval(paint, 33);
  };

  const renderLaps = () => {
    clearNode(lapsEl);
    for (let i = laps.length - 1; i >= 0; i--) {
      lapsEl.appendChild(
        h(
          "div",
          { class: "sw-lap" },
          h("span", { class: "lap-name" }, "Lap " + (i + 1)),
          h("span", {}, formatStopwatch(laps[i].split)),
        ),
      );
    }
  };

  function toggle() {
    if (running) {
      accumulated = elapsed();
      running = false;
      stopTicker();
    } else {
      startedAt = Date.now();
      running = true;
      startTicker();
    }
    toggleBtn.textContent = running ? "Stop" : "Start";
    toggleBtn.classList.toggle("stop", running);
    lapBtn.disabled = !running;
    paint();
  }

  function lap() {
    if (!running) return;
    const total = elapsed();
    const prev = laps.length ? laps[laps.length - 1].total : 0;
    laps.push({ total, split: total - prev });
    renderLaps();
  }

  function reset() {
    running = false;
    accumulated = 0;
    startedAt = 0;
    laps = [];
    stopTicker();
    toggleBtn.textContent = "Start";
    toggleBtn.classList.remove("stop");
    lapBtn.disabled = true;
    display.textContent = "00:00.00";
    renderLaps();
  }

  ctx.onDispose(stopTicker);
  return { el: pane };
}

function buildTimerPane(ctx) {
  const display = h(
    "div",
    { class: "timer-display", "data-testid": "timer-display" },
    "05:00",
  );
  const minInput = h("input", {
    type: "number",
    min: "0",
    max: "999",
    value: "5",
    inputmode: "numeric",
    "data-testid": "timer-minutes",
    "aria-label": "Minutes",
    oninput: onInputs,
  });
  const secInput = h("input", {
    type: "number",
    min: "0",
    max: "59",
    value: "0",
    inputmode: "numeric",
    "data-testid": "timer-seconds",
    "aria-label": "Seconds",
    oninput: onInputs,
  });
  const status = h("div", { class: "timer-status" });
  const startBtn = h(
    "button",
    {
      class: "clock-btn",
      type: "button",
      "data-testid": "timer-start",
      onclick: startPause,
    },
    "Start",
  );
  const resetBtn = h(
    "button",
    {
      class: "clock-btn secondary",
      type: "button",
      "data-testid": "timer-reset",
      onclick: reset,
    },
    "Reset",
  );
  const presetButtons = [1, 3, 5].map((m) =>
    h(
      "button",
      {
        class: "timer-preset",
        type: "button",
        "data-testid": "timer-preset-" + m,
        onclick: () => applyPreset(m),
      },
      m + " min",
    ),
  );

  const pane = h(
    "section",
    { class: "clock-pane", "data-testid": "clock-pane-timer" },
    h("h1", { class: "clock-h1" }, "Timer"),
    display,
    h("div", { class: "timer-presets" }, presetButtons),
    h(
      "div",
      { class: "timer-inputs" },
      h("label", { class: "timer-field" }, minInput, h("span", {}, "min")),
      h("label", { class: "timer-field" }, secInput, h("span", {}, "sec")),
    ),
    h("div", { class: "timer-controls" }, startBtn, resetBtn),
    status,
  );

  let running = false;
  let finished = false;
  let remainMs = 5 * 60000;
  let endAt = 0;
  let handle = null;

  const configuredMs = () => {
    const mins = Math.max(0, Math.floor(Number(minInput.value) || 0));
    const secs = Math.min(
      59,
      Math.max(0, Math.floor(Number(secInput.value) || 0)),
    );
    return (mins * 60 + secs) * 1000;
  };

  const paint = () => {
    display.textContent = formatCountdown(remainMs);
  };

  const stopTicker = () => {
    if (handle !== null) {
      clearInterval(handle);
      handle = null;
    }
  };

  const startTicker = () => {
    stopTicker();
    handle = setInterval(tick, 200);
  };

  const setStatus = (text) => {
    status.textContent = text;
  };

  const syncButtons = () => {
    startBtn.textContent = running
      ? "Pause"
      : remainMs > 0 && !finished && remainMs < configuredMs()
        ? "Resume"
        : "Start";
    minInput.disabled = running;
    secInput.disabled = running;
    for (const btn of presetButtons) btn.disabled = running;
  };

  function onInputs() {
    if (running) return;
    finished = false;
    remainMs = configuredMs();
    setStatus("");
    paint();
    syncButtons();
  }

  function applyPreset(mins) {
    if (running) return;
    minInput.value = String(mins);
    secInput.value = "0";
    finished = false;
    remainMs = mins * 60000;
    setStatus("Preset " + mins + " min");
    paint();
    syncButtons();
  }

  function startPause() {
    if (running) {
      remainMs = Math.max(0, endAt - Date.now());
      running = false;
      stopTicker();
      setStatus("Paused");
      paint();
      syncButtons();
      return;
    }
    if (remainMs <= 0 || finished) {
      const duration = configuredMs();
      if (!duration) {
        ctx.device.toast("Set a duration first");
        return;
      }
      remainMs = duration;
      finished = false;
    }
    endAt = Date.now() + remainMs;
    running = true;
    setStatus("Running");
    startTicker();
    paint();
    syncButtons();
  }

  function tick() {
    const left = endAt - Date.now();
    if (left <= 0) {
      remainMs = 0;
      running = false;
      finished = true;
      stopTicker();
      paint();
      setStatus("Time's up");
      syncButtons();
      if (ctx.device && typeof ctx.device.notify === "function") {
        ctx.device.notify({
          appId: "clock",
          title: "Timer",
          body: "Time's up",
        });
      }
      if (ctx.device && typeof ctx.device.toast === "function") {
        ctx.device.toast("Time's up");
      }
      return;
    }
    remainMs = left;
    paint();
  }

  function reset() {
    running = false;
    finished = false;
    stopTicker();
    remainMs = configuredMs();
    setStatus("");
    paint();
    syncButtons();
  }

  ctx.onDispose(stopTicker);
  paint();
  syncButtons();
  return { el: pane };
}

export default {
  id: "clock",
  name: "Clock",
  category: "Utilities",
  icon: "clock",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-clock", CSS);

    const world = buildWorldPane();
    const alarm = buildAlarmPane(ctx);
    const stopwatch = buildStopwatchPane(ctx);
    const timer = buildTimerPane(ctx);
    const panes = {
      world: world.el,
      alarm: alarm.el,
      stopwatch: stopwatch.el,
      timer: timer.el,
    };

    const tabButtons = new Map();
    const tabbar = h("nav", { class: "clock-tabbar", role: "tablist" });
    for (const tab of TABS) {
      const btn = h(
        "button",
        {
          class: "clock-tab",
          type: "button",
          role: "tab",
          "data-testid": "clock-tab-" + tab.id,
          onclick: () => setTab(tab.id),
        },
        tab.label,
      );
      tabButtons.set(tab.id, btn);
      tabbar.appendChild(btn);
    }

    const root = h(
      "div",
      { class: "app app-clock" },
      world.el,
      alarm.el,
      stopwatch.el,
      timer.el,
      tabbar,
    );

    function setTab(id) {
      const next = panes[id] ? id : "world";
      for (const [key, el] of Object.entries(panes)) {
        el.classList.toggle("on", key === next);
      }
      for (const [key, btn] of tabButtons) {
        btn.classList.toggle("on", key === next);
        btn.setAttribute("aria-selected", key === next ? "true" : "false");
      }
    }

    setTab(
      ctx.options && typeof ctx.options.tab === "string"
        ? ctx.options.tab
        : "world",
    );

    const ticker = setInterval(() => {
      const now = new Date();
      world.tick(now);
      alarm.tick(now);
    }, 1000);
    ctx.onDispose(() => clearInterval(ticker));

    return root;
  },
};
