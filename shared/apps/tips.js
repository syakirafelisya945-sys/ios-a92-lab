import { h, injectStyle } from "../ui.js";

const CSS = `
.app-tips { display:flex; flex-direction:column; height:100%; overflow:hidden; background:linear-gradient(180deg,#f7f7fb 0%,#eceef5 100%); color:var(--fg); }
.app-tips .tip-head { flex:0 0 auto; padding:calc(var(--status-h) + 14px) 20px 12px; }
.app-tips .tip-eyebrow { font-size:11px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#ff9500; }
.app-tips .tip-head h1 { margin:2px 0 4px; font-size:34px; line-height:1.05; font-weight:800; letter-spacing:-1.1px; }
.app-tips .tip-head p { margin:0; max-width:310px; font-size:13px; line-height:1.45; color:var(--sub); }
.app-tips .tip-viewport { flex:1; min-height:0; overflow:hidden; padding:6px 18px; touch-action:pan-y; }
.app-tips .tip-track { display:flex; height:100%; transition:transform .38s cubic-bezier(.3,.8,.3,1); will-change:transform; }
.app-tips .tip-card { position:relative; flex:0 0 100%; height:100%; box-sizing:border-box; overflow:hidden; border-radius:24px; padding:22px 22px 24px; display:flex; flex-direction:column; color:#fff; box-shadow:0 16px 36px rgba(20,20,50,.2); }
.app-tips .tip-card::before { content:""; position:absolute; width:230px; height:230px; border-radius:50%; right:-88px; top:-96px; background:rgba(255,255,255,.13); }
.app-tips .tip-card::after { content:""; position:absolute; width:170px; height:170px; border-radius:50%; left:-70px; bottom:-80px; background:rgba(255,255,255,.09); }
.app-tips .tip-tag { position:relative; z-index:1; align-self:flex-start; font-size:10px; font-weight:700; letter-spacing:.09em; text-transform:uppercase; padding:5px 9px; border-radius:99px; background:rgba(255,255,255,.2); }
.app-tips .tip-num { position:relative; z-index:1; margin-top:8px; font-size:62px; font-weight:800; line-height:.95; letter-spacing:-3px; opacity:.24; }
.app-tips .tip-glyph { position:relative; z-index:1; width:54px; height:54px; border-radius:16px; background:rgba(255,255,255,.19); display:grid; place-items:center; margin-top:6px; }
.app-tips .tip-glyph svg { width:30px; height:30px; }
.app-tips .tip-title { position:relative; z-index:1; margin-top:auto; font-size:25px; line-height:1.14; font-weight:800; letter-spacing:-.7px; }
.app-tips .tip-body { position:relative; z-index:1; margin-top:9px; font-size:13.5px; line-height:1.52; opacity:.93; }
.app-tips .tip-0 { background:linear-gradient(150deg,#5e5ce6 0%,#0a84ff 100%); }
.app-tips .tip-1 { background:linear-gradient(150deg,#34c759 0%,#0a7cff 100%); }
.app-tips .tip-2 { background:linear-gradient(150deg,#2c2c54 0%,#5e5ce6 100%); }
.app-tips .tip-3 { background:linear-gradient(150deg,#ff9f0a 0%,#ff375f 100%); }
.app-tips .tip-4 { background:linear-gradient(150deg,#af52de 0%,#5e5ce6 100%); }
.app-tips .tip-foot { flex:0 0 auto; padding:12px 20px 30px; }
.app-tips .tip-progress { text-align:center; font-size:11.5px; font-weight:600; letter-spacing:.04em; color:var(--sub); margin-bottom:9px; }
.app-tips .tip-dots { display:flex; justify-content:center; align-items:center; gap:7px; margin-bottom:13px; }
.app-tips .tip-dot { width:7px; height:7px; padding:0; border:none; border-radius:99px; background:rgba(60,60,67,.24); cursor:pointer; transition:width .2s ease, background .2s ease; }
.app-tips .tip-dot.on { width:21px; background:var(--accent); }
.app-tips .tip-btns { display:flex; gap:10px; }
.app-tips .tip-prev, .app-tips .tip-next { flex:1; height:46px; border:none; border-radius:14px; font:inherit; font-size:15px; font-weight:600; cursor:pointer; transition:background .18s, color .18s, transform .1s; }
.app-tips .tip-prev { background:var(--card); color:var(--fg); box-shadow:0 1px 3px rgba(0,0,0,.07); }
.app-tips .tip-next { background:var(--accent); color:#fff; }
.app-tips .tip-next.start { background:#34c759; }
.app-tips .tip-prev:active, .app-tips .tip-next:active { transform:scale(.97); }
`;

const GLYPHS = {
  gesture:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"/></svg>',
  battery:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="17" height="10" rx="3"/><path d="M22 10.4v3.2"/><path d="m12.6 8.6-3.1 4.1h2.6l-1 3 3.4-4.3h-2.6z" fill="currentColor" stroke="none"/></svg>',
  privacy:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.2" width="15" height="10.3" rx="2.6"/><path d="M8 10.2V7.8a4 4 0 0 1 8 0v2.4"/><circle cx="12" cy="15.3" r="1.3" fill="currentColor" stroke="none"/></svg>',
  control:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5v15M12 4.5v15M19 4.5v15"/><circle cx="5" cy="9" r="2.1" fill="currentColor" stroke="none"/><circle cx="12" cy="15" r="2.1" fill="currentColor" stroke="none"/><circle cx="19" cy="8" r="2.1" fill="currentColor" stroke="none"/></svg>',
  focus:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.2 2.6 2.6 5-5.4"/></svg>',
};

const TIPS = [
  {
    tag: "Gestur",
    title: "Kuasa di Ujung Jari",
    body: "Geser dari tepi kiri untuk kembali. Tarik dari atas untuk notifikasi, dan dari kanan atas untuk Control Center. Sedikit latihan, jauh lebih cepat.",
    glyph: "gesture",
  },
  {
    tag: "Baterai",
    title: "Baterai Tahan Seharian",
    body: "Jaga level antara 20–80%, aktifkan mode gelap, dan turunkan kecerahan. Batasi refresh latar belakang untuk aplikasi yang jarang dipakai.",
    glyph: "battery",
  },
  {
    tag: "Privasi",
    title: "Jaga Data Pribadi",
    body: "Cek izin lokasi, kamera, dan mikrofon secara berkala. Pakai kode sandi panjang dan aktifkan verifikasi dua langkah di akun penting.",
    glyph: "privacy",
  },
  {
    tag: "Kontrol Pusat",
    title: "Semua Cepat dari Satu Tempat",
    body: "Buka Control Center untuk senter, timer, musik, dan mode fokus. Tekan lama sebuah tombol untuk membuka opsi tambahan yang jarang terlihat.",
    glyph: "control",
  },
  {
    tag: "Produktivitas",
    title: "Kerja Lebih Rapi",
    body: "Tulis satu prioritas utama setiap pagi. Simpan ide di Notes, jadwalkan pengingat, dan aktifkan mode Fokus saat butuh konsentrasi.",
    glyph: "focus",
  },
];

export default {
  id: "tips",
  name: "Tips",
  category: "Information",
  icon: "tips",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-tips", CSS);

    let index = 0;

    const track = h(
      "div",
      { class: "tip-track" },
      TIPS.map((tip, i) =>
        h(
          "article",
          { class: `tip-card tip-${i}` },
          h("div", { class: "tip-tag" }, tip.tag),
          h("div", { class: "tip-num" }, String(i + 1).padStart(2, "0")),
          h("div", { class: "tip-glyph", html: GLYPHS[tip.glyph] }),
          h("h2", { class: "tip-title" }, tip.title),
          h("p", { class: "tip-body" }, tip.body),
        ),
      ),
    );

    const progress = h(
      "div",
      { class: "tip-progress", "aria-live": "polite" },
      `1 of ${TIPS.length}`,
    );

    const dots = h(
      "div",
      { class: "tip-dots", role: "tablist", "aria-label": "Tip slides" },
      TIPS.map((tip, i) =>
        h("button", {
          class: "tip-dot" + (i === 0 ? " on" : ""),
          type: "button",
          role: "tab",
          "aria-label": `Tip ${i + 1}: ${tip.title}`,
          "aria-selected": i === 0 ? "true" : "false",
          "data-testid": `tips-dot-${i}`,
          onclick: () => goTo(i),
        }),
      ),
    );

    const prevBtn = h(
      "button",
      {
        class: "tip-prev",
        type: "button",
        "data-testid": "tips-prev",
        onclick: () => goTo(index - 1),
      },
      "Previous",
    );

    const nextBtn = h(
      "button",
      {
        class: "tip-next",
        type: "button",
        "data-testid": "tips-next",
        onclick: () => {
          if (index === TIPS.length - 1) {
            goTo(0);
            ctx.device.toast("Mulai dari tip pertama");
            return;
          }
          goTo(index + 1);
        },
      },
      "Next",
    );

    function goTo(next) {
      index = ((next % TIPS.length) + TIPS.length) % TIPS.length;
      track.style.transform = `translateX(${-index * 100}%)`;
      progress.textContent = `${index + 1} of ${TIPS.length}`;
      for (let i = 0; i < dots.children.length; i++) {
        const dot = dots.children[i];
        const on = i === index;
        dot.classList.toggle("on", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      }
      const last = index === TIPS.length - 1;
      nextBtn.textContent = last ? "Mulai" : "Next";
      nextBtn.classList.toggle("start", last);
    }

    const viewport = h(
      "div",
      { class: "tip-viewport", "aria-roledescription": "carousel" },
      track,
    );

    let startX = null;
    let startY = null;
    const onPointerDown = (e) => {
      startX = e.clientX;
      startY = e.clientY;
    };
    const onPointerUp = (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = null;
      startY = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
        goTo(index + (dx < 0 ? 1 : -1));
      }
    };
    const onPointerCancel = () => {
      startX = null;
      startY = null;
    };
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerCancel);
    ctx.onDispose(() => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerCancel);
    });

    const onKey = (e) => {
      if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "ArrowLeft") goTo(index - 1);
    };
    document.addEventListener("keydown", onKey);
    ctx.onDispose(() => document.removeEventListener("keydown", onKey));

    const root = h(
      "div",
      { class: "app app-tips" },
      h(
        "div",
        { class: "tip-head" },
        h("div", { class: "tip-eyebrow" }, "iPhone Guide"),
        h("h1", {}, "Tips"),
        h(
          "p",
          {},
          "Lima kebiasaan kecil yang membuat HP terasa lebih cepat, aman, dan nyaman.",
        ),
      ),
      viewport,
      h(
        "div",
        { class: "tip-foot" },
        progress,
        dots,
        h("div", { class: "tip-btns" }, prevBtn, nextBtn),
      ),
    );

    goTo(0);
    return root;
  },
};
