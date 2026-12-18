// Pengingat (Reminders): daftar tugas dengan status selesai.

export function createRemindersStore(
  store,
  { now = () => Date.now(), seed = [], idGen } = {},
) {
  let counter = 0;
  const nextId = idGen || (() => `rem_${now()}_${++counter}`);
  let items = store.get("items", null);
  if (!Array.isArray(items)) {
    items = seed.map((it) => ({
      id: it.id || nextId(),
      text: it.text || "",
      done: !!it.done,
      createdAt: it.createdAt ?? now(),
    }));
    store.set("items", items);
  }
  const save = () => store.set("items", items);
  return {
    list() {
      return items.map((x) => ({ ...x }));
    },
    add(text) {
      const t = String(text ?? "").trim();
      if (!t) return null;
      const item = { id: nextId(), text: t, done: false, createdAt: now() };
      items.push(item);
      save();
      return { ...item };
    },
    toggle(id) {
      const it = items.find((x) => x.id === id);
      if (!it) return null;
      it.done = !it.done;
      save();
      return { ...it };
    },
    remove(id) {
      const before = items.length;
      items = items.filter((x) => x.id !== id);
      if (items.length !== before) {
        save();
        return true;
      }
      return false;
    },
    clearDone() {
      const before = items.length;
      items = items.filter((x) => !x.done);
      if (items.length !== before) {
        save();
        return true;
      }
      return false;
    },
    remaining() {
      return items.filter((x) => !x.done).length;
    },
  };
}
