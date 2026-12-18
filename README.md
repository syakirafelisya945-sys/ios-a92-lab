# iOS Lab A92

Replika antarmuka bergaya iOS 18 untuk OPPO A92 (CPH2059, Android 11, non-root) — dibangun sebagai web app murni (ES modules, tanpa framework) lalu dibungkus WebView APK yang berfungsi sebagai launcher.

> Ini **bukan** iOS dan bukan sistem operasi. Tidak ada aset, font, atau kode Apple di sini. Semua ikon, wallpaper, dan teks dibuat sendiri. Ini proyek hobi bergaya iOS di atas Android.

## Isi

| Path                      | Isi                                                                                                                                                       |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/`                 | Kode inti yang dipakai bersama lab dan APK: `runtime.js`, `core.css`, `bridge.js`, `icons.js`, `wallpapers.js`, `profiles.js`, `ui.js`, `logic/`, `apps/` |
| `shared/apps/`            | 29 app bawaan (Calculator, Clock, Notes, Weather, Photos, Camera, Music, Messages, Phone, Settings, dst.)                                                 |
| `lab/`                    | Lab dua panel: iPhone 11 (referensi) vs OPPO A92 (target) + parity harness                                                                                |
| `android/`                | Wrapper WebView native (Java), manifest launcher, ikon, dan entry web APK                                                                                 |
| `test.js` / `test-dom.js` | Test logika murni dan test DOM runtime + 29 app (happy-dom)                                                                                               |

## Arsitektur

- Satu kode UI dipakai di dua tempat. Lab memuat dua instance dengan profil berbeda (`shared/profiles.js`), APK memuat satu instance fullscreen.
- `shared/bridge.js`: di web memakai mock bridge; di APK memanggil `window.A92Native` (Java).
- `android/.../NativeBridge.java` menyediakan katalog app Android asli (termasuk ikon), info perangkat, status baterai/Wi-Fi/Bluetooth, buka app, senter, kecerahan, volume, wallpaper, dial/SMS/URL/kamera, dan toast.
- Aset web APK disajikan lewat origin lokal `https://ioslab.local` yang di-intercept `WebViewClient` dari folder `assets/web/` → ES module & localStorage jalan normal tanpa internet.

## Menjalankan Lab

```bash
cd ~/projects/ios-a92-lab
python3 -m http.server 8000
```

Buka `http://localhost:8000/lab/` di Chrome (atau `http://<ip-hp>:8000/lab/` dari perangkat lain di Wi-Fi yang sama). Tombol tampilan: Dua Panel / iPhone 11 / OPPO A92. Tombol **Jalankan Parity Test** menjalankan skenario yang sama di kedua panel dan membandingkan hasilnya.

## Test

```bash
bun install        # sekali: memasang happy-dom
bun run test       # node test.js && node test-dom.js
```

Status terakhir: **24 test logika + 70 test DOM lulus, 0 gagal.**

## Build APK

Tanpa Android SDK lokal, build dilakukan di GitHub Actions (`.github/workflows/build.yml`) pada push ke `main`. Workflow menjalankan test web, menyiapkan build-tools 29.0.3 + platform android-29, lalu `aapt2 → javac → d8 → zipalign → apksigner` dan mengunggah artefak `ios-a92-apk`.

Hasil build diunduh lewat `gh run download`, lalu dipasang:

```bash
termux-open ios-a92.apk     # atau: adb install -r ios-a92.apk
```

Setelah terpasang, pilih **iOS Lab A92** sebagai launcher default (Settings → Apps → Default apps → Home app), atau buka sebagai aplikasi biasa.

APK ditandatangani dengan kunci rilis tetap (`IOSLAB_KEYSTORE_B64` di GitHub Secrets, fallback generate acak bila secret kosong), jadi update berikutnya bisa dipasang menimpa tanpa uninstall. Build pertama (v1.0, `versionCode 1`) memakai kunci acak, sehingga v1.1 perlu uninstall sekali.

## Bridge native (`window.A92Native`)

Method mengembalikan string JSON: `getApps`, `getDeviceInfo`, `getStatus`, `launchApp(pkg, cls)`, `torch(on)`, `setBrightness(pct)`, `setVolume(pct)`, `setRotationLock(on)`, `openPanel(panel)`, `openAppInfo(pkg)`, `dial(number)`, `sms(number)`, `openUrl(url)`, `openCamera()`, `setWallpaper(pngBase64)`, `toast(msg)`.

Kontrak modul app ada di `shared/apps/CONTRACT.md`.

## Lisensi & kredit

Kode proyek ini milik pembuatnya. Font **Inter** oleh Rasmus Andersson memakai SIL Open Font License (lihat `shared/fonts/OFL-Inter.txt`).
