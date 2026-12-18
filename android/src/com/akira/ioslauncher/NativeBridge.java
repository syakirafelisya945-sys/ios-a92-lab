package com.akira.ioslauncher;

import android.app.Activity;
import android.app.WallpaperManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioManager;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.BatteryManager;
import android.os.Build;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.util.DisplayMetrics;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Jembatan native yang dipanggil runtime web lewat window.A92Native.
 * Semua method mengembalikan String JSON (lihat shared/bridge.js).
 */
public class NativeBridge {
    private final Activity activity;

    NativeBridge(Activity activity) {
        this.activity = activity;
    }

    private void ui(Runnable r) {
        activity.runOnUiThread(r);
    }

    private String ok() {
        return "{\"ok\":true}";
    }

    private String ok(String key, String value) {
        try {
            JSONObject o = new JSONObject();
            o.put("ok", true);
            o.put(key, value);
            return o.toString();
        } catch (Exception e) {
            return ok();
        }
    }

    private String error(String message) {
        try {
            JSONObject o = new JSONObject();
            o.put("ok", false);
            o.put("error", message == null ? "unknown" : message);
            return o.toString();
        } catch (Exception e) {
            return "{\"ok\":false}";
        }
    }

    // ------------------------------------------------------------------ katalog app
    @JavascriptInterface
    public String getApps() {
        JSONArray arr = new JSONArray();
        try {
            PackageManager pm = activity.getPackageManager();
            Intent intent = new Intent(Intent.ACTION_MAIN);
            intent.addCategory(Intent.CATEGORY_LAUNCHER);
            List<ResolveInfo> list = pm.queryIntentActivities(intent, 0);
            Collections.sort(list, new Comparator<ResolveInfo>() {
                @Override
                public int compare(ResolveInfo a, ResolveInfo b) {
                    String la = String.valueOf(a.loadLabel(pmFor(a))).toLowerCase();
                    String lb = String.valueOf(b.loadLabel(pmFor(b))).toLowerCase();
                    return la.compareTo(lb);
                }

                private PackageManager pmFor(ResolveInfo r) {
                    return activity.getPackageManager();
                }
            });
            Set<String> seen = new HashSet<String>();
            for (ResolveInfo ri : list) {
                String pkg = ri.activityInfo.packageName;
                if (pkg.equals(activity.getPackageName())) continue;
                if (!seen.add(pkg)) continue;
                JSONObject o = new JSONObject();
                o.put("id", pkg);
                o.put("pkg", pkg);
                o.put("cls", ri.activityInfo.name);
                o.put("name", String.valueOf(ri.loadLabel(pm)));
                o.put("icon", iconDataUrl(ri.loadIcon(pm)));
                arr.put(o);
            }
        } catch (Exception e) {
            // kembalikan daftar seadanya
        }
        return arr.toString();
    }

    private String iconDataUrl(Drawable d) {
        if (d == null) return "";
        try {
            int size = 96;
            Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bmp);
            d.setBounds(0, 0, size, size);
            d.draw(canvas);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.PNG, 100, out);
            bmp.recycle();
            return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Throwable t) {
            return "";
        }
    }

    // ------------------------------------------------------------------ info perangkat
    @JavascriptInterface
    public String getDeviceInfo() {
        try {
            JSONObject o = new JSONObject();
            o.put("model", Build.MODEL);
            o.put("os", "Android " + Build.VERSION.RELEASE + " (SDK " + Build.VERSION.SDK_INT + ")");
            BatteryManager bm = (BatteryManager) activity.getSystemService(Context.BATTERY_SERVICE);
            int level = bm != null ? bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) : 80;
            o.put("battery", level);
            Intent batt = activity.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            int status = batt != null ? batt.getIntExtra(BatteryManager.EXTRA_STATUS, -1) : -1;
            o.put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING
                    || status == BatteryManager.BATTERY_STATUS_FULL);
            DisplayMetrics dm = activity.getResources().getDisplayMetrics();
            o.put("width", Math.round(dm.widthPixels / dm.density));
            o.put("height", Math.round(dm.heightPixels / dm.density));
            o.put("density", dm.density);
            return o.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    @JavascriptInterface
    public String getStatus() {
        try {
            JSONObject o = new JSONObject();
            boolean airplane = Settings.Global.getInt(
                    activity.getContentResolver(), Settings.Global.AIRPLANE_MODE_ON, 0) == 1;
            o.put("airplane", airplane);
            try {
                WifiManager wm = (WifiManager) activity.getApplicationContext()
                        .getSystemService(Context.WIFI_SERVICE);
                o.put("wifi", wm != null && wm.isWifiEnabled());
            } catch (Exception e) {
                o.put("wifi", true);
            }
            try {
                android.bluetooth.BluetoothAdapter bt = android.bluetooth.BluetoothAdapter.getDefaultAdapter();
                o.put("bluetooth", bt != null && bt.isEnabled());
            } catch (Exception e) {
                o.put("bluetooth", true);
            }
            int brightness = Settings.System.getInt(
                    activity.getContentResolver(), Settings.System.SCREEN_BRIGHTNESS, 128);
            o.put("brightness", Math.round(brightness * 100f / 255f));
            AudioManager am = (AudioManager) activity.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                int max = Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
                o.put("volume", Math.round(am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100f / max));
            }
            return o.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    // ------------------------------------------------------------------ aksi
    @JavascriptInterface
    public String launchApp(String pkg, String cls) {
        try {
            if (pkg == null || pkg.length() == 0) return error("package kosong");
            Intent i = null;
            if (cls != null && cls.length() > 0) {
                i = new Intent(Intent.ACTION_MAIN);
                i.addCategory(Intent.CATEGORY_LAUNCHER);
                i.setComponent(new ComponentName(pkg, cls));
            }
            if (i == null) i = activity.getPackageManager().getLaunchIntentForPackage(pkg);
            if (i == null) return error("App tidak ditemukan: " + pkg);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
            final Intent fi = i;
            ui(new Runnable() {
                @Override
                public void run() {
                    try {
                        activity.startActivity(fi);
                    } catch (Exception ignored) {
                    }
                }
            });
            return ok();
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String torch(final boolean on) {
        if (Build.VERSION.SDK_INT < 23) return error("Torch butuh Android 6+");
        try {
            CameraManager cm = (CameraManager) activity.getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) return error("Kamera tidak tersedia");
            String torchId = null;
            for (String id : cm.getCameraIdList()) {
                CameraCharacteristics ch = cm.getCameraCharacteristics(id);
                Boolean flash = ch.get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (torchId == null && flash != null && flash) torchId = id;
                if (flash != null && flash
                        && ch.get(CameraCharacteristics.LENS_FACING) != null
                        && ch.get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK) {
                    torchId = id;
                    break;
                }
            }
            if (torchId == null) return error("Tidak ada lampu kilat");
            cm.setTorchMode(torchId, on);
            return ok();
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String setBrightness(int percent) {
        final int pct = Math.max(1, Math.min(100, percent));
        try {
            boolean canWrite = Build.VERSION.SDK_INT < 23 || Settings.System.canWrite(activity);
            if (canWrite) {
                Settings.System.putInt(activity.getContentResolver(), Settings.System.SCREEN_BRIGHTNESS,
                        Math.round(pct * 255f / 100f));
                return ok("mode", "system");
            }
        } catch (Exception ignored) {
        }
        ui(new Runnable() {
            @Override
            public void run() {
                WindowManager.LayoutParams lp = activity.getWindow().getAttributes();
                lp.screenBrightness = Math.max(0.01f, pct / 100f);
                activity.getWindow().setAttributes(lp);
            }
        });
        return ok("mode", "window");
    }

    @JavascriptInterface
    public String setVolume(int percent) {
        try {
            AudioManager am = (AudioManager) activity.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return error("Audio tidak tersedia");
            int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            am.setStreamVolume(AudioManager.STREAM_MUSIC,
                    Math.round(Math.max(0, Math.min(100, percent)) * max / 100f), 0);
            return ok();
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String setRotationLock(final boolean on) {
        try {
            if (Build.VERSION.SDK_INT < 23 || Settings.System.canWrite(activity)) {
                Settings.System.putInt(activity.getContentResolver(),
                        Settings.System.ACCELEROMETER_ROTATION, on ? 0 : 1);
                return ok("mode", "system");
            }
        } catch (Exception ignored) {
        }
        ui(new Runnable() {
            @Override
            public void run() {
                if (on) activity.setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LOCKED);
                else activity.setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
            }
        });
        return ok("mode", "activity");
    }

    @JavascriptInterface
    public String openPanel(String panel) {
        String action = Settings.ACTION_SETTINGS;
        if ("wifi".equals(panel)) action = Settings.ACTION_WIFI_SETTINGS;
        else if ("bluetooth".equals(panel)) action = Settings.ACTION_BLUETOOTH_SETTINGS;
        else if ("airplane".equals(panel)) action = Settings.ACTION_AIRPLANE_MODE_SETTINGS;
        return start(new Intent(action));
    }

    @JavascriptInterface
    public String openAppInfo(String pkg) {
        try {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg));
            return start(i);
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String dial(String number) {
        try {
            Intent i = new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + Uri.encode(number)));
            return start(i);
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String sms(String number) {
        try {
            Intent i = new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + Uri.encode(number)));
            return start(i);
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String openUrl(String url) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            return start(i);
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String openCamera() {
        try {
            Intent i = new Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA);
            return start(i);
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public String setWallpaper(String base64Png) {
        try {
            byte[] raw = Base64.decode(base64Png, Base64.DEFAULT);
            final Bitmap bmp = BitmapFactory.decodeByteArray(raw, 0, raw.length);
            if (bmp == null) return error("PNG tidak valid");
            WallpaperManager wm = WallpaperManager.getInstance(activity);
            wm.setBitmap(bmp);
            bmp.recycle();
            return ok();
        } catch (Exception e) {
            return error(e.getMessage());
        }
    }

    @JavascriptInterface
    public void toast(String message) {
        final String msg = message == null ? "" : message;
        ui(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(activity, msg, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private String start(final Intent intent) {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ui(new Runnable() {
            @Override
            public void run() {
                try {
                    activity.startActivity(intent);
                } catch (Exception ignored) {
                }
            }
        });
        return ok();
    }
}
