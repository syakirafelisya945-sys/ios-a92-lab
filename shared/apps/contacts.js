import { clearNode, h, injectStyle } from "../ui.js";

const CSS = `
.app-contacts { position:relative; height:100%; overflow:hidden; background:var(--bg,#f2f2f7); color:var(--fg,#000); }
.app-contacts .contacts-list { position:absolute; inset:0; display:flex; flex-direction:column; padding-top:calc(var(--status-h,44px) + 4px); }
.app-contacts .contacts-head { flex:none; padding:6px 18px 4px; }
.app-contacts .contacts-head h1 { margin:0; font-size:34px; line-height:1.12; font-weight:700; letter-spacing:-.6px; }
.app-contacts .contacts-search-wrap { flex:none; padding:6px 16px 8px; }
.app-contacts .contacts-search { width:100%; box-sizing:border-box; height:36px; border:none; border-radius:10px; background:rgba(118,118,128,.14); color:var(--fg,#000); font-family:inherit; font-size:15px; padding:0 12px 0 34px; outline:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238e8e93' stroke-width='2.4' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='6.5'/%3E%3Cpath d='M16 16l4.5 4.5'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-size:15px 15px; background-position:12px center; }
.app-contacts .contacts-scroll { flex:1; overflow-y:auto; padding:0 14px 44px; -webkit-overflow-scrolling:touch; }
.app-contacts .contacts-letter { font-size:12.5px; font-weight:600; color:var(--sub,rgba(60,60,67,.6)); padding:12px 14px 5px; letter-spacing:.4px; }
.app-contacts .contacts-card { background:var(--card,#fff); border-radius:14px; overflow:hidden; }
.app-contacts .contact-row { width:100%; display:flex; align-items:center; gap:12px; border:none; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:transparent; color:var(--fg,#000); font-family:inherit; text-align:left; padding:9px 14px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-contacts .contact-row:last-child { border-bottom:none; }
.app-contacts .contact-row:active { background:var(--card-2,#f2f2f7); }
.app-contacts .contact-avatar { flex:none; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; font-size:16px; font-weight:600; }
.app-contacts .contact-main { flex:1; min-width:0; }
.app-contacts .contact-name { font-size:15.5px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-contacts .contact-phone { font-size:12.5px; color:var(--sub,rgba(60,60,67,.6)); margin-top:1px; }
.app-contacts .contact-chevron { flex:none; color:rgba(60,60,67,.35); font-size:20px; line-height:1; }
.app-contacts .contacts-empty { text-align:center; color:var(--sub,rgba(60,60,67,.6)); font-size:14px; padding:40px 20px; }
.app-contacts .contact-detail { position:absolute; inset:0; z-index:2; display:flex; flex-direction:column; background:var(--bg,#f2f2f7); transform:translateX(100%); transition:transform .28s cubic-bezier(.22,.8,.24,1); padding-top:var(--status-h,44px); }
.app-contacts .contact-detail.open { transform:translateX(0); }
.app-contacts .contact-detail-head { flex:none; height:48px; display:flex; align-items:center; padding:0 8px; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); background:rgba(249,249,249,.94); }
.app-contacts .contact-back { border:none; background:transparent; color:var(--accent,#007aff); font-family:inherit; font-size:16px; padding:8px 6px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-contacts .contact-back:active { opacity:.5; }
.app-contacts .contact-detail-scroll { flex:1; overflow-y:auto; padding:18px 18px 44px; -webkit-overflow-scrolling:touch; }
.app-contacts .contact-hero { display:flex; flex-direction:column; align-items:center; gap:10px; padding:6px 0 18px; }
.app-contacts .contact-hero .contact-avatar { width:96px; height:96px; font-size:38px; box-shadow:0 6px 18px rgba(0,0,0,.12); }
.app-contacts .contact-hero-name { font-size:26px; font-weight:600; text-align:center; letter-spacing:-.3px; }
.app-contacts .contact-hero-sub { font-size:12.5px; color:var(--sub,rgba(60,60,67,.6)); margin-top:-6px; }
.app-contacts .contact-actions { display:flex; gap:12px; margin:0 0 18px; }
.app-contacts .contact-action { flex:1; border:none; border-radius:13px; padding:11px 10px; font-family:inherit; font-size:15px; font-weight:600; display:flex; align-items:center; justify-content:center; gap:7px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.app-contacts .contact-action svg { width:18px; height:18px; display:block; }
.app-contacts .contact-action.message { background:rgba(0,122,255,.13); color:var(--accent,#007aff); }
.app-contacts .contact-action.call { background:rgba(52,199,89,.16); color:#248a3d; }
.app-contacts .contact-action:active { filter:brightness(.92); }
.app-contacts .contact-info { background:var(--card,#fff); border-radius:14px; overflow:hidden; }
.app-contacts .contact-info-row { padding:10px 16px; border-bottom:.5px solid var(--sep,rgba(60,60,67,.2)); }
.app-contacts .contact-info-row:last-child { border-bottom:none; }
.app-contacts .contact-info-label { font-size:11.5px; color:var(--sub,rgba(60,60,67,.6)); text-transform:lowercase; letter-spacing:.2px; }
.app-contacts .contact-info-value { font-size:16.5px; margin-top:2px; word-break:break-word; }
`;

const SVG_MESSAGE = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2z"/></svg>`;
const SVG_PHONE = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>`;

const CONTACTS = [
  {
    id: "budi",
    name: "Budi Santoso",
    phone: "0812-1111-2222",
    email: "budi@example.com",
    color: "#34c759",
  },
  {
    id: "sari",
    name: "Sari Dewi",
    phone: "0813-3333-4444",
    email: "sari@example.com",
    color: "#ff9500",
  },
  {
    id: "ibu",
    name: "Ibu",
    phone: "0811-5555-6666",
    email: "ibu@example.com",
    color: "#ff2d55",
  },
  {
    id: "kantor",
    name: "Kantor",
    phone: "021-777-888",
    email: "kantor@example.com",
    color: "#5856d6",
  },
  {
    id: "andi",
    name: "Andi Pratama",
    phone: "0857-1234-5678",
    email: "andi@example.com",
    color: "#007aff",
  },
  {
    id: "rina",
    name: "Rina Marlina",
    phone: "0821-9876-5432",
    email: "rina@example.com",
    color: "#af52de",
  },
  {
    id: "joko",
    name: "Joko Susilo",
    phone: "0812-3456-7890",
    email: "joko@example.com",
    color: "#5ac8fa",
  },
  {
    id: "tim",
    name: "Tim Akira",
    phone: "0812-0000-9999",
    email: "tim@akira.dev",
    color: "#ff3b30",
  },
];

function initialOf(name) {
  const s = String(name ?? "").trim();
  return s ? s.charAt(0).toUpperCase() : "?";
}

export default {
  id: "contacts",
  name: "Contacts",
  category: "Productivity",
  icon: "contacts",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-contacts", CSS);

    const sorted = [...CONTACTS].sort((a, b) =>
      a.name.localeCompare(b.name, "id"),
    );

    const root = h("div", {
      class: "app app-contacts",
      "data-testid": "app-contacts",
    });

    const search = h("input", {
      class: "contacts-search",
      type: "search",
      placeholder: "Search",
      "data-testid": "contacts-search",
      autocomplete: "off",
      "aria-label": "Search contacts",
    });
    const scroll = h("div", { class: "contacts-scroll" });

    const listScreen = h(
      "div",
      { class: "contacts-list" },
      h("div", { class: "contacts-head" }, h("h1", {}, "Contacts")),
      h("div", { class: "contacts-search-wrap" }, search),
      scroll,
    );

    // ---------- Detail ----------
    const detailAvatar = h("div", { class: "contact-avatar" });
    const detailName = h("div", { class: "contact-hero-name" });
    const detailPhone = h("div", { class: "contact-info-value" });
    const detailEmail = h("div", { class: "contact-info-value" });
    const detailScreen = h(
      "div",
      { class: "contact-detail" },
      h(
        "div",
        { class: "contact-detail-head" },
        h(
          "button",
          {
            class: "contact-back",
            type: "button",
            "data-testid": "contact-back",
            onclick: () => closeDetail(),
          },
          "\u2039 Contacts",
        ),
      ),
      h(
        "div",
        { class: "contact-detail-scroll" },
        h(
          "div",
          { class: "contact-hero" },
          detailAvatar,
          detailName,
          h("div", { class: "contact-hero-sub" }, "Contact"),
        ),
        h(
          "div",
          { class: "contact-actions" },
          h(
            "button",
            {
              class: "contact-action message",
              type: "button",
              "data-testid": "contact-message",
              onclick: () => messageContact(),
            },
            h("span", { html: SVG_MESSAGE }),
            "message",
          ),
          h(
            "button",
            {
              class: "contact-action call",
              type: "button",
              "data-testid": "contact-call",
              onclick: () => callContact(),
            },
            h("span", { html: SVG_PHONE }),
            "call",
          ),
        ),
        h(
          "div",
          { class: "contact-info" },
          h(
            "div",
            { class: "contact-info-row" },
            h("div", { class: "contact-info-label" }, "mobile"),
            detailPhone,
          ),
          h(
            "div",
            { class: "contact-info-row" },
            h("div", { class: "contact-info-label" }, "email"),
            detailEmail,
          ),
        ),
      ),
    );

    let activeContact = null;

    const openDetail = (contact) => {
      activeContact = contact;
      detailAvatar.textContent = initialOf(contact.name);
      detailAvatar.style.background = contact.color;
      detailName.textContent = contact.name;
      detailPhone.textContent = contact.phone;
      detailEmail.textContent = contact.email;
      detailScreen.classList.add("open");
    };

    const closeDetail = () => {
      activeContact = null;
      detailScreen.classList.remove("open");
    };

    const callContact = () => {
      if (!activeContact) return;
      const num = activeContact.phone;
      if (ctx.bridge.native) {
        const res = ctx.bridge.dial(num);
        ctx.device.toast(
          res && res.ok === false && res.message
            ? res.message
            : `Memanggil ${num}`,
        );
      } else {
        ctx.device.openApp("phone", { number: num });
      }
    };

    const messageContact = () => {
      if (!activeContact) return;
      ctx.device.openApp("messages");
    };

    const contactRow = (c) =>
      h(
        "button",
        {
          class: "contact-row",
          type: "button",
          "data-testid": `contact-${c.id}`,
          onclick: () => openDetail(c),
        },
        h(
          "span",
          { class: "contact-avatar", style: { background: c.color } },
          initialOf(c.name),
        ),
        h(
          "span",
          { class: "contact-main" },
          h("span", { class: "contact-name" }, c.name),
          h("span", { class: "contact-phone" }, c.phone),
        ),
        h(
          "span",
          { class: "contact-chevron", "aria-hidden": "true" },
          "\u203a",
        ),
      );

    const renderList = () => {
      const q = search.value.trim().toLowerCase();
      clearNode(scroll);

      const matches = q
        ? sorted.filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.phone.toLowerCase().includes(q) ||
              c.email.toLowerCase().includes(q),
          )
        : sorted;

      if (!matches.length) {
        scroll.appendChild(
          h("div", { class: "contacts-empty" }, "No Contacts"),
        );
        return;
      }

      if (q) {
        const card = h("div", { class: "contacts-card" });
        for (const c of matches) card.appendChild(contactRow(c));
        scroll.appendChild(card);
        return;
      }

      const groups = new Map();
      for (const c of matches) {
        const letter = initialOf(c.name);
        if (!groups.has(letter)) groups.set(letter, []);
        groups.get(letter).push(c);
      }
      for (const [letter, items] of groups) {
        const card = h("div", { class: "contacts-card" });
        for (const c of items) card.appendChild(contactRow(c));
        scroll.appendChild(
          h(
            "div",
            { class: "contacts-section" },
            h("div", { class: "contacts-letter" }, letter),
            card,
          ),
        );
      }
    };

    const onSearch = () => renderList();
    search.addEventListener("input", onSearch);
    ctx.onDispose(() => search.removeEventListener("input", onSearch));

    renderList();
    root.appendChild(listScreen);
    root.appendChild(detailScreen);
    return root;
  },
};
