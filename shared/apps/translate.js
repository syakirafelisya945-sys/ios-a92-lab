import { h, injectStyle, clearNode } from "../ui.js";

// ---------------------------------------------------------------- kamus offline
// [Indonesia, English, Japanese (romaji sederhana)]
const PHRASES = [
  ["halo", "hello", "konnichiwa"],
  ["hai", "hi", "yaa"],
  ["selamat pagi", "good morning", "ohayou gozaimasu"],
  ["selamat siang", "good afternoon", "konnichiwa"],
  ["selamat malam", "good evening", "konbanwa"],
  ["selamat tidur", "good night", "oyasuminasai"],
  ["terima kasih", "thank you", "arigatou"],
  ["terima kasih banyak", "thank you very much", "arigatou gozaimasu"],
  ["sama-sama", "you are welcome", "dou itashimashite"],
  ["apa kabar", "how are you", "ogenki desu ka"],
  ["saya baik", "i am fine", "genki desu"],
  ["sampai jumpa", "see you later", "mata ne"],
  ["selamat tinggal", "goodbye", "sayounara"],
  ["permisi", "excuse me", "sumimasen"],
  ["maaf", "sorry", "gomen nasai"],
  ["tolong", "please", "onegai shimasu"],
  ["saya lapar", "i am hungry", "onaka ga suita"],
  ["saya haus", "i am thirsty", "nodo ga kawaita"],
  ["saya lelah", "i am tired", "tsukareta"],
  ["saya tidak mengerti", "i do not understand", "wakarimasen"],
  ["apa ini", "what is this", "kore wa nan desu ka"],
  ["berapa harganya", "how much is it", "ikura desu ka"],
  ["di mana toilet", "where is the toilet", "toire wa doko desu ka"],
  ["selamat ulang tahun", "happy birthday", "otanjoubi omedetou"],
  ["senang bertemu denganmu", "nice to meet you", "hajimemashite"],
  ["selamat datang", "welcome", "youkoso"],
  ["hati-hati", "take care", "ki o tsukete"],
  ["saya cinta kamu", "i love you", "aishiteru"],
  ["di mana", "where", "doko"],
];

const WORDS = [
  ["saya", "i", "watashi"],
  ["kamu", "you", "anata"],
  ["dia", "he", "kare"],
  ["kami", "we", "watashitachi"],
  ["mereka", "they", "karera"],
  ["ini", "this", "kore"],
  ["itu", "that", "sore"],
  ["apa", "what", "nan"],
  ["siapa", "who", "dare"],
  ["kapan", "when", "itsu"],
  ["mengapa", "why", "naze"],
  ["bagaimana", "how", "dou"],
  ["ya", "yes", "hai"],
  ["tidak", "no", "iie"],
  ["dan", "and", "to"],
  ["atau", "or", "matawa"],
  ["tetapi", "but", "demo"],
  ["karena", "because", "dakara"],
  ["dengan", "with", "to"],
  ["untuk", "for", "tame ni"],
  ["dari", "from", "kara"],
  ["ke", "to", "e"],
  ["di", "in", "ni"],
  ["makan", "eat", "taberu"],
  ["minum", "drink", "nomu"],
  ["tidur", "sleep", "neru"],
  ["bangun", "wake", "okiru"],
  ["pergi", "go", "iku"],
  ["datang", "come", "kuru"],
  ["lihat", "see", "miru"],
  ["dengar", "hear", "kiku"],
  ["bicara", "speak", "hanasu"],
  ["baca", "read", "yomu"],
  ["tulis", "write", "kaku"],
  ["beli", "buy", "kau"],
  ["jual", "sell", "uru"],
  ["suka", "like", "suki"],
  ["ingin", "want", "hoshii"],
  ["bisa", "can", "dekiru"],
  ["tahu", "know", "shiru"],
  ["kerja", "work", "hataraku"],
  ["bermain", "play", "asobu"],
  ["rumah", "house", "ie"],
  ["sekolah", "school", "gakkou"],
  ["kantor", "office", "kaisha"],
  ["mobil", "car", "kuruma"],
  ["buku", "book", "hon"],
  ["air", "water", "mizu"],
  ["kopi", "coffee", "koohii"],
  ["teh", "tea", "ocha"],
  ["nasi", "rice", "gohan"],
  ["makanan", "food", "tabemono"],
  ["uang", "money", "okane"],
  ["teman", "friend", "tomodachi"],
  ["keluarga", "family", "kazoku"],
  ["hari", "day", "hi"],
  ["malam", "night", "yoru"],
  ["pagi", "morning", "asa"],
  ["sekarang", "now", "ima"],
  ["nanti", "later", "ato de"],
  ["besar", "big", "ookii"],
  ["kecil", "small", "chiisai"],
  ["bagus", "good", "ii"],
  ["buruk", "bad", "warui"],
  ["panas", "hot", "atsui"],
  ["dingin", "cold", "samui"],
  ["cepat", "fast", "hayai"],
  ["lambat", "slow", "osoi"],
  ["banyak", "many", "ooi"],
  ["sedikit", "a little", "sukoshi"],
  ["sangat", "very", "totemo"],
  ["juga", "also", "mo"],
  ["sudah", "already", "mou"],
  ["belum", "not yet", "mada"],
  ["lagi", "again", "mata"],
  ["satu", "one", "ichi"],
  ["dua", "two", "ni"],
  ["tiga", "three", "san"],
  ["empat", "four", "yon"],
  ["lima", "five", "go"],
  ["enam", "six", "roku"],
  ["tujuh", "seven", "nana"],
  ["delapan", "eight", "hachi"],
  ["sembilan", "nine", "kyuu"],
  ["sepuluh", "ten", "juu"],
  ["pekerjaan", "job", "shigoto"],
  ["ujian", "exam", "shiken"],
  ["hujan", "rain", "ame"],
  ["matahari", "sun", "taiyou"],
  ["bulan", "moon", "tsuki"],
  ["jalan", "street", "michi"],
  ["kota", "city", "machi"],
  ["desa", "village", "mura"],
  ["laut", "sea", "umi"],
  ["gunung", "mountain", "yama"],
  ["sakit", "sick", "byouki"],
  ["senang", "happy", "ureshii"],
  ["sedih", "sad", "kanashii"],
  ["lelah", "tired", "tsukareta"],
  ["lapar", "hungry", "onaka ga suita"],
  ["haus", "thirsty", "nodo ga kawaita"],
];

export const LANGS = ["id", "en", "ja"];
export const LANG_NAMES = { id: "Indonesia", en: "English", ja: "Japanese" };

function norm(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/[^\p{L}\p{N}]+$/u, "");
}

function buildLookup(rows) {
  const map = Object.fromEntries(LANGS.map((l) => [l, new Map()]));
  for (const [id, en, ja] of rows) {
    const row = { id, en, ja };
    for (const l of LANGS) {
      const key = norm(row[l]);
      if (key) map[l].set(key, row);
    }
  }
  return map;
}

const PHRASE_LOOKUP = buildLookup(PHRASES);
const WORD_LOOKUP = buildLookup(WORDS);

function capFirst(text) {
  return text.replace(
    /^([^\p{L}]*)(\p{L})/u,
    (_, pre, ch) => pre + ch.toUpperCase(),
  );
}

function translateSentence(sentence, from, to) {
  const lead = (sentence.match(/^[^\p{L}\p{N}]*/u) || [""])[0];
  const trail = (sentence.match(/[^\p{L}\p{N}]*$/u) || [""])[0];
  const core = sentence.slice(lead.length, sentence.length - trail.length);
  if (!core) return { text: sentence, unknown: 0 };

  const phrase = PHRASE_LOOKUP[from].get(norm(core));
  if (phrase) return { text: lead + phrase[to] + trail, unknown: 0 };

  let unknown = 0;
  const tokens = core.match(
    /[\p{L}\p{N}][\p{L}\p{N}'’-]*|[^\p{L}\p{N}]+/gu,
  ) || [core];
  const out = tokens
    .map((token) => {
      if (!/^[\p{L}\p{N}]/u.test(token)) return token;
      const key = norm(token);
      const row = WORD_LOOKUP[from].get(key) || PHRASE_LOOKUP[from].get(key);
      if (row) return row[to];
      unknown += 1;
      return token;
    })
    .join("");
  return { text: lead + out + trail, unknown };
}

/** Terjemahan offline murni: frasa dulu, lalu kata per kata. */
export function translateText(text, from, to) {
  const src = String(text ?? "").trim();
  if (!src) return { text: "", unknown: 0 };
  if (!LANGS.includes(from) || !LANGS.includes(to) || from === to) {
    return { text: src, unknown: 0 };
  }
  const chunks = src.match(/[^.!?\n]+[.!?…]*/g) || [src];
  let unknown = 0;
  const parts = chunks.map((chunk) => {
    const res = translateSentence(chunk.trim(), from, to);
    unknown += res.unknown;
    return res.text;
  });
  let out = capFirst(parts.filter(Boolean).join(" "));
  if (unknown > 0) out += " (offline dictionary)";
  return { text: out, unknown };
}

const CSS = `
.app-translate { height:100%; overflow-y:auto; background:var(--bg); color:var(--fg); padding:calc(var(--status-h) + 10px) 16px 30px; }
.app-translate .tr-head h1 { margin:0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-translate .tr-head p { margin:3px 0 0; font-size:12px; color:var(--sub); }
.app-translate .tr-panel { background:var(--card); border-radius:16px; padding:12px 14px 10px; margin-top:16px; box-shadow:0 1px 2px rgba(0,0,0,.05); }
.app-translate .tr-panel-top { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.app-translate .tr-label { font-size:11px; font-weight:700; letter-spacing:1.1px; text-transform:uppercase; color:var(--sub); }
.app-translate .tr-lang { border:none; background:var(--card-2); color:var(--accent); font:inherit; font-size:14px; font-weight:600; border-radius:9px; padding:7px 10px; outline:none; max-width:62%; }
.app-translate .tr-input { width:100%; box-sizing:border-box; min-height:98px; border:none; background:transparent; color:var(--fg); font:inherit; font-size:19px; line-height:1.45; padding:12px 0 4px; outline:none; resize:vertical; }
.app-translate .tr-input::placeholder { color:var(--sub); }
.app-translate .tr-swap-row { display:flex; justify-content:center; margin:-14px 0; position:relative; z-index:2; }
.app-translate .tr-swap { width:44px; height:44px; border-radius:50%; border:1px solid var(--sep); background:var(--card); color:var(--accent); font-size:19px; line-height:1; cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,.12); }
.app-translate .tr-swap:active { transform:scale(.94); }
.app-translate .tr-out { min-height:98px; padding:12px 0 4px; font-size:19px; line-height:1.45; white-space:pre-wrap; word-break:break-word; }
.app-translate .tr-out.muted { color:var(--sub); font-size:16px; }
.app-translate .tr-go { width:100%; height:50px; margin-top:16px; border:none; border-radius:14px; background:var(--accent); color:#fff; font:inherit; font-size:17px; font-weight:700; cursor:pointer; }
.app-translate .tr-go:active { filter:brightness(.92); }
.app-translate .tr-history { margin-top:22px; }
.app-translate .tr-hist-head { display:flex; align-items:center; justify-content:space-between; padding:0 4px 8px; }
.app-translate .tr-hist-head span { font-size:13px; font-weight:700; letter-spacing:.4px; text-transform:uppercase; color:var(--sub); }
.app-translate .tr-clear { border:none; background:none; color:var(--accent); font:inherit; font-size:13px; font-weight:600; cursor:pointer; padding:2px 0; }
.app-translate .tr-history-list { display:flex; flex-direction:column; gap:8px; }
.app-translate .tr-hist { background:var(--card); border-radius:13px; padding:11px 13px; cursor:pointer; box-shadow:0 1px 2px rgba(0,0,0,.04); }
.app-translate .tr-hist:active { background:var(--card-2); }
.app-translate .tr-hist-top { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.app-translate .tr-hist-lang { font-size:10px; font-weight:700; letter-spacing:.8px; text-transform:uppercase; color:var(--accent); }
.app-translate .tr-hist-del { border:none; background:none; color:var(--sub); font-size:18px; line-height:1; padding:0 2px; cursor:pointer; }
.app-translate .tr-hist-in { margin-top:5px; font-size:14px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.app-translate .tr-hist-out { margin-top:2px; font-size:13px; color:var(--sub); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.app-translate .tr-empty { margin-top:20px; text-align:center; font-size:13px; color:var(--sub); }
.app-translate [hidden] { display:none !important; }
`;

const PLACEHOLDER = {
  id: "Tulis teks di sini…",
  en: "Type text here…",
  ja: "Ketik romaji di sini…",
};

export default {
  id: "translate",
  name: "Translate",
  category: "Productivity",
  icon: "translate",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-translate", CSS);

    let from = "id";
    let to = "en";
    let history = ctx.storage.get("history", []);
    if (!Array.isArray(history)) history = [];
    history = history
      .filter(
        (x) =>
          x &&
          typeof x === "object" &&
          x.input &&
          x.output &&
          LANGS.includes(x.from) &&
          LANGS.includes(x.to),
      )
      .slice(0, 6);

    const root = h("div", { class: "app app-translate" });

    function langSelect(value, testid, onChange) {
      const sel = h(
        "select",
        {
          class: "tr-lang",
          "data-testid": testid,
          "aria-label": "Language",
          onchange: onChange,
        },
        LANGS.map((code) => h("option", { value: code }, LANG_NAMES[code])),
      );
      sel.value = value;
      return sel;
    }

    const fromSel = langSelect(from, "translate-from", () =>
      onLangChange("from"),
    );
    const toSel = langSelect(to, "translate-to", () => onLangChange("to"));

    const inputEl = h("textarea", {
      class: "tr-input",
      rows: "3",
      placeholder: PLACEHOLDER[from],
      "aria-label": "Text to translate",
      "data-testid": "translate-input",
    });

    const outputEl = h(
      "div",
      {
        class: "tr-out muted",
        "data-testid": "translate-output",
        "aria-live": "polite",
      },
      "Translation will appear here",
    );

    const histList = h("div", { class: "tr-history-list" });
    const histWrap = h(
      "div",
      { class: "tr-history" },
      h(
        "div",
        { class: "tr-hist-head" },
        h("span", {}, "Recent"),
        h(
          "button",
          {
            class: "tr-clear",
            type: "button",
            "data-testid": "translate-clear-history",
            onclick: clearHistory,
          },
          "Clear",
        ),
      ),
      histList,
    );

    function updatePlaceholder() {
      inputEl.placeholder = PLACEHOLDER[from] || "Type text…";
    }

    function resetOutput() {
      outputEl.textContent = "Translation will appear here";
      outputEl.classList.add("muted");
    }

    function renderHistory() {
      clearNode(histList);
      histWrap.hidden = history.length === 0;
      history.forEach((item, i) => {
        histList.appendChild(
          h(
            "div",
            {
              class: "tr-hist",
              role: "button",
              tabindex: "0",
              onclick: () => loadHistory(item),
              onkeydown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  loadHistory(item);
                }
              },
            },
            h(
              "div",
              { class: "tr-hist-top" },
              h(
                "span",
                { class: "tr-hist-lang" },
                `${LANG_NAMES[item.from]} → ${LANG_NAMES[item.to]}`,
              ),
              h(
                "button",
                {
                  class: "tr-hist-del",
                  type: "button",
                  "aria-label": "Remove history item",
                  "data-testid": `translate-history-del-${i}`,
                  onclick: (e) => {
                    e.stopPropagation();
                    removeHistory(item.id);
                  },
                },
                "×",
              ),
            ),
            h("div", { class: "tr-hist-in" }, item.input),
            h("div", { class: "tr-hist-out" }, item.output),
          ),
        );
      });
    }

    function loadHistory(item) {
      from = item.from;
      to = item.to;
      fromSel.value = from;
      toSel.value = to;
      inputEl.value = item.input;
      outputEl.textContent = item.output;
      outputEl.classList.remove("muted");
      updatePlaceholder();
    }

    function removeHistory(id) {
      history = history.filter((x) => x.id !== id);
      ctx.storage.set("history", history);
      renderHistory();
    }

    function clearHistory() {
      history = [];
      ctx.storage.remove("history");
      renderHistory();
      ctx.device.toast("History cleared");
    }

    function onLangChange(which) {
      if (which === "from") {
        from = fromSel.value;
        if (from === to) {
          to = LANGS.find((l) => l !== from);
          toSel.value = to;
        }
      } else {
        to = toSel.value;
        if (to === from) {
          from = LANGS.find((l) => l !== to);
          fromSel.value = from;
        }
      }
      updatePlaceholder();
      resetOutput();
    }

    function swap() {
      [from, to] = [to, from];
      fromSel.value = from;
      toSel.value = to;
      const current = outputEl.classList.contains("muted")
        ? ""
        : outputEl.textContent;
      if (current) inputEl.value = current;
      updatePlaceholder();
      resetOutput();
      ctx.device.toast("Languages swapped");
    }

    function pushHistory(input, output) {
      history = history.filter(
        (x) => !(x.input === input && x.from === from && x.to === to),
      );
      history.unshift({
        id: `h_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        from,
        to,
        input,
        output,
      });
      history = history.slice(0, 6);
      ctx.storage.set("history", history);
      renderHistory();
    }

    function doTranslate() {
      const raw = inputEl.value;
      if (!raw.trim()) {
        resetOutput();
        inputEl.focus();
        return;
      }
      const res = translateText(raw, from, to);
      outputEl.textContent = res.text;
      outputEl.classList.remove("muted");
      pushHistory(raw.trim(), res.text);
    }

    root.append(
      h(
        "div",
        { class: "tr-head" },
        h("h1", {}, "Translate"),
        h("p", {}, "Kamus offline · Indonesia, English, Japanese"),
      ),
      h(
        "div",
        { class: "tr-panel" },
        h(
          "div",
          { class: "tr-panel-top" },
          h("span", { class: "tr-label" }, "From"),
          fromSel,
        ),
        inputEl,
      ),
      h(
        "div",
        { class: "tr-swap-row" },
        h(
          "button",
          {
            class: "tr-swap",
            type: "button",
            "aria-label": "Swap languages",
            "data-testid": "translate-swap",
            onclick: swap,
          },
          "⇅",
        ),
      ),
      h(
        "div",
        { class: "tr-panel" },
        h(
          "div",
          { class: "tr-panel-top" },
          h("span", { class: "tr-label" }, "To"),
          toSel,
        ),
        outputEl,
      ),
      h(
        "button",
        {
          class: "tr-go",
          type: "button",
          "data-testid": "translate-go",
          onclick: doTranslate,
        },
        "Translate",
      ),
      histWrap,
    );

    renderHistory();
    return root;
  },
};
