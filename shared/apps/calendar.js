import { h, injectStyle, clearNode } from "../ui.js";
import {
  createCalendarStore,
  monthMatrix,
  formatMonthYear,
  dateKey,
  dateKeyFromDate,
  longDateLabel,
  EVENTS_SEED,
} from "../logic/calendar.js";
import { DAYS_SHORT_ID } from "../logic/clock.js";

const CSS = `
.app-calendar { height:100%; display:flex; flex-direction:column; background:var(--bg, #f2f2f7); color:var(--fg, #000); overflow:hidden; }
.app-calendar .cal-scroll { flex:1; min-height:0; overflow-y:auto; padding:calc(var(--status-h, 44px) + 6px) 14px calc(30px + env(safe-area-inset-bottom, 0px)); }
.app-calendar .cal-head { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:2px 4px 10px; }
.app-calendar .cal-nav { flex:none; width:36px; height:36px; border:none; border-radius:50%; background:var(--card, #fff); color:var(--accent, #007aff); font:inherit; font-size:22px; line-height:1; padding:0; cursor:pointer; }
.app-calendar .cal-nav:active { opacity:.65; }
.app-calendar .cal-title { font-size:20px; font-weight:700; letter-spacing:-.3px; text-align:center; }
.app-calendar .cal-weekdays { display:grid; grid-template-columns:repeat(7, 1fr); margin-bottom:4px; }
.app-calendar .cal-wd { text-align:center; font-size:11px; font-weight:600; color:var(--sub, rgba(60,60,67,.6)); padding:4px 0; }
.app-calendar .cal-grid { display:grid; grid-template-columns:repeat(7, 1fr); background:var(--card, #fff); border-radius:12px; padding:6px 4px; }
.app-calendar .cal-cell { position:relative; height:44px; border:none; background:transparent; color:var(--fg, #000); font:inherit; font-size:15px; padding:0; cursor:pointer; display:flex; align-items:center; justify-content:center; }
.app-calendar .cal-cell.blank { cursor:default; }
.app-calendar .cal-num { width:34px; height:34px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-variant-numeric:tabular-nums; }
.app-calendar .cal-cell.today .cal-num { color:var(--accent, #007aff); font-weight:700; box-shadow:inset 0 0 0 1.5px var(--accent, #007aff); }
.app-calendar .cal-cell.sel .cal-num { background:var(--accent, #007aff); color:#fff; font-weight:600; box-shadow:none; }
.app-calendar .cal-dot { position:absolute; bottom:4px; left:50%; transform:translateX(-50%); width:5px; height:5px; border-radius:50%; background:var(--accent, #007aff); }
.app-calendar .cal-cell.sel .cal-dot { background:#fff; }
.app-calendar .cal-day-title { font-size:15px; font-weight:600; margin:16px 4px 8px; }
.app-calendar .cal-events { display:flex; flex-direction:column; gap:6px; }
.app-calendar .cal-event { display:flex; align-items:center; gap:10px; background:var(--card, #fff); border-radius:10px; padding:10px 12px; }
.app-calendar .cal-ev-time { flex:none; min-width:44px; color:var(--accent, #007aff); font-size:13px; font-weight:600; font-variant-numeric:tabular-nums; }
.app-calendar .cal-ev-main { flex:1; min-width:0; }
.app-calendar .cal-ev-title { font-size:15px; font-weight:500; overflow-wrap:anywhere; }
.app-calendar .cal-ev-note { font-size:12px; color:var(--sub, rgba(60,60,67,.6)); margin-top:1px; }
.app-calendar .cal-ev-del { flex:none; width:26px; height:26px; border:none; background:transparent; color:var(--sub, rgba(60,60,67,.6)); font:inherit; font-size:20px; line-height:1; padding:0; cursor:pointer; border-radius:50%; }
.app-calendar .cal-ev-del:active { background:rgba(118,118,128,.18); }
.app-calendar .cal-none { color:var(--sub, rgba(60,60,67,.6)); font-size:13px; padding:8px 4px; }
.app-calendar .cal-add-row { display:flex; gap:8px; margin-top:14px; }
.app-calendar .cal-title-input { flex:1; min-width:0; border:none; border-radius:10px; background:var(--card, #fff); color:var(--fg, #000); font:inherit; font-size:15px; padding:11px 12px; outline:none; }
.app-calendar .cal-title-input::placeholder { color:var(--sub, rgba(60,60,67,.6)); }
.app-calendar .cal-time-input { flex:none; width:106px; border:none; border-radius:10px; background:var(--card, #fff); color:var(--fg, #000); font:inherit; font-size:15px; padding:10px 8px; outline:none; }
.app-calendar .cal-add { flex:none; border:none; border-radius:10px; background:var(--accent, #007aff); color:#fff; font:inherit; font-size:15px; font-weight:600; padding:0 14px; cursor:pointer; }
.app-calendar .cal-add:active { opacity:.75; }
`;

export default {
  id: "calendar",
  name: "Calendar",
  category: "Productivity",
  icon: "calendar",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-calendar", CSS);

    const today = new Date();
    const todayKey = dateKeyFromDate(today);
    const store = createCalendarStore(ctx.storage, {
      todayKey,
      seed: EVENTS_SEED,
    });

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let selectedKey = todayKey;

    const monthTitle = h("div", {
      class: "cal-title",
      "data-testid": "cal-month",
    });
    const prevBtn = h(
      "button",
      {
        class: "cal-nav",
        type: "button",
        "data-testid": "cal-prev",
        "aria-label": "Previous month",
        onclick: prevMonth,
      },
      "‹",
    );
    const nextBtn = h(
      "button",
      {
        class: "cal-nav",
        type: "button",
        "data-testid": "cal-next",
        "aria-label": "Next month",
        onclick: nextMonth,
      },
      "›",
    );

    const weekdays = h(
      "div",
      { class: "cal-weekdays" },
      DAYS_SHORT_ID.map((label) => h("span", { class: "cal-wd" }, label)),
    );
    const grid = h("div", { class: "cal-grid" });
    const dayTitle = h("div", { class: "cal-day-title" });
    const eventsEl = h("div", { class: "cal-events" });

    const titleInput = h("input", {
      class: "cal-title-input",
      type: "text",
      placeholder: "Event title",
      "data-testid": "cal-title",
      "aria-label": "Event title",
    });
    const timeInput = h("input", {
      class: "cal-time-input",
      type: "time",
      value: "09:00",
      "data-testid": "cal-time",
      "aria-label": "Event time",
    });
    const addBtn = h(
      "button",
      {
        class: "cal-add",
        type: "button",
        "data-testid": "cal-add",
        onclick: addEvent,
      },
      "Add",
    );

    const root = h(
      "div",
      { class: "app app-calendar" },
      h(
        "div",
        { class: "cal-scroll" },
        h("div", { class: "cal-head" }, prevBtn, monthTitle, nextBtn),
        weekdays,
        grid,
        dayTitle,
        eventsEl,
        h("div", { class: "cal-add-row" }, titleInput, timeInput, addBtn),
      ),
    );

    function prevMonth() {
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      render();
    }

    function nextMonth() {
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      render();
    }

    function selectDate(key) {
      selectedKey = key;
      render();
    }

    function addEvent() {
      const title = titleInput.value.trim();
      if (!title) {
        ctx.device.toast("Add a title first");
        return;
      }
      const event = store.add({
        date: selectedKey,
        title,
        start: timeInput.value || "09:00",
      });
      if (!event) return;
      titleInput.value = "";
      render();
    }

    function renderDay() {
      dayTitle.textContent = longDateLabel(selectedKey);
      clearNode(eventsEl);
      const events = store.byDate(selectedKey);
      if (!events.length) {
        eventsEl.appendChild(h("div", { class: "cal-none" }, "No events."));
        return;
      }
      for (const event of events) {
        eventsEl.appendChild(
          h(
            "div",
            { class: "cal-event", "data-testid": "cal-event-" + event.id },
            h("span", { class: "cal-ev-time" }, event.start),
            h(
              "div",
              { class: "cal-ev-main" },
              h("div", { class: "cal-ev-title" }, event.title),
              event.note
                ? h("div", { class: "cal-ev-note" }, event.note)
                : null,
            ),
            h(
              "button",
              {
                class: "cal-ev-del",
                type: "button",
                "data-testid": "cal-del-" + event.id,
                "aria-label": "Delete event",
                onclick: () => {
                  store.remove(event.id);
                  render();
                },
              },
              "×",
            ),
          ),
        );
      }
    }

    function render() {
      monthTitle.textContent = formatMonthYear(viewYear, viewMonth);
      clearNode(grid);
      const weeks = monthMatrix(viewYear, viewMonth);
      for (const week of weeks) {
        for (const day of week) {
          if (!day) {
            grid.appendChild(h("div", { class: "cal-cell blank" }));
            continue;
          }
          const key = dateKey(viewYear, viewMonth, day);
          const classes = ["cal-cell"];
          if (key === todayKey) classes.push("today");
          if (key === selectedKey) classes.push("sel");
          const hasEvents = store.countFor(key) > 0;
          grid.appendChild(
            h(
              "button",
              {
                class: classes.join(" "),
                type: "button",
                "data-testid": "cal-day-" + key,
                "aria-label": longDateLabel(key),
                onclick: () => selectDate(key),
              },
              h("span", { class: "cal-num" }, String(day)),
              hasEvents ? h("span", { class: "cal-dot" }) : null,
            ),
          );
        }
      }
      renderDay();
    }

    render();
    return root;
  },
};
