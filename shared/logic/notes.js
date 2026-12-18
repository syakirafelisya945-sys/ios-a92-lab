// Catatan: CRUD + pencarian, tersimpan di store.

export function createNotesStore(
  store,
  { now = () => Date.now(), seed = [], idGen } = {},
) {
  let counter = 0;
  const nextId = idGen || (() => `note_${now()}_${++counter}`);
  let notes = store.get("notes", null);
  if (!Array.isArray(notes)) {
    notes = seed.map((n) => ({
      id: n.id || nextId(),
      title: n.title || "",
      body: n.body || "",
      createdAt: n.createdAt ?? now(),
      updatedAt: n.updatedAt ?? now(),
    }));
    store.set("notes", notes);
  }

  const save = () => store.set("notes", notes);
  const sort = () => notes.sort((a, b) => b.updatedAt - a.updatedAt);

  return {
    list() {
      sort();
      return notes.map((n) => ({ ...n }));
    },
    get(id) {
      const n = notes.find((x) => x.id === id);
      return n ? { ...n } : null;
    },
    create({ title = "", body = "" } = {}) {
      const t = now();
      const note = { id: nextId(), title, body, createdAt: t, updatedAt: t };
      notes.push(note);
      save();
      return { ...note };
    },
    update(id, patch) {
      const n = notes.find((x) => x.id === id);
      if (!n) return null;
      if (typeof patch.title === "string") n.title = patch.title;
      if (typeof patch.body === "string") n.body = patch.body;
      n.updatedAt = now();
      save();
      return { ...n };
    },
    remove(id) {
      const before = notes.length;
      notes = notes.filter((n) => n.id !== id);
      if (notes.length !== before) {
        save();
        return true;
      }
      return false;
    },
    search(q) {
      const s = String(q ?? "")
        .trim()
        .toLowerCase();
      if (!s) return this.list();
      return this.list().filter(
        (n) =>
          n.title.toLowerCase().includes(s) || n.body.toLowerCase().includes(s),
      );
    },
  };
}

export function noteTitle(note) {
  const first = (note.body || "")
    .split("\n")
    .map((x) => x.trim())
    .find(Boolean);
  return (note.title || "").trim() || first || "Catatan Baru";
}

export function notePreview(note) {
  const lines = (note.body || "")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  if ((note.title || "").trim() && lines[0] === note.title.trim())
    lines.shift();
  return lines.join(" ").slice(0, 80) || "Tidak ada teks tambahan";
}
