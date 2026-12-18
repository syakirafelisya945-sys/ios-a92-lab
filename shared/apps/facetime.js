import { h, injectStyle } from "../ui.js";

const CSS = `
.app-facetime { position:relative; height:100%; overflow:hidden; background:#000; color:#fff; }
.app-facetime [hidden] { display:none !important; }
.app-facetime .ft-list { position:absolute; inset:0; display:flex; flex-direction:column; padding-top:calc(var(--status-h,44px) + 6px); }
.app-facetime .ft-head { flex:none; padding:6px 18px 10px; }
.app-facetime .ft-head h1 { margin:0; font-size:34px; line-height:1.12; font-weight:700; letter-spacing:-.6px; }
.app-facetime .ft-head p { margin:4px 0 0; font-size:13px; color:rgba(235,235,245,.6); }
.app-facetime .ft-grid { flex:1; overflow-y:auto; display:grid; grid-template-columns:repeat(2,1fr); gap:12px; padding:6px 14px 44px; -webkit-overflow-scrolling:touch; align-content:start; }
.app-facetime .ft-card { position:relative; border-radius:18px; padding:14px 12px 12px; min-height:178px; display:flex; flex-direction:column; align-items:center; justify-content:space-between; gap:12px; overflow:hidden; box-shadow:0 6px 18px rgba(0,0,0,.35); }
.app-facetime .ft-card::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(0,0,0,.18)); pointer-events:none; }
.app-facetime .ft-avatar { position:relative; z-index:1; width:64px; height:64px; border-radius:50%; background:rgba(255,255,255,.22); border:1px solid rgba(255,255,255,.28); display:flex; align-items:center; justify-content:center; font-size:25px; font-weight:600; color:#fff; margin-top:6px; }
.app-facetime .ft-card-main { position:relative; z-index:1; width:100%; display:flex; flex-direction:column; align-items:center; gap:9px; }
.app-facetime .ft-name { font-size:15.5px; font-weight:600; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; text-shadow:0 1px 3px rgba(0,0,0,.3); }
.app-facetime .ft-video { width:100%; border:none; border-radius:20px; padding:7px 8px; background:rgba(255,255,255,.24); color:#fff; font-family:inherit; font-size:13px; font-weight:600; display:flex; align-items:center; justify-content:center; gap:6px; cursor:pointer; -webkit-tap-highlight-color:transparent; backdrop-filter:blur(6px); }
.app-facetime .ft-video:active { background:rgba(255,255,255,.38); }
.app-facetime .ft-video svg { width:16px; height:16px; display:block; }
.app-facetime .ft-call { position:absolute; inset:0; z-index:10; display:none; flex-direction:column; align-items:center; padding:calc(var(--status-h,44px) + 64px) 24px 46px; text-align:center; background:linear-gradient(180deg,#2c2c2e 0%,#1c1c1e 45%,#000 100%); }
.app-facetime .ft-call.show { display:flex; }
.app-facetime .ft-call-avatar { width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,.14); border:1px solid rgba(255,255,255,.18); display:flex; align-items:center; justify-content:center; font-size:46px; font-weight:600; color:#fff; animation:ft-breathe 2.4s ease-in-out infinite; }
@keyframes ft-breathe { 0%,100% { box-shadow:0 0 0 0 rgba(255,255,255,.12); } 50% { box-shadow:0 0 0 22px rgba(255,255,255,0); } }
.app-facetime .ft-call-name { margin-top:22px; font-size:28px; font-weight:600; letter-spacing:-.3px; }
.app-facetime .ft-call-status { margin-top:12px; font-size:16px; color:rgba(235,235,245,.7); min-height:20px; }
.app-facetime .ft-call-timer { margin-top:12px; font-size:18px; color:rgba(235,235,245,.9); font-variant-numeric:tabular-nums; letter-spacing:1px; min-height:22px; }
.app-facetime .ft-call-spacer { flex:1; }
.app-facetime .ft-end-wrap { display:flex; flex-direction:column; align-items:center; gap:8px; }
.app-facetime .ft-end { width:74px; height:74px; border-radius:50%; border:none; background:#ff3b30; color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; box-shadow:0 5px 16px rgba(255,59,48,.4); }
.app-facetime .ft-end:active { filter:brightness(.85); }
.app-facetime .ft-end-label { font-size:12px; color:rgba(235,235,245,.85); }
`;

const SVG_VIDEO = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h7A2.5 2.5 0 0 1 16 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 17.5zM17 10l4-2.6v9.2L17 14z"/></svg>`;
const SVG_PHONE_DOWN = `<svg viewBox="0 0 24 24" width="31" height="31" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" transform="rotate(135 12 12)"/></svg>`;

const CONTACTS = [
  {
    id: "budi",
    name: "Budi",
    colorA: "#34c759",
    colorB: "#0d6b2f",
  },
  {
    id: "sari",
    name: "Sari",
    colorA: "#ff9500",
    colorB: "#9a4b00",
  },
  {
    id: "tim",
    name: "Tim Akira",
    colorA: "#5856d6",
    colorB: "#2b2970",
  },
];

function initialOf(name) {
  const s = String(name ?? "").trim();
  return s ? s.charAt(0).toUpperCase() : "?";
}

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function clockLabel(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
}

export default {
  id: "facetime",
  name: "FaceTime",
  category: "Social",
  icon: "facetime",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-facetime", CSS);

    const root = h("div", {
      class: "app app-facetime",
      "data-testid": "app-facetime",
    });

    const grid = h("div", { class: "ft-grid" });
    const listScreen = h(
      "div",
      { class: "ft-list" },
      h(
        "div",
        { class: "ft-head" },
        h("h1", {}, "FaceTime"),
        h("p", {}, "Video calls with your people"),
      ),
      grid,
    );

    for (const c of CONTACTS) {
      grid.appendChild(
        h(
          "div",
          {
            class: "ft-card",
            style: {
              background: `linear-gradient(155deg, ${c.colorA} 0%, ${c.colorB} 100%)`,
            },
          },
          h("div", { class: "ft-avatar" }, initialOf(c.name)),
          h(
            "div",
            { class: "ft-card-main" },
            h("div", { class: "ft-name" }, c.name),
            h(
              "button",
              {
                class: "ft-video",
                type: "button",
                "data-testid": `facetime-start-${c.id}`,
                onclick: () => startCall(c),
              },
              h("span", { html: SVG_VIDEO }),
              "Video",
            ),
          ),
        ),
      );
    }

    // ---------- Layar panggilan ----------
    const callAvatar = h("div", { class: "ft-call-avatar" });
    const callName = h("div", { class: "ft-call-name" });
    const callStatus = h("div", { class: "ft-call-status" });
    const callTimer = h("div", { class: "ft-call-timer", hidden: true });
    const callScreen = h(
      "div",
      { class: "ft-call" },
      callAvatar,
      callName,
      callStatus,
      callTimer,
      h("div", { class: "ft-call-spacer" }),
      h(
        "div",
        { class: "ft-end-wrap" },
        h(
          "button",
          {
            class: "ft-end",
            type: "button",
            "data-testid": "facetime-end",
            "aria-label": "End call",
            onclick: () => endCall(true),
          },
          h("span", { html: SVG_PHONE_DOWN }),
        ),
        h("div", { class: "ft-end-label" }, "End"),
      ),
    );

    let connectTimer = null;
    let tickTimer = null;
    let callStarted = 0;

    const clearTimers = () => {
      if (connectTimer !== null) {
        clearTimeout(connectTimer);
        connectTimer = null;
      }
      if (tickTimer !== null) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
    };

    const endCall = (notify) => {
      clearTimers();
      callScreen.classList.remove("show");
      callStatus.textContent = "";
      callTimer.textContent = "";
      callTimer.hidden = true;
      if (notify) ctx.device.toast("Panggilan FaceTime berakhir");
    };

    const startCall = (contact) => {
      clearTimers();
      callAvatar.textContent = initialOf(contact.name);
      callName.textContent = contact.name;
      callStatus.textContent = "Connecting...";
      callStatus.hidden = false;
      callTimer.textContent = "";
      callTimer.hidden = true;
      callScreen.classList.add("show");

      connectTimer = setTimeout(() => {
        connectTimer = null;
        callStatus.textContent = "";
        callStatus.hidden = true;
        callTimer.hidden = false;
        callTimer.textContent = "00:00";
        callStarted = Date.now();
        tickTimer = setInterval(() => {
          const secs = Math.floor((Date.now() - callStarted) / 1000);
          callTimer.textContent = clockLabel(secs);
        }, 500);
      }, 1200);
    };

    ctx.onDispose(() => {
      clearTimers();
      callScreen.classList.remove("show");
    });

    root.appendChild(listScreen);
    root.appendChild(callScreen);
    return root;
  },
};
