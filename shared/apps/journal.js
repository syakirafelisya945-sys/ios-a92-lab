import { h, injectStyle, clearNode } from "../ui.js";

const CSS = `
.app-journal { height:100%; overflow-y:auto; background:var(--bg); color:var(--fg); padding:calc(var(--status-h) + 10px) 16px 30px; }
.app-journal .journal-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; }
.app-journal .journal-head h1 { margin:0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-journal .journal-head p { margin:2px 0 0; font-size:13px; color:var(--sub); }
.app-journal .journal-new { border:none; background:#ff9f0a; color:#fff; font:inherit; font-size:14px; font-weight:700; padding:9px 15px; border-radius:20px; cursor:pointer; white-space:nowrap; }
.app-journal .journal-list { margin-top:18px; display:flex; flex-direction:column; gap:10px; }
.app-journal .journal-card { display:flex; align-items:center; gap:12px; width:100%; text-align:left; border:none; background:var(--card); color:var(--fg); font:inherit; border-radius:16px; padding:14px; cursor:pointer; box-shadow:0 1px 2px rgba(0,0,0,.05); }
.app-journal .journal-card:active { background:var(--card-2); }
.app-journal .journal-mood { flex:0 0 auto; width:44px; height:44px; border-radius:50%; background:rgba(255,159,10,.14); display:flex; align-items:center; justify-content:center; font-size:22px; }
.app-journal .journal-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
.app-journal .journal-row-top { display:flex; align-items:baseline; justify-content:space-between; gap:10px; }
.app-journal .journal-title { font-size:16px; font-weight:700; letter-spacing:-.2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.app-journal .journal-date { flex:0 0 auto; font-size:11px; color:var(--sub); }
.app-journal .journal-preview { font-size:13px; color:var(--sub); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.app-journal .journal-chev { color:var(--sub); font-size:20px; opacity:.5; }
.app-journal .journal-empty { margin-top:24px; background:var(--card); border-radius:16px; padding:36px 20px; text-align:center; color:var(--sub); font-size:15px; }
.app-journal .journal-nav { display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; }
.app-journal .journal-cancel { border:none; background:none; color:var(--accent); font:inherit; font-size:16px; cursor:pointer; padding:4px 0; }
.app-journal .journal-nav-title { font-size:16px; font-weight:700; }
.app-journal .journal-save { border:none; background:none; color:var(--accent); font:inherit; font-size:16px; font-weight:700; cursor:pointer; padding:4px 0; }
.app-journal .journal-field { background:var(--card); border-radius:16px; padding:4px 16px; margin-bottom:12px; }
.app-journal .journal-title-input { width:100%; box-sizing:border-box; border:none; background:transparent; color:var(--fg); font:inherit; font-size:21px; font-weight:700; padding:13px 0 6px; outline:none; }
.app-journal .journal-meta { font-size:11px; color:var(--sub); padding-bottom:12px; }
.app-journal .journal-moods { display:flex; gap:10px; margin:2px 0 12px; }
.app-journal .journal-mood-btn { flex:1; border:2px solid transparent; background:var(--card); border-radius:13px; padding:10px 0; font-size:24px; line-height:1; cursor:pointer; }
.app-journal .journal-mood-btn.on { border-color:#ff9f0a; background:rgba(255,159,10,.12); transform:translateY(-1px); }
.app-journal .journal-body { width:100%; box-sizing:border-box; min-height:230px; border:none; border-radius:16px; background:var(--card); color:var(--fg); font:inherit; font-size:16px; line-height:1.55; padding:16px; outline:none; resize:vertical; }
.app-journal .journal-body:focus, .app-journal .journal-title-input:focus { box-shadow:inset 0 0 0 2px rgba(255,159,10,.5); }
.app-journal .journal-delete { width:100%; margin-top:16px; border:none; border-radius:13px; padding:15px; background:rgba(255,59,48,.12); color:#ff3b30; font:inherit; font-size:16px; font-weight:600; cursor:pointer; }
.app-journal .journal-hint { margin:10px 4px 0; font-size:11px; color:var(--sub); text-align:center; }
`;

const MOODS = ["😊", "🥰", "😌", "😔", "😤"];
const MOOD_LABELS = ["Happy", "Loved", "Calm", "Sad", "Angry"];

function seedEntries() {
  return [
    {
      id: "j_seed_1",
      title: "Pagi yang Tenang",
      body: "Hari ini saya bangun lebih awal dan sempat menikmati kopi sebelum matahari terbit. Suara burung di halaman terdengar lebih jelas dari biasanya. Rasanya seperti dunia memberi jeda kecil sebelum semua urusan dimulai.",
      mood: "😌",
      date: "2026-12-17T07:15:00.000Z",
    },
    {
      id: "j_seed_2",
      title: "Rapat yang Panjang",
      body: "Rapat sore tadi berjalan hampir dua jam. Banyak ide bagus, tapi keputusan akhirnya ditunda lagi. Saya pulang dengan kepala penuh dan perut kosong. Besok saya ingin menyusun catatan yang lebih rapi supaya diskusi berikutnya lebih cepat.",
      mood: "😔",
      date: "2026-12-15T20:40:00.000Z",
    },
  ];
}

function fmtDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function preview(body) {
  const text = String(body || "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 92
    ? text.slice(0, 92).trimEnd() + "…"
    : text || "Belum ada isi.";
}

export default {
  id: "journal",
  name: "Journal",
  category: "Productivity",
  icon: "journal",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-journal", CSS);

    let entries = ctx.storage.get("entries", null);
    if (!Array.isArray(entries)) entries = seedEntries();
    entries = entries.filter(
      (e) => e && typeof e === "object" && typeof e.id === "string",
    );

    let view = "list";
    let editing = null;

    const save = () => ctx.storage.set("entries", entries);
    const sorted = () =>
      [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
    const root = h("div", { class: "app app-journal" });

    const render = () => {
      clearNode(root);
      root.appendChild(view === "editor" ? editorView() : listView());
    };

    const listView = () => {
      const rows = sorted().map((entry, i) =>
        h(
          "button",
          {
            class: "journal-card",
            type: "button",
            "data-testid": `journal-entry-${i}`,
            onclick: () => {
              editing = entry;
              view = "editor";
              render();
            },
          },
          h("span", { class: "journal-mood" }, entry.mood || "😊"),
          h(
            "span",
            { class: "journal-main" },
            h(
              "span",
              { class: "journal-row-top" },
              h("span", { class: "journal-title" }, entry.title || "Untitled"),
              h("span", { class: "journal-date" }, fmtDate(entry.date)),
            ),
            h("span", { class: "journal-preview" }, preview(entry.body)),
          ),
          h("span", { class: "journal-chev" }, "›"),
        ),
      );

      return h(
        "div",
        {},
        h(
          "div",
          { class: "journal-head" },
          h(
            "div",
            {},
            h("h1", {}, "Journal"),
            h(
              "p",
              {},
              `${entries.length} entr${entries.length === 1 ? "y" : "ies"} · tersimpan lokal`,
            ),
          ),
          h(
            "button",
            {
              class: "journal-new",
              type: "button",
              "data-testid": "journal-new",
              onclick: () => {
                editing = null;
                view = "editor";
                render();
              },
            },
            "New Entry",
          ),
        ),
        rows.length
          ? h("div", { class: "journal-list" }, rows)
          : h(
              "div",
              { class: "journal-empty" },
              "Belum ada catatan. Mulai dengan New Entry.",
            ),
      );
    };

    const editorView = () => {
      const isEdit = !!editing;
      let mood =
        editing && MOODS.includes(editing.mood) ? editing.mood : MOODS[0];
      const moodBtns = [];

      const setMood = (m) => {
        mood = m;
        moodBtns.forEach((b) => {
          const on = b.dataset.mood === m;
          b.classList.toggle("on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      };

      for (let i = 0; i < MOODS.length; i++) {
        const m = MOODS[i];
        moodBtns.push(
          h(
            "button",
            {
              class: "journal-mood-btn" + (m === mood ? " on" : ""),
              type: "button",
              "data-mood": m,
              "aria-label": MOOD_LABELS[i],
              "aria-pressed": m === mood ? "true" : "false",
              "data-testid": `journal-mood-${i}`,
              onclick: () => setMood(m),
            },
            m,
          ),
        );
      }

      const titleInput = h("input", {
        class: "journal-title-input",
        type: "text",
        placeholder: "Title",
        maxlength: "80",
        value: editing ? editing.title || "" : "",
        "data-testid": "journal-title",
      });
      const bodyInput = h(
        "textarea",
        {
          class: "journal-body",
          placeholder: "Write your thoughts…",
          "data-testid": "journal-body",
        },
        editing ? editing.body || "" : "",
      );

      const close = () => {
        editing = null;
        view = "list";
        render();
      };

      const saveEntry = () => {
        const title = titleInput.value.trim();
        const body = bodyInput.value.trim();
        if (!title && !body) {
          ctx.device.toast("Add a title or some text first");
          titleInput.focus();
          return;
        }
        const now = new Date().toISOString();
        const wasEdit = !!editing;
        if (editing) {
          editing.title = title || "Untitled";
          editing.body = body;
          editing.mood = mood;
          editing.date = now;
        } else {
          entries.push({
            id: `j_${Date.now().toString(36)}`,
            title: title || "Untitled",
            body,
            mood,
            date: now,
          });
        }
        save();
        editing = null;
        view = "list";
        render();
        ctx.device.toast(wasEdit ? "Entry updated" : "Entry saved");
      };

      const deleteEntry = () => {
        if (!editing) return;
        entries = entries.filter((e) => e.id !== editing.id);
        save();
        editing = null;
        view = "list";
        render();
        ctx.device.toast("Entry deleted");
      };

      return h(
        "div",
        {},
        h(
          "div",
          { class: "journal-nav" },
          h(
            "button",
            { class: "journal-cancel", type: "button", onclick: close },
            "Cancel",
          ),
          h(
            "span",
            { class: "journal-nav-title" },
            isEdit ? "Edit Entry" : "New Entry",
          ),
          h(
            "button",
            {
              class: "journal-save",
              type: "button",
              "data-testid": "journal-save",
              onclick: saveEntry,
            },
            "Save",
          ),
        ),
        h(
          "div",
          { class: "journal-field" },
          titleInput,
          h(
            "div",
            { class: "journal-meta" },
            fmtDate(editing ? editing.date : new Date().toISOString()),
          ),
        ),
        h("div", { class: "journal-moods" }, moodBtns),
        bodyInput,
        isEdit
          ? h(
              "button",
              {
                class: "journal-delete",
                type: "button",
                "data-testid": "journal-delete",
                onclick: deleteEntry,
              },
              "Delete Entry",
            )
          : null,
        h(
          "p",
          { class: "journal-hint" },
          isEdit
            ? "Perubahan disimpan di perangkat ini."
            : "Entri baru disimpan di perangkat ini.",
        ),
      );
    };

    render();
    return root;
  },
};
