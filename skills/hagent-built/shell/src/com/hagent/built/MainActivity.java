package com.hagent.built;

import android.app.Activity;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.SoundPool;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Log;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONArray;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

// One full-screen WebView plays the flow (player.html); this class only adds what a
// WebView cannot do well: real Android haptics, low-latency sounds and the back key.
public class MainActivity extends Activity {
    static final String TAG = "hagent-built";

    WebView web;
    Vibrator vibrator;
    SoundPool pool;
    final Map<String, Integer> sounds = new HashMap<>();
    final Set<String> warned = new HashSet<>();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().getAttributes().layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        setVolumeControlStream(AudioManager.STREAM_MUSIC);

        vibrator = getSystemService(Vibrator.class);
        pool = new SoundPool.Builder().setMaxStreams(6).setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build();
        loadSounds("sounds");      // defaults shipped with the player
        loadSounds("flow/sounds"); // the prototype's own sounds win on a name clash

        web = new WebView(this);
        web.setBackgroundColor(0xFF000000);
        web.getSettings().setJavaScriptEnabled(true);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebChromeClient(new WebChromeClient() { // player errors show in adb logcat -s hagent-built
            @Override public boolean onConsoleMessage(ConsoleMessage m) {
                Log.println(m.messageLevel() == ConsoleMessage.MessageLevel.ERROR ? Log.ERROR : Log.INFO, TAG,
                        m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 33) { // Android 16+ never calls onBackPressed for predictive back
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    () -> web.evaluateJavascript("proto.back()", null));
        }
        setContentView(web);
        hideSystemBars();
        web.loadUrl("file:///android_asset/player.html");
        logCapabilities();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @SuppressWarnings("deprecation") // minSdk 29: WindowInsetsController is API 30+
    void hideSystemBars() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { // Android 10 to 12
        web.evaluateJavascript("proto.back()", null); // the player calls Android.exit() at the first screen
    }

    @Override
    protected void onDestroy() {
        pool.release();
        web.destroy();
        super.onDestroy();
    }

    void loadSounds(String dir) {
        try {
            String[] files = getAssets().list(dir);
            if (files == null) return;
            for (String f : files) {
                int dot = f.lastIndexOf('.');
                if (dot <= 0) continue;
                try (AssetFileDescriptor fd = getAssets().openFd(dir + "/" + f)) { // needs the file stored uncompressed
                    sounds.put(f.substring(0, dot), pool.load(fd, 1));
                } catch (Exception e) {
                    warnOnce("load:" + f, "Sound " + f + " could not load");
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "sounds in " + dir + ": " + e);
        }
    }

    void warnOnce(String key, String message) {
        if (!warned.add(key)) return;
        Log.w(TAG, message);
        runOnUiThread(() -> Toast.makeText(this, message, Toast.LENGTH_SHORT).show());
    }

    // ---- haptics ----

    static final Map<String, Integer> PREDEFINED = new HashMap<>();
    static final Map<String, Integer> PRIMITIVES = new HashMap<>();
    static final Map<String, Integer> VIEW_FEEDBACK = new HashMap<>();
    static final Map<String, Integer> VIEW_FEEDBACK_API = new HashMap<>();

    static {
        PREDEFINED.put("tick", VibrationEffect.EFFECT_TICK);
        PREDEFINED.put("click", VibrationEffect.EFFECT_CLICK);
        PREDEFINED.put("heavy", VibrationEffect.EFFECT_HEAVY_CLICK);
        PREDEFINED.put("double", VibrationEffect.EFFECT_DOUBLE_CLICK);

        // Composition primitives: the expressive ones. click and tick also exist here for compositions.
        PRIMITIVES.put("click", VibrationEffect.Composition.PRIMITIVE_CLICK);
        PRIMITIVES.put("tick", VibrationEffect.Composition.PRIMITIVE_TICK);
        PRIMITIVES.put("rise", VibrationEffect.Composition.PRIMITIVE_QUICK_RISE);
        PRIMITIVES.put("slow_rise", VibrationEffect.Composition.PRIMITIVE_SLOW_RISE);
        PRIMITIVES.put("fall", VibrationEffect.Composition.PRIMITIVE_QUICK_FALL);
        PRIMITIVES.put("thud", VibrationEffect.Composition.PRIMITIVE_THUD);
        PRIMITIVES.put("spin", VibrationEffect.Composition.PRIMITIVE_SPIN);
        PRIMITIVES.put("low_tick", VibrationEffect.Composition.PRIMITIVE_LOW_TICK);

        // System feedback a real app gets from View.performHapticFeedback; it follows the phone's
        // "touch feedback" setting. The number is the API level that added it.
        VIEW_FEEDBACK.put("confirm", HapticFeedbackConstants.CONFIRM);
        VIEW_FEEDBACK_API.put("confirm", 30);
        VIEW_FEEDBACK.put("reject", HapticFeedbackConstants.REJECT);
        VIEW_FEEDBACK_API.put("reject", 30);
        VIEW_FEEDBACK.put("long_press", HapticFeedbackConstants.LONG_PRESS);
        VIEW_FEEDBACK_API.put("long_press", 29);
        VIEW_FEEDBACK.put("keyboard", HapticFeedbackConstants.KEYBOARD_TAP);
        VIEW_FEEDBACK_API.put("keyboard", 29);
        VIEW_FEEDBACK.put("clock_tick", HapticFeedbackConstants.CLOCK_TICK);
        VIEW_FEEDBACK_API.put("clock_tick", 29);
        VIEW_FEEDBACK.put("gesture_start", HapticFeedbackConstants.GESTURE_START);
        VIEW_FEEDBACK_API.put("gesture_start", 30);
        VIEW_FEEDBACK.put("gesture_end", HapticFeedbackConstants.GESTURE_END);
        VIEW_FEEDBACK_API.put("gesture_end", 30);
        VIEW_FEEDBACK.put("toggle_on", HapticFeedbackConstants.TOGGLE_ON);
        VIEW_FEEDBACK_API.put("toggle_on", 34);
        VIEW_FEEDBACK.put("toggle_off", HapticFeedbackConstants.TOGGLE_OFF);
        VIEW_FEEDBACK_API.put("toggle_off", 34);
    }

    static int primitiveApi(int p) {
        return (p == VibrationEffect.Composition.PRIMITIVE_THUD || p == VibrationEffect.Composition.PRIMITIVE_SPIN
                || p == VibrationEffect.Composition.PRIMITIVE_LOW_TICK) ? 31 : 30;
    }

    void haptic(String spec) {
        if (vibrator == null || !vibrator.hasVibrator()) {
            warnOnce("novib", "This device has no vibrator");
            return;
        }
        try {
            if (spec.startsWith("[")) { compose(new JSONArray(spec), spec); return; }
            if (spec.startsWith("buzz:")) {
                vibrator.vibrate(VibrationEffect.createOneShot(Long.parseLong(spec.substring(5)),
                        VibrationEffect.DEFAULT_AMPLITUDE));
                return;
            }
            Integer feedback = VIEW_FEEDBACK.get(spec);
            if (feedback != null) {
                if (Build.VERSION.SDK_INT >= VIEW_FEEDBACK_API.get(spec)) {
                    runOnUiThread(() -> web.performHapticFeedback(feedback));
                } else {
                    warnOnce(spec, "Android " + Build.VERSION.SDK_INT + " has no '" + spec + "' haptic; played click");
                    vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK));
                }
                return;
            }
            Integer predefined = PREDEFINED.get(spec);
            if (predefined != null) { vibrator.vibrate(VibrationEffect.createPredefined(predefined)); return; }
            if (PRIMITIVES.containsKey(spec)) { compose(new JSONArray().put(new JSONArray().put(spec)), spec); return; }
            warnOnce(spec, "Unknown haptic: " + spec);
        } catch (Exception e) {
            warnOnce(spec, "Haptic '" + spec + "' failed: " + e.getMessage());
        }
    }

    // spec: [["click", 1.0, 0], ["thud", 0.6, 80]] = primitive, scale 0..1, delay ms before it
    void compose(JSONArray steps, String key) throws Exception {
        if (Build.VERSION.SDK_INT >= 30) {
            VibrationEffect.Composition c = VibrationEffect.startComposition();
            boolean supported = true;
            for (int i = 0; i < steps.length() && supported; i++) {
                JSONArray s = steps.getJSONArray(i);
                Integer p = PRIMITIVES.get(s.getString(0));
                if (p == null) throw new IllegalArgumentException("unknown primitive " + s.getString(0));
                supported = Build.VERSION.SDK_INT >= primitiveApi(p) && vibrator.areAllPrimitivesSupported(p);
                if (supported) c.addPrimitive(p, (float) s.optDouble(1, 1.0), s.optInt(2, 0));
            }
            if (supported) { vibrator.vibrate(c.compose()); return; }
        }
        warnOnce(key, "This phone can't play rich haptic " + key + "; played a basic click");
        vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK));
    }

    void logCapabilities() {
        StringBuilder b = new StringBuilder("Android ").append(Build.VERSION.SDK_INT).append(", ")
                .append(Build.MANUFACTURER).append(' ').append(Build.MODEL);
        if (vibrator != null) {
            b.append(", amplitude control ").append(vibrator.hasAmplitudeControl());
            if (Build.VERSION.SDK_INT >= 30) {
                for (Map.Entry<String, Integer> e : PRIMITIVES.entrySet()) {
                    boolean ok = Build.VERSION.SDK_INT >= primitiveApi(e.getValue())
                            && vibrator.areAllPrimitivesSupported(e.getValue());
                    b.append(", ").append(e.getKey()).append(ok ? " yes" : " no");
                }
            }
        }
        Log.i(TAG, b.toString());
    }

    class Bridge {
        @JavascriptInterface public void haptic(String spec) { MainActivity.this.haptic(spec); }

        @JavascriptInterface public void sound(String name) {
            Integer id = sounds.get(name);
            if (id == null) warnOnce("snd:" + name, "No sound named " + name);
            else pool.play(id, 1f, 1f, 1, 0, 1f);
        }

        @JavascriptInterface public void exit() { runOnUiThread(MainActivity.this::finish); }

        @JavascriptInterface public void error(String message) { warnOnce("err:" + message, "Prototype error: " + message); }
    }
}
