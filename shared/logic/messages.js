// Percakapan pesan: seed + kirim/terima + balasan otomatis deterministik.

import { pad2 } from "./clock.js";

export const CONVERSATIONS_SEED = [
  {
    id: "c_budi",
    name: "Budi",
    color: "#34c759",
    messages: [
      {
        id: "m1",
        from: "them",
        text: "Bro, jadi rapat jam 10 nanti?",
        at: "08:12",
      },
      { id: "m2", from: "me", text: "Jadi, nanti aku ke sana", at: "08:15" },
      { id: "m3", from: "them", text: "Sip, ditunggu ya", at: "08:16" },
    ],
  },
  {
    id: "c_sari",
    name: "Sari",
    color: "#ff9500",
    messages: [
      { id: "m4", from: "them", text: "Makan siang bareng?", at: "10:02" },
      { id: "m5", from: "me", text: "Boleh, jam 12 ya", at: "10:05" },
    ],
  },
  {
    id: "c_squad",
    name: "Akira Squad",
    color: "#5856d6",
    group: true,
    messages: [
      {
        id: "m6",
        from: "them",
        text: "Tim siaga: build APK lewat CI",
        at: "07:30",
      },
      { id: "m7", from: "them", text: "Tes logika hijau semua", at: "07:45" },
      { id: "m8", from: "me", text: "Siap, gas!", at: "07:46" },
    ],
  },
];

export function nowTimeLabel(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function autoReplyFor(text) {
  const t = String(text || "").toLowerCase();
  if (t.includes("?")) return "Boleh, nanti aku kabari lagi ya.";
  if (t.includes("terima kasih") || t.includes("makasih")) return "Sama-sama!";
  if (t.includes("jam") || t.includes("rapat"))
    return "Oke, dicatat. Sampai ketemu!";
  return "Siap, aku baca nanti ya.";
}

export function createMessagesStore(
  store,
  { now = () => new Date(), idGen, seed = CONVERSATIONS_SEED } = {},
) {
  let counter = 0;
  const nextId = idGen || (() => `msg_${++counter}`);
  let convs = store.get("convs", null);
  if (!Array.isArray(convs)) {
    convs = seed.map((c) => ({
      ...c,
      messages: c.messages.map((m) => ({ ...m })),
    }));
    store.set("convs", convs);
  }
  const save = () => store.set("convs", convs);
  const cloneConv = (c) => ({
    ...c,
    messages: c.messages.map((m) => ({ ...m })),
  });
  return {
    list() {
      return convs.map(cloneConv);
    },
    get(id) {
      const c = convs.find((x) => x.id === id);
      return c ? cloneConv(c) : null;
    },
    lastMessage(id) {
      const c = convs.find((x) => x.id === id);
      return c && c.messages.length
        ? { ...c.messages[c.messages.length - 1] }
        : null;
    },
    send(id, text) {
      const c = convs.find((x) => x.id === id);
      const body = String(text ?? "").trim();
      if (!c || !body) return null;
      const msg = {
        id: nextId(),
        from: "me",
        text: body,
        at: nowTimeLabel(now()),
      };
      c.messages.push(msg);
      save();
      return { ...msg };
    },
    receive(id, text) {
      const c = convs.find((x) => x.id === id);
      const body = String(text ?? "").trim();
      if (!c || !body) return null;
      const msg = {
        id: nextId(),
        from: "them",
        text: body,
        at: nowTimeLabel(now()),
      };
      c.messages.push(msg);
      save();
      return { ...msg };
    },
    remove(id) {
      const before = convs.length;
      convs = convs.filter((c) => c.id !== id);
      if (convs.length !== before) {
        save();
        return true;
      }
      return false;
    },
  };
}
