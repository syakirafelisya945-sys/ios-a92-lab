import { h, injectStyle, clearNode } from "../ui.js";
import { hashString } from "../logic/store.js";

const CSS = `
.app-wallet { height:100%; overflow-y:auto; background:radial-gradient(120% 70% at 50% 0%, #1c1c24 0%, #000 62%); color:#fff; padding:calc(var(--status-h) + 10px) 16px 30px; }
.app-wallet .wallet-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; }
.app-wallet .wallet-head h1 { margin:0; font-size:34px; font-weight:800; letter-spacing:-.8px; }
.app-wallet .wallet-head p { margin:2px 0 0; font-size:13px; color:rgba(235,235,245,.6); }
.app-wallet .wallet-add { border:none; background:rgba(255,255,255,.14); color:#fff; font:inherit; font-size:14px; font-weight:600; padding:9px 14px; border-radius:20px; cursor:pointer; }
.app-wallet .wallet-add:active { background:rgba(255,255,255,.24); }
.app-wallet .wallet-stack { margin-top:20px; }
.app-wallet .wallet-pass { position:relative; height:172px; border-radius:18px; padding:18px; overflow:hidden; box-shadow:0 12px 26px rgba(0,0,0,.5); cursor:pointer; transition:transform .16s ease; outline:none; }
.app-wallet .wallet-pass + .wallet-pass { margin-top:-104px; }
.app-wallet .wallet-pass:active { transform:scale(.985); }
.app-wallet .wallet-pass::after { content:""; position:absolute; right:-40px; top:-50px; width:170px; height:170px; border-radius:50%; border:26px solid rgba(255,255,255,.10); pointer-events:none; }
.app-wallet .pass-top { display:flex; align-items:center; justify-content:space-between; position:relative; z-index:1; }
.app-wallet .pass-kind { font-size:10px; font-weight:700; letter-spacing:1.6px; opacity:.85; }
.app-wallet .pass-dot { width:26px; height:26px; border-radius:50%; background:rgba(255,255,255,.22); box-shadow:inset 0 0 0 1px rgba(255,255,255,.3); }
.app-wallet .pass-name { position:relative; z-index:1; margin-top:10px; font-size:21px; font-weight:700; letter-spacing:-.3px; text-shadow:0 1px 4px rgba(0,0,0,.2); }
.app-wallet .pass-bottom { position:absolute; left:18px; right:18px; bottom:16px; display:flex; justify-content:space-between; font-size:11px; letter-spacing:1.4px; opacity:.8; z-index:1; }
.app-wallet .wallet-empty { border:1px dashed rgba(255,255,255,.25); border-radius:18px; padding:30px 18px; text-align:center; color:rgba(235,235,245,.6); font-size:15px; }
.app-wallet .wallet-nav { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
.app-wallet .wallet-back { border:none; background:none; color:#0a84ff; font:inherit; font-size:17px; cursor:pointer; padding:4px 0; }
.app-wallet .wallet-nav-title { font-size:16px; font-weight:600; color:rgba(235,235,245,.85); }
.app-wallet .wallet-detail-card { height:190px; border-radius:18px; padding:20px; position:relative; overflow:hidden; box-shadow:0 14px 30px rgba(0,0,0,.5); }
.app-wallet .wallet-detail-card::after { content:""; position:absolute; right:-40px; bottom:-60px; width:180px; height:180px; border-radius:50%; border:28px solid rgba(255,255,255,.1); }
.app-wallet .wallet-detail-name { font-size:24px; font-weight:800; margin-top:14px; letter-spacing:-.4px; }
.app-wallet .wallet-detail-sub { margin-top:6px; font-size:13px; opacity:.8; max-width:85%; }
.app-wallet .wallet-holder { position:absolute; left:20px; bottom:18px; font-size:11px; letter-spacing:1.8px; opacity:.85; }
.app-wallet .wallet-barcode-card { margin-top:16px; background:#fff; color:#000; border-radius:16px; padding:14px 16px 12px; }
.app-wallet .barcode-cap { font-size:11px; font-weight:600; color:#636366; text-align:center; letter-spacing:.4px; }
.app-wallet .wallet-barcode { display:flex; align-items:stretch; gap:1px; height:58px; margin:10px 0 8px; overflow:hidden; }
.app-wallet .wallet-barcode span { display:block; height:100%; background:#000; flex:0 0 auto; }
.app-wallet .barcode-num { text-align:center; font-size:12px; letter-spacing:2px; color:#3c3c43; font-variant-numeric:tabular-nums; }
.app-wallet .wallet-info { margin-top:16px; background:var(--card); border-radius:14px; overflow:hidden; }
.app-wallet .wallet-info-row { display:flex; justify-content:space-between; gap:14px; padding:13px 15px; font-size:15px; border-bottom:1px solid var(--sep); }
.app-wallet .wallet-info-row:last-child { border-bottom:none; }
.app-wallet .wallet-info-row span:first-child { color:var(--sub); }
.app-wallet .wallet-info-row span:last-child { text-align:right; }
.app-wallet .wallet-delete { width:100%; margin-top:18px; border:none; border-radius:13px; padding:15px; background:rgba(255,69,58,.16); color:#ff453a; font:inherit; font-size:16px; font-weight:600; cursor:pointer; }
.app-wallet .wallet-field { margin-top:18px; }
.app-wallet .wallet-label { display:block; font-size:12px; font-weight:600; letter-spacing:.6px; text-transform:uppercase; color:rgba(235,235,245,.55); margin-bottom:8px; }
.app-wallet .wallet-input { width:100%; box-sizing:border-box; border:none; border-radius:12px; background:var(--card); color:var(--fg); font:inherit; font-size:17px; padding:14px; outline:none; }
.app-wallet .wallet-input:focus { box-shadow:0 0 0 2px #0a84ff; }
.app-wallet .wallet-colors { display:flex; gap:12px; }
.app-wallet .wallet-swatch { width:54px; height:54px; border-radius:14px; border:2px solid transparent; cursor:pointer; padding:0; position:relative; }
.app-wallet .wallet-swatch.on { border-color:#fff; box-shadow:0 0 0 3px rgba(10,132,255,.65); }
.app-wallet .wallet-save { width:100%; margin-top:24px; border:none; border-radius:13px; padding:15px; background:#0a84ff; color:#fff; font:inherit; font-size:17px; font-weight:700; cursor:pointer; }
.app-wallet .wallet-save:active { filter:brightness(1.1); }
.app-wallet .wallet-hint { margin-top:10px; font-size:12px; color:rgba(235,235,245,.45); text-align:center; }
`;

const GRADS = [
  "linear-gradient(135deg,#4f46e5 0%,#a855f7 100%)",
  "linear-gradient(135deg,#ff6a00 0%,#ee0979 100%)",
  "linear-gradient(135deg,#0f766e 0%,#22c55e 100%)",
  "linear-gradient(135deg,#b45309 0%,#f59e0b 100%)",
];

const SWATCH_NAMES = ["Indigo", "Sunset", "Emerald", "Amber"];

function seedPasses() {
  return [
    {
      id: "pass_member",
      name: "Anggota Akira Squad",
      kind: "MEMBER PASS",
      grad: 0,
      code: "AKRA 8842",
      created: "2024-03-12",
      note: "Kartu anggota komunitas Akira Squad. Berlaku di semua acara komunitas.",
    },
    {
      id: "pass_cinema",
      name: "Tiket Bioskop",
      kind: "CINEMA TICKET",
      grad: 1,
      code: "TIX 2049",
      created: "2026-12-10",
      note: "Studio 3 · Kursi F7 · Jumat, 19:30. Datang 15 menit lebih awal.",
    },
    {
      id: "pass_cafe",
      name: "Kartu Kafe",
      kind: "COFFEE CARD",
      grad: 2,
      code: "KAFE 7710",
      created: "2026-08-01",
      note: "Kopi Senja · 12 stempel terkumpul. Tukar 2 stempel lagi untuk kopi gratis.",
    },
  ];
}

function fmtDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function barcodeNode(code) {
  const bars = [];
  for (let i = 0; i < 46; i++) {
    const w = 1 + (hashString(`${code}|${i}`) % 3);
    bars.push(h("span", { style: { width: `${w}px` } }));
  }
  return h("div", { class: "wallet-barcode" }, bars);
}

export default {
  id: "wallet",
  name: "Wallet",
  category: "Other",
  icon: "wallet",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-wallet", CSS);

    let passes = ctx.storage.get("passes", null);
    if (!Array.isArray(passes)) passes = seedPasses();
    passes = passes.filter(
      (p) => p && typeof p === "object" && typeof p.name === "string",
    );

    let view = "list";
    let selectedId = null;
    let draftColor = 0;

    const save = () => ctx.storage.set("passes", passes);
    const root = h("div", { class: "app app-wallet" });

    const render = () => {
      clearNode(root);
      if (view === "detail") root.appendChild(detailView());
      else if (view === "add") root.appendChild(addView());
      else root.appendChild(listView());
    };

    const openDetail = (id) => {
      selectedId = id;
      view = "detail";
      render();
    };

    const listView = () => {
      const cards = passes.map((p, i) =>
        h(
          "div",
          {
            class: "wallet-pass",
            style: {
              background: GRADS[p.grad] || GRADS[0],
              zIndex: String(30 - i),
            },
            role: "button",
            tabindex: "0",
            "aria-label": p.name,
            "data-testid": `wallet-pass-${i}`,
            onclick: () => openDetail(p.id),
            onkeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openDetail(p.id);
              }
            },
          },
          h(
            "div",
            { class: "pass-top" },
            h("span", { class: "pass-kind" }, p.kind || "PASS"),
            h("span", { class: "pass-dot" }),
          ),
          h("div", { class: "pass-name" }, p.name),
          h(
            "div",
            { class: "pass-bottom" },
            h("span", {}, "AKIRA SQUAD"),
            h("span", {}, p.code || "PASS 0000"),
          ),
        ),
      );

      return h(
        "div",
        {},
        h(
          "div",
          { class: "wallet-head" },
          h(
            "div",
            {},
            h("h1", {}, "Wallet"),
            h(
              "p",
              {},
              `${passes.length} pass${passes.length === 1 ? "" : "es"}`,
            ),
          ),
          h(
            "button",
            {
              class: "wallet-add",
              type: "button",
              "data-testid": "wallet-add",
              onclick: () => {
                draftColor = 0;
                view = "add";
                render();
              },
            },
            "Add Pass",
          ),
        ),
        h(
          "div",
          { class: "wallet-stack" },
          cards.length
            ? cards
            : h(
                "div",
                { class: "wallet-empty" },
                "Belum ada pass. Tekan Add Pass untuk membuat.",
              ),
        ),
      );
    };

    const detailView = () => {
      const p = passes.find((x) => x.id === selectedId);
      if (!p) {
        view = "list";
        return listView();
      }
      return h(
        "div",
        {},
        h(
          "div",
          { class: "wallet-nav" },
          h(
            "button",
            {
              class: "wallet-back",
              type: "button",
              "data-testid": "wallet-back",
              onclick: () => {
                view = "list";
                render();
              },
            },
            "‹ Wallet",
          ),
          h("span", { class: "wallet-nav-title" }, "Pass Detail"),
        ),
        h(
          "div",
          {
            class: "wallet-detail-card",
            style: { background: GRADS[p.grad] || GRADS[0] },
          },
          h(
            "div",
            { class: "pass-top" },
            h("span", { class: "pass-kind" }, p.kind || "PASS"),
            h("span", { class: "pass-dot" }),
          ),
          h("div", { class: "wallet-detail-name" }, p.name),
          h(
            "div",
            { class: "wallet-detail-sub" },
            p.note || "Pass pribadi Akira Wallet.",
          ),
          h("div", { class: "wallet-holder" }, "AKIRA SQUAD · MEMBER"),
        ),
        h(
          "div",
          { class: "wallet-barcode-card" },
          h("div", { class: "barcode-cap" }, "Scan at entry"),
          barcodeNode(p.code || p.name),
          h("div", { class: "barcode-num" }, p.code || "PASS 0000"),
        ),
        h(
          "div",
          { class: "wallet-info" },
          h(
            "div",
            { class: "wallet-info-row" },
            h("span", {}, "Type"),
            h("span", {}, p.kind || "PASS"),
          ),
          h(
            "div",
            { class: "wallet-info-row" },
            h("span", {}, "Holder"),
            h("span", {}, "Akira Squad"),
          ),
          h(
            "div",
            { class: "wallet-info-row" },
            h("span", {}, "Member since"),
            h("span", {}, fmtDate(p.created)),
          ),
          h(
            "div",
            { class: "wallet-info-row" },
            h("span", {}, "Valid thru"),
            h("span", {}, "12/29"),
          ),
        ),
        h(
          "button",
          {
            class: "wallet-delete",
            type: "button",
            "data-testid": "wallet-delete",
            onclick: () => {
              passes = passes.filter((x) => x.id !== p.id);
              save();
              view = "list";
              render();
              ctx.device.toast("Pass deleted");
            },
          },
          "Delete Pass",
        ),
      );
    };

    const addView = () => {
      const nameInput = h("input", {
        class: "wallet-input",
        type: "text",
        placeholder: "Nama pass",
        maxlength: "48",
        "data-testid": "wallet-name",
      });
      const swatches = [];
      const setColor = (i) => {
        draftColor = i;
        swatches.forEach((b, idx) => b.classList.toggle("on", idx === i));
      };
      for (let i = 0; i < GRADS.length; i++) {
        swatches.push(
          h("button", {
            class: "wallet-swatch" + (i === draftColor ? " on" : ""),
            type: "button",
            style: { background: GRADS[i] },
            "aria-label": SWATCH_NAMES[i],
            "data-testid": `wallet-color-${i}`,
            onclick: () => setColor(i),
          }),
        );
      }

      const submit = () => {
        const name = nameInput.value.trim();
        if (!name) {
          ctx.device.toast("Pass name is required");
          nameInput.focus();
          return;
        }
        const p = {
          id: `pass_${Date.now().toString(36)}`,
          name,
          kind: "PERSONAL PASS",
          grad: draftColor,
          code: `PASS ${Math.floor(1000 + Math.random() * 9000)}`,
          created: new Date().toISOString().slice(0, 10),
          note: "Pass pribadi yang kamu buat di Wallet.",
        };
        passes = [p, ...passes];
        save();
        view = "list";
        render();
        ctx.device.toast("Pass added");
      };

      nameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submit();
      });

      return h(
        "div",
        {},
        h(
          "div",
          { class: "wallet-nav" },
          h(
            "button",
            {
              class: "wallet-back",
              type: "button",
              onclick: () => {
                view = "list";
                render();
              },
            },
            "Cancel",
          ),
          h("span", { class: "wallet-nav-title" }, "New Pass"),
        ),
        h(
          "div",
          { class: "wallet-field" },
          h("label", { class: "wallet-label" }, "Pass name"),
          nameInput,
        ),
        h(
          "div",
          { class: "wallet-field" },
          h("label", { class: "wallet-label" }, "Color"),
          h("div", { class: "wallet-colors" }, swatches),
        ),
        h(
          "button",
          {
            class: "wallet-save",
            type: "button",
            "data-testid": "wallet-save",
            onclick: submit,
          },
          "Add Pass",
        ),
        h("p", { class: "wallet-hint" }, "Pass disimpan di perangkat ini."),
      );
    };

    render();
    return root;
  },
};
