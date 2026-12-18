import { h, injectStyle, clearNode } from "../ui.js";
import { createNotesStore, noteTitle, notePreview } from "../logic/notes.js";
import { formatHM, formatDateShort } from "../logic/clock.js";

const CSS = `
.app-notes { height:100%; display:flex; flex-direction:column; background:var(--bg, #f2f2f7); color:var(--fg, #000); overflow:hidden; }
.app-notes .notes-view { flex:1; min-height:0; display:flex; flex-direction:column; }
.app-notes .notes-view.hidden { display:none; }
.app-notes .notes-head { flex:none; display:flex; align-items:flex-end; justify-content:space-between; gap:12px; padding:calc(var(--status-h, 44px) + 6px) 18px 8px; }
.app-notes .notes-h1 { margin:0; font-size:34px; font-weight:700; letter-spacing:-.6px; }
.app-notes .notes-new { flex:none; border:none; border-radius:999px; background:var(--accent, #007aff); color:#fff; font:inherit; font-size:15px; font-weight:600; padding:8px 15px; cursor:pointer; }
.app-notes .notes-new:active { opacity:.75; }
.app-notes .notes-search-wrap { flex:none; padding:0 16px 10px; }
.app-notes .notes-search { width:100%; box-sizing:border-box; border:none; border-radius:10px; background:rgba(118,118,128,.14); color:var(--fg, #000); font:inherit; font-size:16px; padding:9px 12px; outline:none; -webkit-appearance:none; }
.app-notes .notes-search::placeholder { color:var(--sub, rgba(60,60,67,.6)); }
.app-notes .notes-list { flex:1; min-height:0; overflow-y:auto; padding:0 16px calc(30px + env(safe-area-inset-bottom, 0px)); }
.app-notes .notes-row { background:var(--card, #fff); border-radius:12px; padding:12px 14px; margin-bottom:8px; cursor:pointer; }
.app-notes .notes-row:active { opacity:.72; }
.app-notes .notes-row-title { font-size:16px; font-weight:600; margin-bottom:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-notes .notes-row-sub { font-size:12px; color:var(--sub, rgba(60,60,67,.6)); margin-bottom:5px; }
.app-notes .notes-row-preview { font-size:13px; color:var(--sub, rgba(60,60,67,.6)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-notes .notes-empty { color:var(--sub, rgba(60,60,67,.6)); text-align:center; padding:56px 20px; font-size:15px; }
.app-notes .notes-empty-sub { margin-top:6px; font-size:13px; }

.app-notes .notes-editor { flex:1; min-height:0; display:flex; flex-direction:column; }
.app-notes .notes-editor.hidden { display:none; }
.app-notes .notes-nav { flex:none; display:flex; align-items:center; justify-content:space-between; padding:calc(var(--status-h, 44px) + 4px) 12px 6px; border-bottom:.5px solid var(--sep, rgba(60,60,67,.2)); }
.app-notes .notes-back { border:none; background:transparent; color:var(--accent, #007aff); font:inherit; font-size:17px; padding:6px 4px; cursor:pointer; }
.app-notes .notes-back:active { opacity:.6; }
.app-notes .notes-del { border:none; background:transparent; color:#ff3b30; font:inherit; font-size:16px; padding:6px 4px; cursor:pointer; }
.app-notes .notes-del:active { opacity:.6; }
.app-notes .notes-editor-body { flex:1; min-height:0; overflow-y:auto; padding:10px 18px calc(30px + env(safe-area-inset-bottom, 0px)); }
.app-notes .notes-title-input { width:100%; box-sizing:border-box; border:none; background:transparent; color:var(--fg, #000); font:inherit; font-size:26px; font-weight:700; letter-spacing:-.4px; outline:none; padding:6px 0; }
.app-notes .notes-title-input::placeholder { color:var(--sub, rgba(60,60,67,.6)); }
.app-notes .notes-meta { font-size:12px; color:var(--sub, rgba(60,60,67,.6)); padding:2px 0 10px; min-height:16px; }
.app-notes .notes-body-input { display:block; width:100%; box-sizing:border-box; min-height:46vh; border:none; background:transparent; color:var(--fg, #000); font:inherit; font-size:16px; line-height:1.45; outline:none; resize:none; padding:6px 0; }
.app-notes .notes-body-input::placeholder { color:var(--sub, rgba(60,60,67,.6)); }
`;

function whenLabel(ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return "Today, " + formatHM(d);
  return formatDateShort(d) + " " + d.getFullYear();
}

export default {
  id: "notes",
  name: "Notes",
  category: "Productivity",
  icon: "notes",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-notes", CSS);

    const now = Date.now();
    const store = createNotesStore(ctx.storage, {
      seed: [
        {
          title: "Belanja Mingguan",
          body: "Beras 5 kg\nTelur 1 kg\nSabun cuci piring\nKopi bubuk",
          createdAt: now - 7200000,
          updatedAt: now - 7200000,
        },
        {
          title: "Ide Proyek",
          body: "Bikin lab iOS ringan untuk OPPO A92.\nFokus ke WebView + vanilla JS tanpa npm.",
          createdAt: now - 86400000,
          updatedAt: now - 86400000,
        },
      ],
    });

    let currentId = null;

    const search = h("input", {
      class: "notes-search",
      type: "search",
      placeholder: "Search",
      "data-testid": "notes-search",
      "aria-label": "Search notes",
      oninput: () => renderList(),
    });

    const listEl = h("div", { class: "notes-list" });

    const listView = h(
      "div",
      { class: "notes-view" },
      h(
        "div",
        { class: "notes-head" },
        h("h1", { class: "notes-h1" }, "Notes"),
        h(
          "button",
          {
            class: "notes-new",
            type: "button",
            "data-testid": "notes-new",
            onclick: newNote,
          },
          "+ New",
        ),
      ),
      h("div", { class: "notes-search-wrap" }, search),
      listEl,
    );

    const titleInput = h("input", {
      class: "notes-title-input",
      type: "text",
      placeholder: "Title",
      "data-testid": "note-title",
      "aria-label": "Note title",
      oninput: saveCurrent,
    });
    const bodyInput = h("textarea", {
      class: "notes-body-input",
      placeholder: "Start writing…",
      "data-testid": "note-body",
      "aria-label": "Note body",
      oninput: saveCurrent,
    });
    const meta = h("div", { class: "notes-meta" });

    const editorView = h(
      "div",
      { class: "notes-editor hidden" },
      h(
        "div",
        { class: "notes-nav" },
        h(
          "button",
          {
            class: "notes-back",
            type: "button",
            "data-testid": "note-back",
            onclick: closeEditor,
          },
          "‹ Notes",
        ),
        h(
          "button",
          {
            class: "notes-del",
            type: "button",
            "data-testid": "note-delete",
            onclick: deleteCurrent,
          },
          "Delete",
        ),
      ),
      h("div", { class: "notes-editor-body" }, titleInput, meta, bodyInput),
    );

    const root = h("div", { class: "app app-notes" }, listView, editorView);

    function saveCurrent() {
      if (!currentId) return;
      const updated = store.update(currentId, {
        title: titleInput.value,
        body: bodyInput.value,
      });
      if (updated) meta.textContent = "Edited " + whenLabel(updated.updatedAt);
    }

    function renderList() {
      const query = String(search.value || "");
      const items = store.search(query);
      clearNode(listEl);
      if (!items.length) {
        listEl.appendChild(
          h(
            "div",
            { class: "notes-empty" },
            query.trim() ? "No Results" : "No Notes",
            h(
              "div",
              { class: "notes-empty-sub" },
              query.trim() ? "Try another keyword." : "Tap New to create one.",
            ),
          ),
        );
        return;
      }
      for (const note of items) {
        listEl.appendChild(
          h(
            "div",
            {
              class: "notes-row",
              role: "button",
              tabindex: "0",
              "data-testid": "note-row-" + note.id,
              onclick: () => openNote(note.id),
            },
            h("div", { class: "notes-row-title" }, noteTitle(note)),
            h("div", { class: "notes-row-sub" }, whenLabel(note.updatedAt)),
            h("div", { class: "notes-row-preview" }, notePreview(note)),
          ),
        );
      }
    }

    function openNote(id) {
      const note = store.get(id);
      if (!note) return;
      currentId = id;
      titleInput.value = note.title;
      bodyInput.value = note.body;
      meta.textContent = "Edited " + whenLabel(note.updatedAt);
      listView.classList.add("hidden");
      editorView.classList.remove("hidden");
      titleInput.focus();
    }

    function newNote() {
      const note = store.create({ title: "", body: "" });
      openNote(note.id);
    }

    function closeEditor() {
      if (currentId) {
        const note = store.get(currentId);
        if (note) {
          const title = titleInput.value.trim();
          const body = bodyInput.value.trim();
          if (!title && !body) {
            store.remove(currentId);
          } else {
            store.update(currentId, {
              title: titleInput.value,
              body: bodyInput.value,
            });
          }
        }
      }
      currentId = null;
      editorView.classList.add("hidden");
      listView.classList.remove("hidden");
      renderList();
    }

    function deleteCurrent() {
      if (!currentId) return;
      store.remove(currentId);
      currentId = null;
      editorView.classList.add("hidden");
      listView.classList.remove("hidden");
      renderList();
      ctx.device.toast("Note deleted");
    }

    renderList();
    return root;
  },
};
