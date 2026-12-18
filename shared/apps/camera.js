import { h, injectStyle, clearNode } from "../ui.js";
import { createPhotosStore, photoStyle } from "../logic/photos.js";

const SCENES = {
  back: {
    facingLabel: "Back",
    c1: "#ff9966",
    c2: "#ff5e62",
    c3: "#2b1055",
    motif: "sun",
  },
  front: {
    facingLabel: "Front",
    c1: "#ee9ca7",
    c2: "#ffdde1",
    c3: "#b31241",
    motif: "bloom",
  },
};

const SVG_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';

const SUN_SCENE =
  SVG_OPEN +
  '<circle cx="66" cy="44" r="30" fill="#fff" opacity=".14"/>' +
  '<circle cx="66" cy="44" r="17" fill="#ffe08a" opacity=".95"/>' +
  '<g stroke="#fff" stroke-width="1.1" opacity=".38" stroke-linecap="round">' +
  '<path d="M66 14v6M66 68v6M36 44h6M90 44h6M45 23l4 4M83 61l4 4M87 23l-4 4M49 61l-4 4"/></g>' +
  '<path d="M0 92 Q20 82 40 90 T80 88 T100 86 V140 H0 Z" fill="#1a0b3a" opacity=".42"/>' +
  '<path d="M0 104 Q16 96 34 104 T70 102 T100 106 V140 H0 Z" fill="#0d0626" opacity=".5"/>' +
  '<g stroke="#fff" stroke-width="1.2" opacity=".4" fill="none" stroke-linecap="round">' +
  '<path d="M16 98 Q26 94 36 98"/><path d="M58 100 Q68 96 78 100"/><path d="M40 114 Q50 110 60 114"/></g>' +
  '<g stroke="#fff" stroke-width="1" opacity=".55" fill="none" stroke-linecap="round">' +
  '<path d="M20 36 q4 -4 8 0 q4 -4 8 0"/><path d="M36 28 q3 -3 6 0 q3 -3 6 0"/></g>' +
  "</svg>";

function bloomPetals() {
  let s = "";
  for (let i = 0; i < 8; i++) {
    s += `<ellipse cx="50" cy="31" rx="9.5" ry="17" fill="#fff" opacity="${i % 2 ? 0.48 : 0.82}" transform="rotate(${i * 45} 50 58)"/>`;
  }
  return s;
}

const BLOOM_SCENE =
  SVG_OPEN +
  '<circle cx="22" cy="28" r="16" fill="#fff" opacity=".16"/>' +
  '<circle cx="80" cy="46" r="11" fill="#fff" opacity=".2"/>' +
  '<path d="M50 84 Q47 108 52 140" stroke="#3a0d1c" stroke-width="3.4" opacity=".45" fill="none" stroke-linecap="round"/>' +
  '<path d="M50 104 Q68 96 78 106 Q64 114 50 106 Z" fill="#fff" opacity=".28"/>' +
  '<path d="M50 116 Q32 108 22 118 Q36 126 50 118 Z" fill="#fff" opacity=".22"/>' +
  bloomPetals() +
  '<circle cx="50" cy="58" r="10" fill="#ffe08a"/><circle cx="50" cy="58" r="5.5" fill="#fff" opacity=".78"/>' +
  '<g fill="#fff" opacity=".5"><circle cx="18" cy="98" r="2"/><circle cx="86" cy="88" r="1.6"/><circle cx="76" cy="126" r="2.2"/><circle cx="26" cy="130" r="1.4"/></g>' +
  "</svg>";

function sceneSvg(motif) {
  return motif === "bloom" ? BLOOM_SCENE : SUN_SCENE;
}

function safeColor(c, fallback) {
  return typeof c === "string" && /^#[0-9a-fA-F]{3,8}$/.test(c.trim())
    ? c.trim()
    : fallback;
}

const FLIP_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 16"/><path d="M4 20v-4h4"/><circle cx="12" cy="12" r="2.2"/></svg>`;
const EMPTY_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3-2.5L20 17"/></svg>`;

const CSS = `
.app-camera, .app-camera * { box-sizing:border-box; }
.app-camera { position:relative; height:100%; display:flex; flex-direction:column; background:#000; color:#fff; overflow:hidden; padding:calc(var(--status-h) + 6px) 0 24px; }
.app-camera .cam-topbar { flex:0 0 auto; display:flex; justify-content:flex-end; padding:2px 14px 6px; }
.app-camera .cam-native { border:1px solid rgba(255,255,255,.2); background:rgba(255,255,255,.14); color:#fff; font:inherit; font-size:13px; font-weight:600; padding:8px 14px; border-radius:999px; cursor:pointer; -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); -webkit-tap-highlight-color:transparent; transition:background .12s ease,transform .1s ease; }
.app-camera .cam-native:active { background:rgba(255,255,255,.26); transform:scale(.97); }
.app-camera .cam-stage { flex:1 1 auto; min-height:0; padding:0 10px; display:flex; }
.app-camera .cam-viewfinder { position:relative; flex:1; min-height:0; border-radius:20px; overflow:hidden; background:#1c1c1e center/cover no-repeat; box-shadow:inset 0 0 0 1px rgba(255,255,255,.08); }
.app-camera .cam-scene { position:absolute; inset:0; }
.app-camera .cam-scene.swap { animation:camSceneIn .3s ease both; }
@keyframes camSceneIn { from { opacity:.25; transform:scale(1.03); } to { opacity:1; transform:none; } }
.app-camera .cam-scene svg { width:100%; height:100%; display:block; }
.app-camera .cam-facing { position:absolute; top:12px; left:12px; padding:5px 11px; border-radius:999px; background:rgba(0,0,0,.32); border:1px solid rgba(255,255,255,.2); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); font-size:11.5px; font-weight:600; letter-spacing:.05em; text-transform:uppercase; color:rgba(255,255,255,.92); }
.app-camera .cam-modes { flex:0 0 auto; display:flex; justify-content:center; gap:26px; padding:12px 0 8px; }
.app-camera .cam-mode { font-size:12.5px; font-weight:600; letter-spacing:.09em; color:rgba(255,255,255,.42); }
.app-camera .cam-mode.active { color:#ffd60a; }
.app-camera .cam-controls { flex:0 0 auto; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; padding:4px 26px 0; min-height:80px; }
.app-camera .cam-thumb { justify-self:start; width:50px; height:50px; padding:0; border-radius:12px; overflow:hidden; position:relative; border:1.5px solid rgba(255,255,255,.35); background:rgba(255,255,255,.1); cursor:pointer; -webkit-tap-highlight-color:transparent; transition:transform .1s ease; }
.app-camera .cam-thumb:active { transform:scale(.94); }
.app-camera .cam-thumb-art { position:absolute; inset:0; display:block; }
.app-camera .cam-thumb-scene { position:absolute; inset:0; display:block; }
.app-camera .cam-thumb-scene svg { width:100%; height:100%; display:block; }
.app-camera .cam-thumb-empty { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; color:rgba(255,255,255,.4); }
.app-camera .cam-thumb-empty svg { width:22px; height:22px; display:block; }
.app-camera .cam-shutter { width:74px; height:74px; padding:0; border-radius:50%; border:3px solid #fff; background:transparent; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:transform .1s ease; }
.app-camera .cam-shutter:active { transform:scale(.93); }
.app-camera .cam-shutter-core { display:block; width:60px; height:60px; border-radius:50%; background:#fff; transition:transform .1s ease; }
.app-camera .cam-shutter:active .cam-shutter-core { transform:scale(.9); }
.app-camera .cam-flip { justify-self:end; width:46px; height:46px; padding:0; border-radius:50%; border:1px solid rgba(255,255,255,.16); background:rgba(255,255,255,.16); color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); -webkit-tap-highlight-color:transparent; transition:background .12s ease; }
.app-camera .cam-flip:active { background:rgba(255,255,255,.3); }
.app-camera .cam-flip svg { width:24px; height:24px; display:block; }
.app-camera .cam-flip.spin svg { animation:camFlipSpin .35s ease; }
@keyframes camFlipSpin { from { transform:rotate(0); } to { transform:rotate(180deg); } }
.app-camera .cam-flash { position:absolute; inset:0; z-index:30; background:#fff; opacity:0; pointer-events:none; }
.app-camera .cam-flash.on { animation:camFlash .3s ease-out both; }
@keyframes camFlash { 0% { opacity:0; } 12% { opacity:.95; } 100% { opacity:0; } }
`;

export default {
  id: "camera",
  name: "Camera",
  category: "Entertainment",
  icon: "camera",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-camera", CSS);

    const store = createPhotosStore(ctx.device.openStore("photos"));
    const toast = (msg) => {
      if (ctx.device && typeof ctx.device.toast === "function")
        ctx.device.toast(msg);
      else if (ctx.bridge && typeof ctx.bridge.toast === "function")
        ctx.bridge.toast(msg);
    };

    let facing = "back";
    let shotSeed = 0;
    let flashTimer = null;

    const sceneLayer = h("div", { class: "cam-scene" });
    const facingChip = h("div", { class: "cam-facing" });
    const viewfinder = h(
      "div",
      {
        class: "cam-viewfinder",
        "data-testid": "camera-viewfinder",
        "data-facing": facing,
      },
      sceneLayer,
      facingChip,
    );
    const stage = h("div", { class: "cam-stage" }, viewfinder);

    const flashEl = h("div", { class: "cam-flash", "aria-hidden": "true" });

    const thumbBtn = h("button", {
      type: "button",
      class: "cam-thumb",
      "data-testid": "camera-thumb",
      "aria-label": "Open Photos",
      onclick: openPhotos,
    });

    const shutterBtn = h(
      "button",
      {
        type: "button",
        class: "cam-shutter",
        "data-testid": "camera-shutter",
        "aria-label": "Take Photo",
        onclick: takePhoto,
      },
      h("span", { class: "cam-shutter-core" }),
    );

    const flipBtn = h(
      "button",
      {
        type: "button",
        class: "cam-flip",
        "data-testid": "camera-flip",
        "aria-label": "Flip Camera",
        onclick: flip,
      },
      h("span", { html: FLIP_SVG }),
    );

    const modeRow = h(
      "div",
      { class: "cam-modes", "aria-hidden": "true" },
      h("span", { class: "cam-mode" }, "VIDEO"),
      h("span", { class: "cam-mode active" }, "PHOTO"),
    );

    const controls = h(
      "div",
      { class: "cam-controls" },
      thumbBtn,
      shutterBtn,
      flipBtn,
    );

    const root = h("div", { class: "app app-camera" });

    if (ctx.bridge && ctx.bridge.native) {
      root.appendChild(
        h(
          "div",
          { class: "cam-topbar" },
          h(
            "button",
            {
              type: "button",
              class: "cam-native",
              "data-testid": "camera-native",
              onclick: openNative,
            },
            "Open Native Camera",
          ),
        ),
      );
    }

    root.appendChild(stage);
    root.appendChild(modeRow);
    root.appendChild(controls);
    root.appendChild(flashEl);

    function applyScene(animate) {
      const scene = SCENES[facing];
      viewfinder.style.cssText = photoStyle(scene);
      viewfinder.dataset.facing = facing;
      facingChip.textContent = scene.facingLabel;
      sceneLayer.innerHTML = sceneSvg(scene.motif);
      if (animate) {
        sceneLayer.classList.remove("swap");
        void sceneLayer.offsetWidth;
        sceneLayer.classList.add("swap");
      }
    }

    function renderThumb(photo) {
      clearNode(thumbBtn);
      if (!photo) {
        thumbBtn.appendChild(
          h("span", { class: "cam-thumb-empty", html: EMPTY_SVG }),
        );
        return;
      }
      const safe = {
        ...photo,
        c1: safeColor(photo.c1, "#3a3a3c"),
        c2: safeColor(photo.c2, "#636366"),
        c3: safeColor(photo.c3, "#1c1c1e"),
      };
      thumbBtn.appendChild(
        h(
          "span",
          { class: "cam-thumb-art", style: photoStyle(safe) },
          h("span", {
            class: "cam-thumb-scene",
            "aria-hidden": "true",
            html: sceneSvg(photo.motif),
          }),
        ),
      );
    }

    function takePhoto() {
      const scene = SCENES[facing];
      const saved = store.add({
        seed: shotSeed++,
        c1: scene.c1,
        c2: scene.c2,
        c3: scene.c3,
        motif: scene.motif,
      });
      renderThumb(saved);

      if (flashTimer) clearTimeout(flashTimer);
      flashEl.classList.remove("on");
      void flashEl.offsetWidth;
      flashEl.classList.add("on");
      flashTimer = setTimeout(() => {
        flashEl.classList.remove("on");
        flashTimer = null;
      }, 320);

      toast("Photo saved");
    }

    function flip() {
      facing = facing === "back" ? "front" : "back";
      applyScene(true);
      flipBtn.classList.remove("spin");
      void flipBtn.offsetWidth;
      flipBtn.classList.add("spin");
    }

    function openNative() {
      let res = { ok: false };
      try {
        res = ctx.bridge.openCamera();
      } catch (err) {
        res = { ok: false, message: "Native camera unavailable" };
      }
      const ok = !!(res && res.ok);
      const msg = ok
        ? "Native camera opened"
        : res && (res.message || res.error)
          ? String(res.message || res.error)
          : "Native camera unavailable";
      toast(msg);
    }

    function openPhotos() {
      if (ctx.device && typeof ctx.device.openApp === "function")
        ctx.device.openApp("photos");
    }

    applyScene(false);
    const existing = store.captured();
    renderThumb(existing.length ? existing[0] : null);

    ctx.onDispose(() => {
      if (flashTimer) {
        clearTimeout(flashTimer);
        flashTimer = null;
      }
    });

    return root;
  },
};
