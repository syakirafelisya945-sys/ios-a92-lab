import { h, injectStyle } from "../ui.js";

const CSS = `
.app-phone { height:100%; display:flex; flex-direction:column; background:var(--bg,#f2f2f7); color:var(--fg,#000); position:relative; overflow:hidden; }
.app-phone [hidden] { display:none !important; }
.app-phone .phone-content { flex:1; min-height:0; display:flex; flex-direction:column; padding-top:calc(var(--status-h,44px) + 4px); }
.app-phone .phone-view { flex:1; min-height:0; display:flex; flex-direction:column; }
.app-phone .phone-keypad { padding:4px 18px 0; }
.app-phone .phone-display { flex:none; min-height:74px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:8px 8px 2px; }
.app-phone .phone-number { font-size:33px; font-weight:400; letter-spacing:1.2px; line-height:1.15; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; font-variant-numeric:tabular-nums; min-height:38px; }
.app-phone .phone-hint { font-size:12px; color:var(--sub,rgba(60,60,67,.6)); margin-top:4px; }
.app-phone .phone-grid { display:grid; grid-template-columns:repeat(3,72px); justify-content:center; gap:10px; margin-top:2px; }
.app-phone .phone-key { width:72px; height:72px; border-radius:50%; border:none; background:rgba(120,120,128,.14); color:var(--fg,#000); font-family:inherit; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1; -webkit-tap-highlight-color:transparent; padding:0; }
.app-phone .phone-key:active { background:rgba(120,120,128,.3); }
.app-phone .phone-key b { font-size:30px; font-weight:400; }
.app-phone .phone-key small { font-size:9px; letter-spacing:1.6px; margin-top:3px; font-weight:600; height:11px; }
.app-phone .phone-actions { display:grid; grid-template-columns:repeat(3,72px); justify-content:center; gap:10px; margin-top:12px; padding-bottom:12px; }
.app-phone .phone-del { width:72px; height:72px; border:none; border-radius:50%; background:transparent; color:var(--fg,#000); display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-phone .phone-del:active { background:rgba(120,120,128,.14); }
.app-phone .phone-callbtn { width:72px; height:72px; border-radius:50%; border:none; background:#34c759; color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 3px 10px rgba(52,199,89,.35); -webkit-tap-highlight-color:transparent; }
.app-phone .phone-callbtn:active { filter:brightness(.88); }
.app-phone .phone-contacts { padding:4px 14px 24px; overflow-y:auto; }
.app-phone .phone-contacts h2 { font-size:12.5px; text-transform:uppercase; letter-spacing:.5px; color:var(--sub,rgba(60,60,67,.6)); font-weight:500; margin:6px 12px 7px; }
.app-phone .phone-contact-list { background:var(--card,#fff); border-radius:14px; overflow:hidden; }
.app-phone .phone-contact { width:100%; display:flex; align-items:center; gap:12px; padding:10px 14px; border:none; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:transparent; color:var(--fg,#000); font-family:inherit; text-align:left; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-phone .phone-contact:last-child { border-bottom:none; }
.app-phone .phone-contact:active { background:var(--card-2,#f2f2f7); }
.app-phone .phone-cavatar { flex:none; width:38px; height:38px; border-radius:50%; background:#8e8e93; color:#fff; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:600; }
.app-phone .phone-cmain { flex:1; min-width:0; }
.app-phone .phone-cname { font-size:15.5px; font-weight:500; }
.app-phone .phone-cnum { font-size:12.5px; color:var(--sub,rgba(60,60,67,.6)); margin-top:1px; }
.app-phone .phone-tabs { flex:none; display:flex; border-top:.5px solid var(--sep,rgba(60,60,67,.2)); background:rgba(249,249,249,.96); padding:6px 0 22px; }
.app-phone .phone-tab { flex:1; border:none; background:transparent; color:var(--sub,rgba(60,60,67,.6)); font-family:inherit; font-size:10px; font-weight:500; display:flex; flex-direction:column; align-items:center; gap:3px; padding:2px 0; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-phone .phone-tab svg { width:24px; height:24px; display:block; }
.app-phone .phone-tab.on { color:var(--accent,#007aff); }
.app-phone .phone-call { position:absolute; inset:0; z-index:20; display:none; flex-direction:column; align-items:center; padding:calc(var(--status-h,44px) + 54px) 24px 46px; color:#fff; text-align:center; background:linear-gradient(180deg,#4a4a4d 0%,#2c2c2e 45%,#000 100%); }
.app-phone .phone-call.show { display:flex; }
.app-phone .call-avatar { width:96px; height:96px; border-radius:50%; background:rgba(255,255,255,.16); display:flex; align-items:center; justify-content:center; font-size:38px; font-weight:600; color:#fff; animation:phone-pulse 2s ease-in-out infinite; }
@keyframes phone-pulse { 0%,100% { box-shadow:0 0 0 0 rgba(255,255,255,.18); } 50% { box-shadow:0 0 0 18px rgba(255,255,255,0); } }
.app-phone .call-status { margin-top:24px; font-size:16px; letter-spacing:.2px; opacity:.72; }
.app-phone .call-number { margin-top:6px; font-size:29px; font-weight:500; letter-spacing:.6px; font-variant-numeric:tabular-nums; }
.app-phone .call-timer { margin-top:12px; font-size:17px; opacity:.8; font-variant-numeric:tabular-nums; letter-spacing:1px; }
.app-phone .call-spacer { flex:1; }
.app-phone .call-end-wrap { display:flex; flex-direction:column; align-items:center; gap:8px; }
.app-phone .call-end { width:72px; height:72px; border-radius:50%; border:none; background:#ff3b30; color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; box-shadow:0 4px 14px rgba(255,59,48,.4); }
.app-phone .call-end:active { filter:brightness(.85); }
.app-phone .call-end-label { font-size:12px; opacity:.85; }
`;

const SVG_KEYPAD = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="6" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="18" cy="5" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/><circle cx="6" cy="19" r="1.7"/><circle cx="12" cy="19" r="1.7"/><circle cx="18" cy="19" r="1.7"/></svg>`;
const SVG_CONTACTS = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.3 3.6-7 8-7s8 2.7 8 7z"/></svg>`;
const SVG_PHONE = `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>`;
const SVG_PHONE_DOWN = `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" transform="rotate(135 12 12)"/></svg>`;
const SVG_DELETE = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H8l-5 7 5 7h13a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="M12 9l5 6M17 9l-5 6"/></svg>`;

const KEYS = [
  ["1", ""],
  ["2", "ABC"],
  ["3", "DEF"],
  ["4", "GHI"],
  ["5", "JKL"],
  ["6", "MNO"],
  ["7", "PQRS"],
  ["8", "TUV"],
  ["9", "WXYZ"],
  ["*", ""],
  ["0", "+"],
  ["#", ""],
];

const CONTACTS = [
  { name: "Budi", number: "0812-1111-2222", color: "#34c759" },
  { name: "Sari", number: "0813-3333-4444", color: "#ff9500" },
  { name: "Ibu", number: "0811-5555-6666", color: "#ff2d55" },
  { name: "Kantor", number: "021-777-888", color: "#5856d6" },
];

function initialOf(name) {
  const s = String(name ?? "").trim();
  return s ? s.charAt(0).toUpperCase() : "?";
}

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function durationLabel(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
}

export default {
  id: "phone",
  name: "Phone",
  category: "Social",
  icon: "phone",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-phone", CSS);

    const root = h("div", {
      class: "app app-phone",
      "data-testid": "app-phone",
    });

    const numberEl = h("div", {
      class: "phone-number",
      "data-testid": "phone-number",
    });
    const hintEl = h("div", { class: "phone-hint" }, "Enter a number");

    let number = "";
    const setNumber = (value) => {
      number = String(value ?? "");
      numberEl.textContent = number;
      hintEl.hidden = number.length > 0;
    };
    const appendDigit = (digit) => {
      if (number.length >= 22) return;
      setNumber(number + digit);
    };
    const backspace = () => {
      setNumber(number.slice(0, -1));
    };

    // ---------- Keypad ----------
    const grid = h("div", { class: "phone-grid" });
    for (const [digit, letters] of KEYS) {
      grid.appendChild(
        h(
          "button",
          {
            class: "phone-key",
            type: "button",
            "data-testid": `phone-key-${digit}`,
            "aria-label": digit,
            onclick: () => appendDigit(digit),
          },
          h("b", {}, digit),
          h("small", {}, letters || " "),
        ),
      );
    }

    const callBtn = h(
      "button",
      {
        class: "phone-callbtn",
        type: "button",
        "data-testid": "phone-call",
        "aria-label": "Call",
        onclick: () => startCall(),
      },
      h("span", { html: SVG_PHONE }),
    );

    const keypadView = h(
      "div",
      { class: "phone-view phone-keypad" },
      h("div", { class: "phone-display" }, numberEl, hintEl),
      grid,
      h(
        "div",
        { class: "phone-actions" },
        h(
          "button",
          {
            class: "phone-del",
            type: "button",
            "data-testid": "phone-delete",
            "aria-label": "Delete",
            onclick: () => backspace(),
          },
          h("span", { html: SVG_DELETE }),
        ),
        callBtn,
        h("span"),
      ),
    );

    // ---------- Contacts ----------
    const contactsView = h(
      "div",
      { class: "phone-view phone-contacts", hidden: true },
      h("h2", {}, "Contacts"),
      h("div", { class: "phone-contact-list" }),
    );
    const contactList = contactsView.querySelector(".phone-contact-list");
    for (const c of CONTACTS) {
      contactList.appendChild(
        h(
          "button",
          {
            class: "phone-contact",
            type: "button",
            "data-testid": `phone-contact-${c.name.toLowerCase()}`,
            onclick: () => {
              setNumber(c.number);
              setTab("keypad");
            },
          },
          h(
            "span",
            { class: "phone-cavatar", style: { background: c.color } },
            initialOf(c.name),
          ),
          h(
            "span",
            { class: "phone-cmain" },
            h("span", { class: "phone-cname" }, c.name),
            h("span", { class: "phone-cnum" }, c.number),
          ),
        ),
      );
    }

    // ---------- Tab bar ----------
    const keypadTab = h(
      "button",
      {
        class: "phone-tab on",
        type: "button",
        "data-testid": "phone-tab-keypad",
        onclick: () => setTab("keypad"),
      },
      h("span", { html: SVG_KEYPAD }),
      h("span", {}, "Keypad"),
    );
    const contactsTab = h(
      "button",
      {
        class: "phone-tab",
        type: "button",
        "data-testid": "phone-tab-contacts",
        onclick: () => setTab("contacts"),
      },
      h("span", { html: SVG_CONTACTS }),
      h("span", {}, "Contacts"),
    );
    const tabbar = h("div", { class: "phone-tabs" }, keypadTab, contactsTab);

    const setTab = (tab) => {
      const keypad = tab === "keypad";
      keypadView.hidden = !keypad;
      contactsView.hidden = keypad;
      keypadTab.classList.toggle("on", keypad);
      contactsTab.classList.toggle("on", !keypad);
    };

    // ---------- In-app call (mock) ----------
    const callStatus = h("div", { class: "call-status" }, "Memanggil");
    const callNumber = h("div", { class: "call-number" });
    const callTimerEl = h("div", { class: "call-timer" }, "00:00");
    const callScreen = h(
      "div",
      { class: "phone-call" },
      h("div", { class: "call-avatar" }, "\u260E"),
      callStatus,
      " ",
      callNumber,
      callTimerEl,
      h("div", { class: "call-spacer" }),
      h(
        "div",
        { class: "call-end-wrap" },
        h(
          "button",
          {
            class: "call-end",
            type: "button",
            "data-testid": "phone-end",
            "aria-label": "End call",
            onclick: () => endCall(true),
          },
          h("span", { html: SVG_PHONE_DOWN }),
        ),
        h("div", { class: "call-end-label" }, "End"),
      ),
    );

    let callInterval = null;
    let callStarted = 0;

    const clearCallTimer = () => {
      if (callInterval !== null) {
        clearInterval(callInterval);
        callInterval = null;
      }
    };

    const endCall = (notify) => {
      clearCallTimer();
      callScreen.classList.remove("show");
      callTimerEl.textContent = "00:00";
      if (notify) ctx.device.toast("Panggilan berakhir");
    };

    const startCall = () => {
      const num = number.trim();
      if (!num) {
        ctx.device.toast("Masukkan nomor terlebih dahulu");
        return;
      }
      if (ctx.bridge.native) {
        const res = ctx.bridge.dial(num);
        ctx.device.toast(
          res && res.ok === false && res.message
            ? res.message
            : `Memanggil ${num}`,
        );
        return;
      }
      clearCallTimer();
      callNumber.textContent = num;
      callStatus.textContent = "Memanggil";
      callTimerEl.textContent = "00:00";
      callScreen.classList.add("show");
      callStarted = Date.now();
      callInterval = setInterval(() => {
        const secs = Math.floor((Date.now() - callStarted) / 1000);
        callTimerEl.textContent = durationLabel(secs);
      }, 500);
    };

    ctx.onDispose(() => {
      clearCallTimer();
      callScreen.classList.remove("show");
    });

    const content = h(
      "div",
      { class: "phone-content" },
      keypadView,
      contactsView,
    );

    root.appendChild(content);
    root.appendChild(tabbar);
    root.appendChild(callScreen);

    if (ctx.options && ctx.options.number) setNumber(ctx.options.number);
    else setNumber("");

    return root;
  },
};
