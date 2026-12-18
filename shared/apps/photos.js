import { h, injectStyle, clearNode } from "../ui.js";
import { createPhotosStore, photoStyle } from "../logic/photos.js";

const SVG_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';

function cityWindows() {
  const blds = [
    [6, 56, 16],
    [24, 44, 14],
    [40, 60, 12],
    [54, 36, 16],
    [72, 52, 12],
    [86, 64, 10],
  ];
  let s = "";
  for (const [x, y, w] of blds) {
    for (let wy = y + 6; wy < 97; wy += 9) {
      for (let wx = x + 3; wx < x + w - 3; wx += 6) {
        if ((wx * 7 + wy * 3) % 4 === 0) continue;
        s += `<rect x="${wx}" y="${wy}" width="2.4" height="3.6" rx=".6" fill="#ffd60a"/>`;
      }
    }
  }
  return s;
}

function bloomPetals() {
  let s = "";
  for (let i = 0; i < 8; i++) {
    s += `<ellipse cx="50" cy="25" rx="8.5" ry="15" fill="#fff" opacity="${i % 2 ? 0.5 : 0.82}" transform="rotate(${i * 45} 50 46)"/>`;
  }
  return s;
}

const MOTIFS = {
  sun: `${SVG_OPEN}<circle cx="68" cy="32" r="24" fill="#fff" opacity=".16"/><circle cx="68" cy="32" r="15" fill="#ffe08a" opacity=".95"/><g stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".4"><path d="M68 8v6M68 50v6M44 32h6M86 32h6M51 15l4 4M81 45l4 4M85 15l-4 4M55 45l-4 4"/></g><path d="M0 74 Q18 64 36 72 T72 72 T100 68 V100 H0 Z" fill="#0b1030" opacity=".38"/><path d="M0 82 Q20 74 42 82 T86 80 T100 84 V100 H0 Z" fill="#070a1c" opacity=".46"/><path d="M20 80 Q32 76 44 80" stroke="#fff" stroke-width="1.4" opacity=".4" fill="none" stroke-linecap="round"/></svg>`,
  hills: `${SVG_OPEN}<circle cx="26" cy="26" r="11" fill="#fff" opacity=".8"/><circle cx="26" cy="26" r="18" fill="#fff" opacity=".14"/><path d="M0 70 Q22 42 46 66 T100 60 V100 H0 Z" fill="#fff" opacity=".28"/><path d="M0 80 Q28 58 54 76 T100 74 V100 H0 Z" fill="#0a2a1a" opacity=".4"/><path d="M0 90 Q30 74 60 86 T100 86 V100 H0 Z" fill="#06170f" opacity=".5"/><path d="M8 86 Q20 80 32 86 M52 84 Q64 78 76 84" stroke="#fff" stroke-width="1.2" opacity=".35" fill="none" stroke-linecap="round"/></svg>`,
  clouds: `${SVG_OPEN}<circle cx="74" cy="26" r="12" fill="#fff" opacity=".25"/><g fill="#fff" opacity=".85"><circle cx="26" cy="38" r="10"/><circle cx="40" cy="32" r="13"/><circle cx="54" cy="38" r="9"/><rect x="18" y="38" width="44" height="9" rx="4.5"/></g><g fill="#fff" opacity=".55"><circle cx="58" cy="58" r="8"/><circle cx="69" cy="53" r="11"/><circle cx="81" cy="58" r="7"/><rect x="52" y="58" width="36" height="8" rx="4"/></g><g fill="#fff" opacity=".28"><rect x="0" y="82" width="100" height="5"/><rect x="0" y="90" width="100" height="5"/></g></svg>`,
  city: `${SVG_OPEN}<circle cx="76" cy="22" r="10" fill="#ffe08a" opacity=".8"/><g fill="#fff" opacity=".3"><circle cx="20" cy="18" r="1.2"/><circle cx="36" cy="12" r="1"/><circle cx="52" cy="20" r="1.1"/><circle cx="60" cy="10" r=".9"/><circle cx="12" cy="34" r="1"/></g><g fill="#0d1330" opacity=".78"><rect x="6" y="56" width="16" height="44"/><rect x="24" y="44" width="14" height="56"/><rect x="40" y="60" width="12" height="40"/><rect x="54" y="36" width="16" height="64"/><rect x="72" y="52" width="12" height="48"/><rect x="86" y="64" width="10" height="36"/></g><g opacity=".9">${cityWindows()}</g><rect x="0" y="96" width="100" height="4" fill="#070b1c" opacity=".6"/></svg>`,
  bloom: `${SVG_OPEN}<path d="M50 64 Q48 82 52 100" stroke="#0b2e1f" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/><path d="M50 84 Q64 78 72 86 Q60 92 50 86 Z" fill="#0b2e1f" opacity=".38"/>${bloomPetals()}<circle cx="50" cy="46" r="9" fill="#ffe08a"/><circle cx="50" cy="46" r="5" fill="#fff" opacity=".75"/></svg>`,
  peak: `${SVG_OPEN}<circle cx="72" cy="24" r="12" fill="#ffe08a" opacity=".75"/><circle cx="72" cy="24" r="20" fill="#fff" opacity=".12"/><polygon points="4,100 34,34 62,100" fill="#fff" opacity=".22"/><polygon points="34,34 25,50 30,47 35,53 40,46" fill="#fff" opacity=".75"/><polygon points="40,100 68,46 98,100" fill="#0b1030" opacity=".5"/><polygon points="68,46 60,60 65,57 69,63 75,56" fill="#fff" opacity=".55"/><rect x="0" y="93" width="100" height="7" fill="#080b1e" opacity=".35"/></svg>`,
  wave: `${SVG_OPEN}<circle cx="26" cy="28" r="12" fill="#ffe08a" opacity=".85"/><path d="M0 62 Q14 52 28 62 T56 62 T84 62 T112 62 V100 H0 Z" fill="#fff" opacity=".24"/><path d="M0 72 Q14 62 28 72 T56 72 T84 72 T112 72 V100 H0 Z" fill="#06305e" opacity=".38"/><path d="M0 82 Q14 72 28 82 T56 82 T84 82 T112 82 V100 H0 Z" fill="#031c38" opacity=".46"/><path d="M-10 58 Q4 48 18 58 M50 56 Q64 46 78 56" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/></svg>`,
};

const CHEV_L = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>`;
const CHEV_R = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>`;

function safeColor(c, fallback) {
  return typeof c === "string" && /^#[0-9a-fA-F]{3,8}$/.test(c.trim())
    ? c.trim()
    : fallback;
}

function safePhoto(p) {
  return {
    ...p,
    c1: safeColor(p.c1, "#3a3a3c"),
    c2: safeColor(p.c2, "#636366"),
    c3: safeColor(p.c3, "#1c1c1e"),
  };
}

function motifSvg(motif) {
  return MOTIFS[motif] || MOTIFS.peak;
}

const CSS = `
.app-photos, .app-photos * { box-sizing:border-box; }
.app-photos { position:relative; height:100%; display:flex; flex-direction:column; background:#000; color:#fff; overflow:hidden; }
.app-photos .ph-header { flex:0 0 auto; padding:calc(var(--status-h) + 10px) 18px 10px; display:flex; align-items:baseline; justify-content:space-between; gap:10px; }
.app-photos .ph-title { margin:0; font-size:32px; line-height:1.1; font-weight:700; letter-spacing:-.02em; }
.app-photos .ph-count { font-size:13.5px; font-weight:500; color:rgba(235,235,245,.6); white-space:nowrap; }
.app-photos .ph-scroll { flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; padding-bottom:36px; }
.app-photos .ph-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:2px; padding:0 2px 8px; }
.app-photos .ph-tile { position:relative; display:block; width:100%; aspect-ratio:1/1; margin:0; padding:0; border:none; border-radius:2px; overflow:hidden; cursor:pointer; background:#1c1c1e center/cover no-repeat; font:inherit; color:#fff; -webkit-tap-highlight-color:transparent; transition:transform .12s ease,filter .12s ease; }
.app-photos .ph-tile:active { transform:scale(.97); filter:brightness(1.08); }
.app-photos .ph-tile:focus-visible { outline:2px solid #0a84ff; outline-offset:-2px; }
.app-photos .ph-tile::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(0,0,0,.16)); pointer-events:none; }
.app-photos .ph-motif { position:absolute; inset:0; display:block; pointer-events:none; }
.app-photos .ph-motif svg { width:100%; height:100%; display:block; }
.app-photos .ph-viewer { position:absolute; inset:0; z-index:20; display:flex; flex-direction:column; background:#000; padding:calc(var(--status-h) + 6px) 0 28px; animation:phViewerIn .2s ease both; }
@keyframes phViewerIn { from { opacity:0; } to { opacity:1; } }
.app-photos .ph-viewer-bar { flex:0 0 auto; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px; padding:4px 14px; min-height:46px; }
.app-photos .ph-viewer-btn { border:none; border-radius:999px; background:rgba(255,255,255,.1); color:#fff; font:inherit; font-size:15px; font-weight:500; padding:8px 15px; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:background .12s ease; }
.app-photos .ph-viewer-btn:active { background:rgba(255,255,255,.24); }
.app-photos .ph-close { justify-self:start; }
.app-photos .ph-delete { justify-self:end; color:#ff453a; }
.app-photos .ph-viewer-counter { font-size:13px; color:rgba(235,235,245,.65); text-align:center; font-variant-numeric:tabular-nums; }
.app-photos .ph-stage { flex:1 1 auto; min-height:0; position:relative; display:flex; align-items:center; justify-content:center; padding:12px 14px; }
.app-photos .ph-photo { position:relative; width:min(100%,420px); aspect-ratio:1/1; border-radius:10px; overflow:hidden; background:#1c1c1e center/cover no-repeat; box-shadow:0 18px 50px rgba(0,0,0,.6); }
.app-photos .ph-photo.swap { animation:phPhotoIn .24s ease both; }
@keyframes phPhotoIn { from { opacity:.4; transform:scale(.975); } to { opacity:1; transform:none; } }
.app-photos .ph-nav { position:absolute; top:50%; transform:translateY(-50%); width:42px; height:42px; padding:0; border-radius:50%; border:1px solid rgba(255,255,255,.16); background:rgba(28,28,30,.62); -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px); color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2; -webkit-tap-highlight-color:transparent; transition:background .12s ease,transform .1s ease; }
.app-photos .ph-nav:active { background:rgba(60,60,67,.88); transform:translateY(-50%) scale(.93); }
.app-photos .ph-ico { display:inline-flex; }
.app-photos .ph-ico svg { display:block; }
.app-photos .ph-prev { left:8px; }
.app-photos .ph-next { right:8px; }
.app-photos .ph-info { flex:0 0 auto; padding:12px 22px 0; text-align:center; }
.app-photos .ph-info-title { font-size:19px; font-weight:600; letter-spacing:-.01em; }
.app-photos .ph-info-date { margin-top:3px; font-size:13.5px; color:rgba(235,235,245,.6); }
.app-photos .ph-captured { display:inline-block; margin-left:8px; padding:1px 8px; border-radius:999px; background:rgba(10,132,255,.22); color:#64b5ff; font-size:11px; font-weight:600; letter-spacing:.02em; vertical-align:1px; }
`;

export default {
  id: "photos",
  name: "Photos",
  category: "Entertainment",
  icon: "photos",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-photos", CSS);

    const store = createPhotosStore(ctx.device.openStore("photos"));
    const toast = (msg) => {
      if (ctx.device && typeof ctx.device.toast === "function")
        ctx.device.toast(msg);
    };

    let list = [];
    let viewIndex = -1;
    let viewerEl = null;
    let photoBox = null;
    let photoMotif = null;
    let titleEl = null;
    let dateEl = null;
    let counterEl = null;
    let deleteBtn = null;

    const countEl = h("span", {
      class: "ph-count",
      "data-testid": "photo-count",
    });
    const gridEl = h("div", { class: "ph-grid", "data-testid": "photo-grid" });
    const scrollEl = h("div", { class: "ph-scroll" }, gridEl);
    const root = h(
      "div",
      { class: "app app-photos" },
      h(
        "div",
        { class: "ph-header" },
        h("h1", { class: "ph-title" }, "Photos"),
        countEl,
      ),
      scrollEl,
    );

    function renderGrid() {
      list = store.all();
      clearNode(gridEl);
      for (const p of list) {
        const safe = safePhoto(p);
        const motif = h("span", {
          class: "ph-motif",
          "aria-hidden": "true",
          html: motifSvg(p.motif),
        });
        const openThis = () => {
          const all = store.all();
          const idx = all.findIndex((x) => x.id === p.id);
          if (idx >= 0) openViewer(idx);
        };
        gridEl.appendChild(
          h(
            "div",
            {
              class: "ph-tile",
              role: "button",
              tabindex: "0",
              "data-testid": `photo-item-${p.id}`,
              "aria-label": `${p.title}, ${p.date}`,
              style: photoStyle(safe),
              onclick: openThis,
              onkeydown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openThis();
                }
              },
            },
            motif,
          ),
        );
      }
      countEl.textContent = `${list.length} ${list.length === 1 ? "Photo" : "Photos"}`;
    }

    function ensureViewer() {
      if (viewerEl) return;
      photoMotif = h("span", { class: "ph-motif", "aria-hidden": "true" });
      photoBox = h("div", { class: "ph-photo" }, photoMotif);
      titleEl = h("div", { class: "ph-info-title" });
      dateEl = h("div", { class: "ph-info-date" });
      counterEl = h("div", { class: "ph-viewer-counter" });
      deleteBtn = h(
        "button",
        {
          type: "button",
          class: "ph-viewer-btn ph-delete",
          "data-testid": "photo-delete",
          onclick: deleteCurrent,
        },
        "Delete",
      );
      const closeBtn = h(
        "button",
        {
          type: "button",
          class: "ph-viewer-btn ph-close",
          "data-testid": "photo-close",
          onclick: closeViewer,
        },
        "Close",
      );
      const prevBtn = h(
        "button",
        {
          type: "button",
          class: "ph-nav ph-prev",
          "data-testid": "photo-prev",
          "aria-label": "Previous photo",
          onclick: () => step(-1),
        },
        h("span", { class: "ph-ico", html: CHEV_L }),
      );
      const nextBtn = h(
        "button",
        {
          type: "button",
          class: "ph-nav ph-next",
          "data-testid": "photo-next",
          "aria-label": "Next photo",
          onclick: () => step(1),
        },
        h("span", { class: "ph-ico", html: CHEV_R }),
      );
      viewerEl = h(
        "div",
        {
          class: "ph-viewer",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Photo viewer",
        },
        h("div", { class: "ph-viewer-bar" }, closeBtn, counterEl, deleteBtn),
        h("div", { class: "ph-stage" }, photoBox, prevBtn, nextBtn),
        h("div", { class: "ph-info" }, titleEl, dateEl),
      );
      root.appendChild(viewerEl);
    }

    function updateViewer() {
      list = store.all();
      if (!list.length) {
        closeViewer();
        return;
      }
      if (viewIndex < 0) viewIndex = 0;
      if (viewIndex >= list.length) viewIndex = list.length - 1;
      const p = list[viewIndex];
      const safe = safePhoto(p);
      photoBox.style.cssText = photoStyle(safe);
      photoMotif.innerHTML = motifSvg(p.motif);
      titleEl.textContent = p.title;
      clearNode(dateEl);
      dateEl.appendChild(document.createTextNode(p.date));
      const capturedIds = new Set(store.captured().map((c) => c.id));
      const isCaptured = capturedIds.has(p.id);
      if (isCaptured) {
        dateEl.appendChild(h("span", { class: "ph-captured" }, "Captured"));
      }
      counterEl.textContent = `${viewIndex + 1} of ${list.length}`;
      deleteBtn.style.display = isCaptured ? "" : "none";
      deleteBtn.hidden = !isCaptured;
      photoBox.classList.remove("swap");
      void photoBox.offsetWidth;
      photoBox.classList.add("swap");
    }

    function openViewer(index) {
      const all = store.all();
      if (!all.length) return;
      viewIndex = Math.max(0, Math.min(all.length - 1, index));
      ensureViewer();
      updateViewer();
    }

    function closeViewer() {
      if (!viewerEl) return;
      viewerEl.remove();
      viewerEl = null;
      photoBox = null;
      photoMotif = null;
      titleEl = null;
      dateEl = null;
      counterEl = null;
      deleteBtn = null;
      viewIndex = -1;
    }

    function step(delta) {
      const all = store.all();
      if (!all.length) return;
      viewIndex = (viewIndex + delta + all.length) % all.length;
      updateViewer();
    }

    function deleteCurrent() {
      const all = store.all();
      const p = all[viewIndex];
      if (!p) return;
      const capturedIds = new Set(store.captured().map((c) => c.id));
      if (!capturedIds.has(p.id)) return;
      if (store.remove(p.id)) {
        toast("Photo deleted");
        const next = store.all();
        if (!next.length) {
          closeViewer();
        } else {
          viewIndex = Math.min(viewIndex, next.length - 1);
          updateViewer();
        }
        renderGrid();
      }
    }

    const onKey = (e) => {
      if (!viewerEl) return;
      if (e.key === "Escape") {
        closeViewer();
      } else if (e.key === "ArrowLeft") {
        step(-1);
      } else if (e.key === "ArrowRight") {
        step(1);
      }
    };
    document.addEventListener("keydown", onKey);
    ctx.onDispose(() => document.removeEventListener("keydown", onKey));

    renderGrid();
    return root;
  },
};
