import { h, injectStyle, clearNode } from "../ui.js";
import { createRemindersStore } from "../logic/reminders.js";

const CSS = `
.app-reminders { height:100%; display:flex; flex-direction:column; background:var(--bg, #f2f2f7); color:var(--fg, #000); overflow:hidden; }
.app-reminders .rem-head { flex:none; padding:calc(var(--status-h, 44px) + 6px) 18px 4px; }
.app-reminders .rem-h1 { margin:0; font-size:34px; font-weight:700; letter-spacing:-.6px; }
.app-reminders .rem-count { margin-top:4px; color:var(--sub, rgba(60,60,67,.6)); font-size:13px; }
.app-reminders .rem-add-row { flex:none; display:flex; gap:8px; padding:12px 16px 8px; }
.app-reminders .rem-input { flex:1; min-width:0; border:none; border-radius:10px; background:rgba(118,118,128,.14); color:var(--fg, #000); font:inherit; font-size:16px; padding:11px 12px; outline:none; -webkit-appearance:none; }
.app-reminders .rem-input::placeholder { color:var(--sub, rgba(60,60,67,.6)); }
.app-reminders .rem-add { flex:none; border:none; border-radius:10px; background:var(--accent, #007aff); color:#fff; font:inherit; font-size:15px; font-weight:600; padding:0 16px; cursor:pointer; }
.app-reminders .rem-add:active { opacity:.75; }
.app-reminders .rem-list { flex:1; min-height:0; overflow-y:auto; padding:4px 16px calc(16px + env(safe-area-inset-bottom, 0px)); }
.app-reminders .rem-row { display:flex; align-items:center; gap:10px; background:var(--card, #fff); border-radius:12px; padding:12px; margin-bottom:8px; }
.app-reminders .rem-check { flex:none; width:24px; height:24px; border-radius:50%; border:1.5px solid #c7c7cc; background:transparent; color:transparent; font:inherit; font-size:14px; line-height:1; display:flex; align-items:center; justify-content:center; padding:0; cursor:pointer; }
.app-reminders .rem-check.done { background:var(--accent, #007aff); border-color:var(--accent, #007aff); color:#fff; }
.app-reminders .rem-text { flex:1; min-width:0; font-size:16px; overflow-wrap:anywhere; }
.app-reminders .rem-text.done { color:var(--sub, rgba(60,60,67,.6)); text-decoration:line-through; }
.app-reminders .rem-del { flex:none; width:26px; height:26px; border:none; background:transparent; color:var(--sub, rgba(60,60,67,.6)); font:inherit; font-size:20px; line-height:1; padding:0; cursor:pointer; border-radius:50%; }
.app-reminders .rem-del:active { background:rgba(118,118,128,.18); }
.app-reminders .rem-empty { color:var(--sub, rgba(60,60,67,.6)); text-align:center; padding:52px 20px; font-size:15px; }
.app-reminders .rem-empty-sub { margin-top:6px; font-size:13px; }
.app-reminders .rem-foot { flex:none; padding:0 16px calc(28px + env(safe-area-inset-bottom, 0px)); }
.app-reminders .rem-clear { width:100%; border:none; border-radius:12px; background:var(--card, #fff); color:var(--accent, #007aff); font:inherit; font-size:16px; font-weight:500; padding:12px; cursor:pointer; }
.app-reminders .rem-clear:active { opacity:.7; }
`;

export default {
  id: "reminders",
  name: "Reminders",
  category: "Productivity",
  icon: "reminders",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-reminders", CSS);

    const store = createRemindersStore(ctx.storage, {
      seed: [
        { text: "Beli galon air minum", done: false },
        { text: "Kirim laporan mingguan", done: false },
        { text: "Cuci motor", done: true },
      ],
    });

    const count = h("div", { class: "rem-count", "data-testid": "rem-count" });
    const list = h("div", { class: "rem-list" });
    const input = h("input", {
      class: "rem-input",
      type: "text",
      placeholder: "New Reminder",
      "data-testid": "rem-add-input",
      "aria-label": "New reminder",
    });
    const addBtn = h(
      "button",
      {
        class: "rem-add",
        type: "button",
        "data-testid": "rem-add-btn",
        onclick: addItem,
      },
      "Add",
    );
    const clearBtn = h(
      "button",
      {
        class: "rem-clear",
        type: "button",
        "data-testid": "rem-clear-done",
        onclick: clearDone,
      },
      "Clear Done",
    );
    const foot = h("div", { class: "rem-foot" });

    const root = h(
      "div",
      { class: "app app-reminders" },
      h(
        "div",
        { class: "rem-head" },
        h("h1", { class: "rem-h1" }, "Reminders"),
        count,
      ),
      h("div", { class: "rem-add-row" }, input, addBtn),
      list,
      foot,
    );

    function addItem() {
      const item = store.add(input.value);
      if (!item) return;
      input.value = "";
      render();
    }

    function clearDone() {
      store.clearDone();
      render();
    }

    function render() {
      const items = store.list();
      const remaining = store.remaining();
      const doneCount = items.filter((x) => x.done).length;
      count.textContent = remaining + " remaining";
      clearNode(foot);
      if (doneCount) {
        foot.appendChild(clearBtn);
        foot.style.display = "";
      } else {
        foot.style.display = "none";
      }

      clearNode(list);
      if (!items.length) {
        list.appendChild(
          h(
            "div",
            { class: "rem-empty" },
            "No Reminders",
            h("div", { class: "rem-empty-sub" }, "Add one above."),
          ),
        );
        return;
      }
      for (const item of items) {
        const check = h(
          "button",
          {
            class: "rem-check" + (item.done ? " done" : ""),
            type: "button",
            "data-testid": "rem-toggle-" + item.id,
            "aria-label": item.done ? "Mark as not done" : "Mark as done",
            "aria-pressed": item.done ? "true" : "false",
            onclick: () => {
              store.toggle(item.id);
              render();
            },
          },
          item.done ? "✓" : "",
        );
        list.appendChild(
          h(
            "div",
            { class: "rem-row", "data-testid": "rem-row-" + item.id },
            check,
            h(
              "span",
              { class: "rem-text" + (item.done ? " done" : "") },
              item.text,
            ),
            h(
              "button",
              {
                class: "rem-del",
                type: "button",
                "data-testid": "rem-delete-" + item.id,
                "aria-label": "Delete reminder",
                onclick: () => {
                  store.remove(item.id);
                  render();
                },
              },
              "×",
            ),
          ),
        );
      }
    }

    const onKeyDown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        addItem();
      }
    };
    input.addEventListener("keydown", onKeyDown);
    ctx.onDispose(() => input.removeEventListener("keydown", onKeyDown));

    render();
    return root;
  },
};
