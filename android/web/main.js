// Entry point APK: pasang runtime fullscreen di atas bridge native A92Native.
import { createRuntime } from "./shared/runtime.js";

const mount = document.getElementById("mount");
const runtime = createRuntime({
  profileId: "a92",
  mountEl: mount,
  fullscreen: true,
  hardwareBack: true,
});

// Dipakai MainActivity untuk tombol Back fisik.
window.__a92 = runtime;
window.__a92Back = () => runtime.handleBack();

// Setelah kembali dari app Android lain, segarkan info baterai/status.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") runtime.refreshDeviceInfo();
});
