# Kontrak modul aplikasi — ios-a92-lab

Semua app di `shared/apps/<id>.js` adalah ES module tanpa dependensi luar.
Contoh lengkap: `shared/apps/calculator.js`. Helper: `shared/ui.js`, ikon: `shared/icons.js`.

## Bentuk modul

```js
import { h, injectStyle } from "../ui.js";

const CSS = `.app-<id> { ... }`; // WAJIB di-scope dengan prefix .app-<id>

export default {
  id: "clock",
  name: "Clock", // nama di home screen (English, gaya iOS)
  category: "Utilities", // Productivity | Utilities | Information | Social | Entertainment | Other
  icon: "clock", // id ikon di shared/icons.js
  appearance: "dark", // 'dark' | 'light' -> mengatur CSS var bawaan
  statusStyle: "light", // opsional: 'light' (teks status putih) | 'dark'
  mount(ctx) {
    injectStyle("app-clock", CSS);
    // ... bangun DOM ...
    return rootElement; // HTMLElement yang diisi ke .app-screen
  },
};
```

`mount(ctx)` dipanggil ulang setiap app dibuka dan setiap kali `ctx.device.closeApp()` / pindah app
semua `ctx.onDispose(fn)` dijalankan. **Semua timer/listener wajib didaftarkan ke `ctx.onDispose`.**

## ctx

- `ctx.root` — elemen `.app-screen` (jangan diganti; return elemen anak untuk diisi).
- `ctx.storage` — `{ get(key, fallback), set(key, value), remove(key) }` JSON, namespace per app.
- `ctx.device.openStore(nama)` — store bersama antar-app (mis. `'photos'`), dipakai `createPhotosStore(...)`.
- `ctx.bridge` — jembatan native/mock (lihat `shared/bridge.js`):
  - `ctx.bridge.native` (boolean — `true` hanya di APK)
  - `getDeviceInfo()`, `getApps()`, `launchApp(app)`, `torch(on)`, `setBrightness(pct)`, `setVolume(pct)`,
    `openPanel('wifi'|'bluetooth'|'airplane'|'settings')`, `openAppInfo(pkg)`, `dial(number)`,
    `sms(number)`, `openUrl(url)`, `openCamera()`, `setWallpaper(pngBase64)`, `toast(msg)`
  - method mengembalikan `{ ok, ... }`. Di web mock, yang butuh hardware mengembalikan `{ ok:false, mock:true }`.
- `ctx.device`:
  - `getSetting(k)`, `setSetting(k, v)` — setting perangkat (`theme`, `wallpaper`, `brightness`, `volume`, `hidden`, dll; lihat `shared/logic/device-state.js`)
  - `getApps()` — katalog app saat ini (builtin + native), tiap item `{ id, name, category, iconId|iconUrl }`
  - `openApp(id, options?)`, `closeApp()`, `goHome()`
  - `toast(msg)`, `notify({ appId, title, body })`
  - `music` — `{ getState(), play(), pause(), toggle(), next(), prev(), seek(ratio), onChange(fn) }`
    (state: `{ index, progress, playing }`, lagu dari `shared/logic/music.js`)
  - `isNative` (sama dengan `ctx.bridge.native`), `profile` (`{ id, name, width, height, ... }`)
  - `hideApp(id)` / `unhideApp(id)` — kelola daftar `hidden` (hapus dari Home, tetap di App Library)
  - `showSheet({ title, message, actions })` — bottom sheet; `actions: [{ label, style:'default'|'destructive'|'cancel', onClick }]`
- `ctx.onDispose(fn)` — daftarkan pembersih (clearInterval, clearTimeout, removeEventListener, unsubscribe).
- `ctx.options` — opsi dari `openApp(id, options)` (mis. `{ tab:'timer' }` atau `{ number:'0812' }` atau `{ new:true }`).

## Aturan tampilan

- Root app: `<div class="app app-<id>">`. Isi `min-height:100%`; app dengan tinggi penuh: `height:100%`.
- `appearance:'light'` memberi CSS var: `--bg:#f2f2f7; --fg:#000; --sub:rgba(60,60,67,.6); --card:#fff; --card-2:#f2f2f7; --sep:rgba(60,60,67,.2); --accent:#007aff;`
- `appearance:'dark'` memberi: `--bg:#000; --fg:#fff; --sub:rgba(235,235,245,.6); --card:#1c1c1e; --card-2:#2c2c2e; --sep:rgba(84,84,88,.65); --accent:#0a84ff;`
- Gunakan `background: var(--bg); color: var(--fg);` di `.app` agar konsisten. Boleh override untuk app bergaya khusus
  (Weather biru, Calculator hitam, Music gelap).
- **Status bar perangkat selalu ada di atas** (area `var(--status-h)` px). Jangan menaruh konten penting di area itu:
  beri `padding-top: var(--status-h)` atau lebih.
- **Home indicator** perangkat selalu di bawah (ketuk = pulang). Beri `padding-bottom` >= 26px untuk konten yang bisa di-scroll.
- Font inherit (`Inter`). Jangan muat font eksternal. Tanpa gambar eksternal/URL jaringan.
- Semua teks UI pakai bahasa Inggris gaya iOS (mis. "Edit", "Done", "Add", "Delete", "Settings"), konten seed boleh Indonesia.
- Semua interaksi harus **berfungsi** (tanpa tombol mati). Persistensi pakai `ctx.storage` / `ctx.device.openStore`.
- Jangan pakai `innerHTML` dengan input pengguna; pakai `h()` dari `shared/ui.js`.
- Sertakan atribut `data-testid` pada kontrol utama (lihat spesifikasi tiap app).

## Komponen CSS global (dari `shared/core.css`)

- `.nav-large` — judul besar (34px bold), `.nav-bar` — bar atas (judul tengah), `.nav-back` — tombol kembali teks biru.
- `.list-group` — kartu daftar rounded (bg `var(--card)`), `.list-row` / `.list-row.tappable` — baris (dibuat `listRow()` di ui.js),
  `.row-title`, `.row-sub`, `.list-row-icon`, `.list-row-right`, `.chevron`.
- `.ios-switch` — switch (buat dengan `switchButton(checked, onChange)`), `.segmented` — kontrol segmen, `.seg-btn.on` aktif.
- `.empty` — state kosong, `.btn-primary` — tombol utama biru, `.pill-btn` — tombol pill.
- `.tabbar` — bar tab bawah (fixed dalam app, blur), `.tabbar-btn` / `.on`.
- `.app-scroll` — area scroll vertikal penuh (`height:100%; overflow-y:auto; padding-top:var(--status-h)`).
- `.sheet-*` disediakan runtime lewat `ctx.device.showSheet()`; jangan bikin sheet sendiri.

## Pengujian

- `node --check shared/apps/<id>.js` harus lolos.
- Jangan mengubah file di luar daftar tugasmu (jangan sentuh runtime, core.css, test.js, file app lain).
- Jangan menyentuh `shared/apps/index.js` (dirakit oleh Ketua).
