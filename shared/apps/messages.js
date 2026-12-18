import { clearNode, h, injectStyle } from "../ui.js";
import {
  CONVERSATIONS_SEED,
  autoReplyFor,
  createMessagesStore,
} from "../logic/messages.js";

const CSS = `
.app-messages { position:relative; height:100%; overflow:hidden; background:var(--bg,#f2f2f7); color:var(--fg,#000); }
.app-messages .msg-screen { position:absolute; inset:0; display:flex; flex-direction:column; background:var(--bg,#f2f2f7); }
.app-messages .msg-list { padding-top:calc(var(--status-h,44px) + 4px); }
.app-messages .msg-head { display:flex; align-items:flex-end; justify-content:space-between; padding:8px 18px 6px; }
.app-messages .msg-head h1 { margin:0; font-size:34px; line-height:1.12; font-weight:700; letter-spacing:-.6px; }
.app-messages .msg-count { font-size:13px; color:var(--sub,rgba(60,60,67,.6)); padding-bottom:7px; }
.app-messages .msg-convs { flex:1; overflow-y:auto; padding:8px 14px 40px; -webkit-overflow-scrolling:touch; }
.app-messages .msg-conv { display:flex; align-items:center; gap:12px; width:100%; border:none; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:var(--card,#fff); color:var(--fg,#000); font-family:inherit; text-align:left; padding:10px 14px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-messages .msg-conv:first-child { border-radius:14px 14px 0 0; }
.app-messages .msg-conv:last-child { border-bottom:none; border-radius:0 0 14px 14px; }
.app-messages .msg-conv:only-child { border-radius:14px; }
.app-messages .msg-conv:active { background:var(--card-2,#f2f2f7); }
.app-messages .msg-avatar { flex:none; width:46px; height:46px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; font-size:18px; font-weight:600; letter-spacing:.2px; }
.app-messages .msg-conv-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
.app-messages .msg-conv-top { display:flex; align-items:baseline; justify-content:space-between; gap:8px; }
.app-messages .msg-conv-name { font-size:16px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-messages .msg-conv-time { flex:none; font-size:12px; color:var(--sub,rgba(60,60,67,.6)); }
.app-messages .msg-conv-preview { font-size:13.5px; line-height:1.3; color:var(--sub,rgba(60,60,67,.6)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-messages .msg-chevron { flex:none; color:rgba(60,60,67,.35); font-size:20px; line-height:1; padding-left:2px; }
.app-messages .msg-chat { padding-top:var(--status-h,44px); z-index:2; transform:translateX(100%); transition:transform .28s cubic-bezier(.22,.8,.24,1); pointer-events:none; background:var(--card,#fff); }
.app-messages .msg-chat.open { transform:translateX(0); pointer-events:auto; }
.app-messages .msg-chat-head { position:relative; flex:none; height:50px; display:flex; align-items:center; justify-content:center; gap:8px; padding:0 52px; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:rgba(255,255,255,.94); }
.app-messages .msg-chat-head .msg-avatar { width:30px; height:30px; font-size:13px; }
.app-messages .msg-chat-name { font-size:16px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-messages .msg-back { position:absolute; left:6px; top:50%; transform:translateY(-50%); border:none; background:transparent; color:var(--accent,#007aff); font-family:inherit; font-size:30px; line-height:1; width:42px; height:42px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-messages .msg-back:active { opacity:.5; }
.app-messages .msg-thread { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:6px; padding:12px 14px 14px; background:var(--card,#fff); -webkit-overflow-scrolling:touch; }
.app-messages .msg-bubble-row { display:flex; width:100%; }
.app-messages .msg-bubble-row.me { justify-content:flex-end; }
.app-messages .msg-bubble-row.them { justify-content:flex-start; }
.app-messages .msg-bubble { max-width:76%; padding:8px 12px 6px; border-radius:18px; font-size:15.5px; line-height:1.32; word-wrap:break-word; overflow-wrap:anywhere; }
.app-messages .msg-bubble.them { background:#e9e9eb; color:#000; border-bottom-left-radius:5px; }
.app-messages .msg-bubble.me { background:#34c759; color:#fff; border-bottom-right-radius:5px; }
.app-messages .msg-at { display:block; margin-top:2px; font-size:10.5px; text-align:right; opacity:.6; }
.app-messages .msg-bubble.me .msg-at { color:rgba(255,255,255,.85); opacity:.9; }
.app-messages .msg-compose { flex:none; display:flex; align-items:flex-end; gap:8px; padding:8px 12px 30px; border-top:.5px solid var(--sep,rgba(60,60,67,.2)); background:rgba(255,255,255,.96); }
.app-messages .msg-input { flex:1; min-width:0; height:36px; border:.5px solid rgba(60,60,67,.25); border-radius:18px; background:#fff; color:#000; font-family:inherit; font-size:15px; padding:0 14px; outline:none; }
.app-messages .msg-input:focus { border-color:var(--accent,#007aff); }
.app-messages .msg-send { flex:none; width:34px; height:34px; border:none; border-radius:50%; background:#34c759; color:#fff; font-family:inherit; font-size:19px; font-weight:700; line-height:1; cursor:pointer; display:flex; align-items:center; justify-content:center; -webkit-tap-highlight-color:transparent; }
.app-messages .msg-send:active { filter:brightness(.88); }
.app-messages .msg-send:disabled { opacity:.35; }
.app-messages .msg-empty { text-align:center; color:var(--sub,rgba(60,60,67,.6)); font-size:14px; padding:30px 20px; }
`;

function initialOf(name) {
  const s = String(name ?? "").trim();
  return s ? s.charAt(0).toUpperCase() : "?";
}

export default {
  id: "messages",
  name: "Messages",
  category: "Social",
  icon: "messages",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-messages", CSS);
    const store = createMessagesStore(ctx.device.openStore("messages"), {
      seed: CONVERSATIONS_SEED,
    });

    const root = h("div", {
      class: "app app-messages",
      "data-testid": "app-messages",
    });

    // ---------- List percakapan ----------
    const countLabel = h("span", { class: "msg-count" });
    const convs = h("div", { class: "msg-convs" });
    const listScreen = h(
      "div",
      { class: "msg-screen msg-list" },
      h("div", { class: "msg-head" }, h("h1", {}, "Messages"), countLabel),
      convs,
    );

    // ---------- Layar chat ----------
    const chatAvatar = h("span", { class: "msg-avatar" });
    const chatName = h("span", { class: "msg-chat-name" });
    const thread = h("div", { class: "msg-thread" });
    const input = h("input", {
      class: "msg-input",
      type: "text",
      placeholder: "iMessage",
      "data-testid": "msg-input",
      autocomplete: "off",
      "aria-label": "Message",
    });
    const sendBtn = h(
      "button",
      {
        class: "msg-send",
        type: "button",
        "data-testid": "msg-send",
        "aria-label": "Send",
        onclick: () => send(),
      },
      "\u2191",
    );
    const backBtn = h(
      "button",
      {
        class: "msg-back",
        type: "button",
        "data-testid": "msg-back",
        "aria-label": "Back",
        onclick: () => closeChat(),
      },
      "\u2039",
    );
    const chatScreen = h(
      "div",
      { class: "msg-screen msg-chat" },
      h("div", { class: "msg-chat-head" }, backBtn, chatAvatar, chatName),
      thread,
      h("div", { class: "msg-compose" }, input, sendBtn),
    );

    root.appendChild(listScreen);
    root.appendChild(chatScreen);

    let activeId = null;

    const scrollBottom = () => {
      thread.scrollTop = thread.scrollHeight;
    };

    const bubble = (m) => {
      const mine = m.from === "me";
      return h(
        "div",
        { class: `msg-bubble-row ${mine ? "me" : "them"}` },
        h(
          "div",
          { class: `msg-bubble ${mine ? "me" : "them"}` },
          h("span", { class: "msg-text" }, m.text),
          h("span", { class: "msg-at" }, m.at),
        ),
      );
    };

    const refreshList = () => {
      clearNode(convs);
      const list = store.list();
      countLabel.textContent = list.length
        ? `${list.length} conversations`
        : "";
      if (!list.length) {
        convs.appendChild(
          h("div", { class: "msg-empty" }, "No conversations yet"),
        );
        return;
      }
      for (const conv of list) {
        const last = conv.messages[conv.messages.length - 1];
        const row = h(
          "button",
          {
            class: "msg-conv",
            type: "button",
            "data-testid": `conversation-${conv.id}`,
            onclick: () => openChat(conv.id),
          },
          h(
            "span",
            {
              class: "msg-avatar",
              style: { background: conv.color || "#8e8e93" },
            },
            initialOf(conv.name),
          ),
          h(
            "span",
            { class: "msg-conv-main" },
            h(
              "span",
              { class: "msg-conv-top" },
              h("span", { class: "msg-conv-name" }, conv.name),
              h("span", { class: "msg-conv-time" }, last ? last.at : ""),
            ),
            h(
              "span",
              { class: "msg-conv-preview" },
              last
                ? `${last.from === "me" ? "You: " : ""}${last.text}`
                : "No messages yet",
            ),
          ),
          h("span", { class: "msg-chevron", "aria-hidden": "true" }, "\u203a"),
        );
        convs.appendChild(row);
      }
    };

    const openChat = (id) => {
      const conv = store.get(id);
      if (!conv) return;
      activeId = id;
      chatName.textContent = conv.name;
      chatAvatar.textContent = initialOf(conv.name);
      chatAvatar.style.background = conv.color || "#8e8e93";
      clearNode(thread);
      for (const m of conv.messages) thread.appendChild(bubble(m));
      chatScreen.classList.add("open");
      scrollBottom();
    };

    const closeChat = () => {
      activeId = null;
      chatScreen.classList.remove("open");
      refreshList();
    };

    const send = () => {
      if (!activeId) return;
      const text = input.value.trim();
      if (!text) return;
      const convId = activeId;
      const msg = store.send(convId, text);
      if (!msg) return;
      input.value = "";
      thread.appendChild(bubble(msg));
      scrollBottom();

      const timer = setTimeout(() => {
        const reply = store.receive(convId, autoReplyFor(text));
        if (!reply) return;
        if (activeId === convId) {
          thread.appendChild(bubble(reply));
          scrollBottom();
        }
        refreshList();
      }, 700);
      ctx.onDispose(() => clearTimeout(timer));
    };

    const onInputKey = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        send();
      }
    };
    input.addEventListener("keydown", onInputKey);
    ctx.onDispose(() => input.removeEventListener("keydown", onInputKey));

    refreshList();
    return root;
  },
};
