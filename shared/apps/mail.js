import { append, clearNode, h, injectStyle } from "../ui.js";
import { formatHM } from "../logic/clock.js";

const CSS = `
.app-mail { position:relative; height:100%; overflow:hidden; background:var(--bg,#f2f2f7); color:var(--fg,#000); }
.app-mail .mail-list { position:absolute; inset:0; display:flex; flex-direction:column; padding-top:calc(var(--status-h,44px) + 4px); }
.app-mail .mail-head { flex:none; display:flex; align-items:flex-end; justify-content:space-between; gap:10px; padding:8px 18px 2px; }
.app-mail .mail-head h1 { margin:0; font-size:34px; line-height:1.12; font-weight:700; letter-spacing:-.6px; }
.app-mail .mail-compose-btn { border:none; background:transparent; color:var(--accent,#007aff); font-family:inherit; font-size:15px; font-weight:600; padding:6px 2px 7px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-mail .mail-compose-btn:active { opacity:.5; }
.app-mail .mail-seg { flex:none; display:flex; gap:2px; margin:8px 16px 6px; padding:2px; border-radius:9px; background:rgba(118,118,128,.14); }
.app-mail .mail-seg button { flex:1; border:none; background:transparent; color:var(--fg,#000); font-family:inherit; font-size:13px; font-weight:500; padding:6px 4px; border-radius:7px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-mail .mail-seg button.on { background:var(--card,#fff); font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,.12); }
.app-mail .mail-seg .mail-badge { display:inline-block; min-width:16px; margin-left:5px; padding:0 4px; border-radius:8px; background:var(--accent,#007aff); color:#fff; font-size:10.5px; line-height:16px; font-weight:600; }
.app-mail .mail-search-wrap { flex:none; padding:2px 16px 8px; }
.app-mail .mail-search { width:100%; box-sizing:border-box; height:34px; border:none; border-radius:10px; background:rgba(118,118,128,.14); color:var(--fg,#000); font-family:inherit; font-size:14.5px; padding:0 12px; outline:none; }
.app-mail .mail-scroll { flex:1; overflow-y:auto; padding:0 14px 44px; -webkit-overflow-scrolling:touch; }
.app-mail .mail-card { background:var(--card,#fff); border-radius:14px; overflow:hidden; }
.app-mail .mail-row { width:100%; display:flex; align-items:flex-start; gap:8px; border:none; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:transparent; color:var(--fg,#000); font-family:inherit; text-align:left; padding:10px 13px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-mail .mail-row:last-child { border-bottom:none; }
.app-mail .mail-row:active { background:var(--card-2,#f2f2f7); }
.app-mail .mail-dot { flex:none; width:8px; height:8px; border-radius:50%; background:var(--accent,#007aff); margin-top:6px; opacity:0; }
.app-mail .mail-row.unread .mail-dot { opacity:1; }
.app-mail .mail-row-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; }
.app-mail .mail-row-top { display:flex; align-items:baseline; justify-content:space-between; gap:8px; }
.app-mail .mail-from { font-size:15px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-mail .mail-row.unread .mail-from { font-weight:700; }
.app-mail .mail-time { flex:none; font-size:11.5px; color:var(--sub,rgba(60,60,67,.6)); }
.app-mail .mail-subject { font-size:13.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-mail .mail-row.unread .mail-subject { font-weight:600; }
.app-mail .mail-preview { font-size:12.5px; color:var(--sub,rgba(60,60,67,.6)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-mail .mail-empty { text-align:center; color:var(--sub,rgba(60,60,67,.6)); font-size:14px; padding:42px 20px; }
.app-mail .mail-overlay { position:absolute; inset:0; z-index:3; display:flex; flex-direction:column; background:var(--bg,#f2f2f7); padding-top:var(--status-h,44px); transition:transform .28s cubic-bezier(.22,.8,.24,1); }
.app-mail .mail-detail { transform:translateX(100%); }
.app-mail .mail-detail.open { transform:translateX(0); }
.app-mail .mail-compose-screen { transform:translateY(100%); z-index:4; }
.app-mail .mail-compose-screen.open { transform:translateY(0); }
.app-mail .mail-overlay-head { flex:none; height:48px; display:flex; align-items:center; gap:8px; padding:0 10px; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:rgba(249,249,249,.94); }
.app-mail .mail-nav-btn { border:none; background:transparent; color:var(--accent,#007aff); font-family:inherit; font-size:16px; padding:8px 4px; cursor:pointer; -webkit-tap-highlight-color:transparent; white-space:nowrap; }
.app-mail .mail-nav-btn:active { opacity:.5; }
.app-mail .mail-nav-btn.destructive { color:#ff3b30; }
.app-mail .mail-overlay-title { flex:1; text-align:center; font-size:16px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-mail .mail-send-btn { font-weight:600; }
.app-mail .mail-detail-scroll { flex:1; overflow-y:auto; padding:16px 18px 44px; -webkit-overflow-scrolling:touch; }
.app-mail .mail-detail-subject { font-size:22px; font-weight:600; line-height:1.25; letter-spacing:-.2px; }
.app-mail .mail-detail-meta { font-size:13px; color:var(--sub,rgba(60,60,67,.6)); margin-top:8px; }
.app-mail .mail-detail-meta b { color:var(--fg,#000); font-weight:600; }
.app-mail .mail-detail-time { font-size:12px; color:var(--sub,rgba(60,60,67,.6)); margin-top:2px; }
.app-mail .mail-detail-body { font-size:15.5px; line-height:1.5; white-space:pre-wrap; overflow-wrap:anywhere; margin-top:18px; }
.app-mail .mail-compose-fields { flex:none; background:var(--card,#fff); border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); }
.app-mail .mail-field { display:flex; align-items:flex-start; gap:8px; padding:10px 14px; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); }
.app-mail .mail-field:last-child { border-bottom:none; }
.app-mail .mail-field label { flex:none; width:58px; font-size:15px; color:var(--sub,rgba(60,60,67,.6)); padding-top:1px; }
.app-mail .mail-field input { flex:1; min-width:0; border:none; outline:none; background:transparent; color:var(--fg,#000); font-family:inherit; font-size:15px; padding:1px 0; }
.app-mail .mail-body-wrap { flex:1; min-height:0; display:flex; background:var(--card,#fff); }
.app-mail .mail-body-wrap textarea { flex:1; width:100%; box-sizing:border-box; min-height:240px; border:none; outline:none; resize:none; background:transparent; color:var(--fg,#000); font-family:inherit; font-size:15px; line-height:1.45; padding:14px 16px 40px; }
`;

const SEED = [
  {
    id: "m1",
    from: "Tim Akira",
    subject: "Build APK hijau",
    body: "Halo tim,\n\nBuild terakhir sukses tanpa error. APK siap diuji di perangkat OPPO A92.\n\nTerima kasih,\nAkira Squad",
    at: "09:12",
    read: false,
  },
  {
    id: "m2",
    from: "Budi",
    subject: "Rapat jam 10",
    body: "Bro, jangan lupa rapat jam 10 di ruang meeting. Bawa laptop dan catatan ya.",
    at: "08:40",
    read: false,
  },
  {
    id: "m3",
    from: "Sari",
    subject: "Menu makan siang",
    body: "Aku pesan nasi padang buat kita berdua. Datang jam 12 ya, jangan telat!",
    at: "Kemarin",
    read: false,
  },
  {
    id: "m4",
    from: "Kantor",
    subject: "Reimburse bulan ini",
    body: "Pengajuan reimburse sudah disetujui. Silakan cek rekening masing-masing paling lambat Jumat.",
    at: "Senin",
    read: false,
  },
];

const SVG_TRASH = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>`;

function oneLine(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export default {
  id: "mail",
  name: "Mail",
  category: "Productivity",
  icon: "mail",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-mail", CSS);

    let box = ctx.storage.get("mailbox", null);
    if (!box || !Array.isArray(box.inbox) || !Array.isArray(box.sent)) {
      box = {
        inbox: SEED.map((m) => ({ ...m })),
        sent: [],
      };
      ctx.storage.set("mailbox", box);
    }
    const save = () => ctx.storage.set("mailbox", box);

    let seq = 0;
    const nextId = (prefix) => `${prefix}_${Date.now().toString(36)}_${++seq}`;

    let folder = "inbox";
    let activeId = null;

    const root = h("div", { class: "app app-mail", "data-testid": "app-mail" });

    // ---------- List ----------
    const inboxBtn = h(
      "button",
      {
        type: "button",
        "data-testid": "mail-folder-inbox",
        onclick: () => setFolder("inbox"),
      },
      "Inbox",
      h("span", { class: "mail-badge" }, "0"),
    );
    const sentBtn = h(
      "button",
      {
        type: "button",
        "data-testid": "mail-folder-sent",
        onclick: () => setFolder("sent"),
      },
      "Sent",
    );
    const seg = h("div", { class: "mail-seg" }, inboxBtn, sentBtn);

    const search = h("input", {
      class: "mail-search",
      type: "search",
      placeholder: "Search Mail",
      "data-testid": "mail-search",
      autocomplete: "off",
      "aria-label": "Search mail",
    });
    const scroll = h("div", { class: "mail-scroll" });

    const listScreen = h(
      "div",
      { class: "mail-list" },
      h(
        "div",
        { class: "mail-head" },
        h("h1", {}, "Mail"),
        h(
          "button",
          {
            class: "mail-compose-btn",
            type: "button",
            "data-testid": "mail-compose",
            onclick: () => openCompose(),
          },
          "Compose",
        ),
      ),
      seg,
      h("div", { class: "mail-search-wrap" }, search),
      scroll,
    );

    // ---------- Detail ----------
    const detailSubject = h("div", { class: "mail-detail-subject" });
    const detailMeta = h("div", { class: "mail-detail-meta" });
    const detailTime = h("div", { class: "mail-detail-time" });
    const detailBody = h("div", { class: "mail-detail-body" });
    const detailScreen = h(
      "div",
      { class: "mail-overlay mail-detail" },
      h(
        "div",
        { class: "mail-overlay-head" },
        h(
          "button",
          {
            class: "mail-nav-btn",
            type: "button",
            "data-testid": "mail-back",
            onclick: () => closeDetail(),
          },
          "\u2039 Back",
        ),
        h("div", { class: "mail-overlay-title" }, "Message"),
        h(
          "button",
          {
            class: "mail-nav-btn destructive",
            type: "button",
            "data-testid": "mail-delete",
            "aria-label": "Delete message",
            onclick: () => deleteActive(),
          },
          h("span", { html: SVG_TRASH }),
        ),
      ),
      h(
        "div",
        { class: "mail-detail-scroll" },
        detailSubject,
        detailMeta,
        detailTime,
        detailBody,
      ),
    );

    // ---------- Compose ----------
    const toInput = h("input", {
      type: "text",
      "data-testid": "mail-to",
      placeholder: "name@example.com",
      autocomplete: "off",
      "aria-label": "To",
    });
    const subjectInput = h("input", {
      type: "text",
      "data-testid": "mail-subject",
      placeholder: "Subject",
      autocomplete: "off",
      "aria-label": "Subject",
    });
    const bodyInput = h("textarea", {
      "data-testid": "mail-body",
      placeholder: "Write your message...",
      "aria-label": "Message body",
    });
    const composeScreen = h(
      "div",
      { class: "mail-overlay mail-compose-screen" },
      h(
        "div",
        { class: "mail-overlay-head" },
        h(
          "button",
          {
            class: "mail-nav-btn",
            type: "button",
            onclick: () => closeCompose(),
          },
          "Cancel",
        ),
        h("div", { class: "mail-overlay-title" }, "New Message"),
        h(
          "button",
          {
            class: "mail-nav-btn mail-send-btn",
            type: "button",
            "data-testid": "mail-send",
            onclick: () => sendMail(),
          },
          "Send",
        ),
      ),
      h(
        "div",
        { class: "mail-compose-fields" },
        h("div", { class: "mail-field" }, h("label", {}, "To:"), toInput),
        h(
          "div",
          { class: "mail-field" },
          h("label", {}, "Subject:"),
          subjectInput,
        ),
      ),
      h("div", { class: "mail-body-wrap" }, bodyInput),
    );

    root.appendChild(listScreen);
    root.appendChild(detailScreen);
    root.appendChild(composeScreen);

    const folderItems = () => box[folder] || [];

    const renderList = () => {
      const unread = box.inbox.filter((m) => !m.read).length;
      const badge = inboxBtn.querySelector(".mail-badge");
      badge.textContent = String(unread);
      badge.style.display = unread ? "inline-block" : "none";
      inboxBtn.classList.toggle("on", folder === "inbox");
      sentBtn.classList.toggle("on", folder === "sent");

      const q = search.value.trim().toLowerCase();
      const items = folderItems().filter((m) => {
        if (!q) return true;
        return (
          String(m.from).toLowerCase().includes(q) ||
          String(m.to || "")
            .toLowerCase()
            .includes(q) ||
          String(m.subject).toLowerCase().includes(q) ||
          String(m.body).toLowerCase().includes(q)
        );
      });

      clearNode(scroll);
      if (!items.length) {
        scroll.appendChild(
          h(
            "div",
            { class: "mail-empty" },
            q
              ? "No Results"
              : folder === "inbox"
                ? "Inbox is empty"
                : "No Sent Mail",
          ),
        );
        return;
      }

      const card = h("div", { class: "mail-card" });
      for (const email of items) {
        const unreadRow = folder === "inbox" && !email.read;
        card.appendChild(
          h(
            "button",
            {
              class: `mail-row${unreadRow ? " unread" : ""}`,
              type: "button",
              "data-testid": `mail-${email.id}`,
              onclick: () => openEmail(email.id),
            },
            h("span", { class: "mail-dot", "aria-hidden": "true" }),
            h(
              "span",
              { class: "mail-row-main" },
              h(
                "span",
                { class: "mail-row-top" },
                h(
                  "span",
                  { class: "mail-from" },
                  folder === "sent"
                    ? `To: ${email.to || "(no recipient)"}`
                    : email.from,
                ),
                h("span", { class: "mail-time" }, email.at),
              ),
              h(
                "span",
                { class: "mail-subject" },
                email.subject || "(no subject)",
              ),
              h("span", { class: "mail-preview" }, oneLine(email.body)),
            ),
          ),
        );
      }
      scroll.appendChild(card);
    };

    const setFolder = (next) => {
      folder = next;
      renderList();
    };

    const openEmail = (id) => {
      const email = folderItems().find((m) => m.id === id);
      if (!email) return;
      activeId = id;
      if (folder === "inbox" && !email.read) {
        email.read = true;
        save();
        renderList();
      }
      detailSubject.textContent = email.subject || "(no subject)";
      clearNode(detailMeta);
      append(detailMeta, [
        h("b", {}, folder === "sent" ? "To: " : "From: "),
        folder === "sent" ? email.to || "(no recipient)" : email.from,
      ]);
      detailTime.textContent = email.at;
      detailBody.textContent = email.body || "";
      detailScreen.classList.add("open");
    };

    const closeDetail = () => {
      activeId = null;
      detailScreen.classList.remove("open");
    };

    const deleteActive = () => {
      if (!activeId) return;
      const list = folderItems();
      const idx = list.findIndex((m) => m.id === activeId);
      if (idx < 0) return;
      list.splice(idx, 1);
      save();
      closeDetail();
      renderList();
      ctx.device.toast("Email dihapus");
    };

    const openCompose = () => {
      toInput.value = "";
      subjectInput.value = "";
      bodyInput.value = "";
      composeScreen.classList.add("open");
    };

    const closeCompose = () => {
      composeScreen.classList.remove("open");
    };

    const sendMail = () => {
      const to = toInput.value.trim();
      const subject = subjectInput.value.trim();
      const body = bodyInput.value;
      if (!to && !subject) {
        ctx.device.toast("Isi To atau Subject terlebih dahulu");
        return;
      }
      const email = {
        id: nextId("sent"),
        from: "Saya",
        to: to || "(no recipient)",
        subject: subject || "(no subject)",
        body: body.trim(),
        at: formatHM(new Date()),
        read: true,
      };
      box.sent.unshift(email);
      save();
      closeCompose();
      folder = "sent";
      renderList();
      ctx.device.toast("Email terkirim");
    };

    const onSearch = () => renderList();
    search.addEventListener("input", onSearch);
    ctx.onDispose(() => search.removeEventListener("input", onSearch));

    renderList();
    return root;
  },
};
