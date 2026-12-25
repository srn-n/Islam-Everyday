package com.simplymadestudio.islameveryday;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.os.Build;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Keeps Android's launch screen in step with the appearance chosen inside the app: the mode (system, light or dark) and,
 * since 14 Nov 2026, the light and dark theme too, so the app opens on exactly the colour it will show, with no shift.
 * - Android 13+: the launch screen of the next start is the theme pair's own launch theme (setSplashScreenTheme).
 * - Android 11 and older: no system launch picture; the first frame is the window, painted in the theme's ground.
 * - Android 12 / 12L: only light or dark can be chosen; it shows the default Sandstone / Jade (values/colors.xml).
 * Three words are kept on the phone (mode, light theme, dark theme); nothing else is stored or sent anywhere.
 */
@CapacitorPlugin(name = "Appearance")
public class AppearancePlugin extends Plugin {
    static final String PREFS = "ie_appearance", KEY = "mode", LT = "light", DT = "dark";
    // 11 Dec 2026 (owner): three themes for each appearance. Removed ids (classic, rose, ember, violet) are moved by the
    // app (THEME_MOVED in app.js) and fall back to the defaults here until the app saves again.
    static final String[] LIGHT = { "sandstone", "sage", "sky" }, DARK = { "jade", "indigo", "teal" };
    // Ground colours of the six themes, the same as assets/app.css (tools/launch-themes.mjs; tests/launch.test.mjs).
    static final int[] LIGHT_GROUND = { 0xFFF3EADB, 0xFFEDF0E6, 0xFFEDF3FA },
        DARK_GROUND = { 0xFF08120F, 0xFF0B1320, 0xFF121110 };

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** What was last chosen in the app: "light", "dark" or "system". */
    static String saved(Context c) {
        try { return prefs(c).getString(KEY, "system"); } catch (Exception e) { return "system"; }
    }

    private static int idx(String[] list, String v, int dflt) { for (int i = 0; i < list.length; i++) if (list[i].equals(v)) return i; return dflt; }
    /** The light and dark theme last chosen (defaults: Sandstone and Jade, as a new install). */
    static int lightTheme(Context c) { try { return idx(LIGHT, prefs(c).getString(LT, "sandstone"), 0); } catch (Exception e) { return 0; } }
    static int darkTheme(Context c) { try { return idx(DARK, prefs(c).getString(DT, "jade"), 0); } catch (Exception e) { return 0; } }

    /** Whether this start shows the dark appearance (the app's choice, or the phone's with "system"). */
    static boolean isDark(Context c) {
        String m = saved(c);
        if ("light".equals(m)) return false;
        if ("dark".equals(m)) return true;
        return phoneDark(c);
    }

    /**
     * Whether the PHONE is dark, whatever this app has chosen for itself (26 Dec 2026, owner: "my phone is dark, but Match
     * phone's theme does not follow it"). The page used to find out from prefers-color-scheme, which the WebView takes from
     * the activity's theme and does not renew when that changes under a running app.
     * On Android 12 and later the app's own light or dark also shows in its configuration (setApplicationNightMode) and is
     * taken off a moment after it is asked for; until then the phone's own setting is read. On a schedule (sunset to
     * sunrise) that setting does not say which it is, and the configuration answers as soon as it is renewed (then
     * MainActivity.onConfigurationChanged tells the page).
     */
    static boolean phoneDark(Context c) {
        try {
            int nm = prefs(c).getInt("nm", -1);
            boolean own = nm == UiModeManager.MODE_NIGHT_NO || nm == UiModeManager.MODE_NIGHT_YES;
            if (Build.VERSION.SDK_INT >= 31 && (own || SystemClock.elapsedRealtime() - lifted < 1500)) {
                UiModeManager ui = (UiModeManager) c.getSystemService(Context.UI_MODE_SERVICE);
                int m = ui == null ? -1 : ui.getNightMode();
                if (m == UiModeManager.MODE_NIGHT_YES) return true;
                if (m == UiModeManager.MODE_NIGHT_NO) return false;
            }
        } catch (Exception ignored) {}
        try {
            Context a = c.getApplicationContext() == null ? c : c.getApplicationContext();
            return (a.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        } catch (Exception e) { return false; }
    }
    /** When this app's own light or dark was last taken off (elapsedRealtime). */
    private static volatile long lifted = -10000;

    /** What the page may ask at any time, answered at once: two yes-or-no facts, nothing else. */
    static final class Phone {
        private final Context c;
        Phone(Context c) { this.c = c; }
        @JavascriptInterface
        public boolean dark() { return phoneDark(c); }
        /** Whether the location permission has already been given (the page then refreshes the place without asking). */
        @JavascriptInterface
        public boolean located() {
            try { return ContextCompat.checkSelfPermission(c, android.Manifest.permission.ACCESS_COARSE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED; } catch (Exception e) { return false; }
        }
    }

    /** Capacitor registers its plugins before it loads the page, so the page can ask from its first line. */
    @Override
    public void load() {
        try { getBridge().getWebView().addJavascriptInterface(new Phone(getContext().getApplicationContext()), "IEPhone"); } catch (Exception ignored) {}
    }

    /** The page's ground colour for this start: what is behind the page, so the first frame already matches it. */
    static int ground(Context c) { return isDark(c) ? DARK_GROUND[darkTheme(c)] : LIGHT_GROUND[lightTheme(c)]; }

    /**
     * 13 Dec 2026 (owner: "at the opening the status bar shows Sandstone Teal for a second or two, then the theme's
     * colour"). Capacitor's SystemBars paints the window behind the status bar with the activity theme's
     * android:windowBackground (the default ground) when it starts, and again whenever the page sets the bar style; until
     * the page reaches under the status bar, that is the colour seen there. A small style per theme
     * (res/values/ground_themes.xml, tools/launch-themes.mjs) applied over the activity theme makes that colour the chosen
     * theme's ground, so every repaint by SystemBars uses the right one.
     */
    static final int[] LIGHT_STYLE = { R.style.Ground_Sandstone, R.style.Ground_Sage, R.style.Ground_Sky },
        DARK_STYLE = { R.style.Ground_Jade, R.style.Ground_Indigo, R.style.Ground_Teal };
    static int groundStyle(Context c) { return isDark(c) ? DARK_STYLE[darkTheme(c)] : LIGHT_STYLE[lightTheme(c)]; }

    /** The window, the view behind the status bar and the WebView in the theme's ground, now and for later repaints. */
    static void paint(Activity a, com.getcapacitor.Bridge b) {
        if (a == null) return;
        try {
            int g = ground(a);
            a.getTheme().applyStyle(groundStyle(a), true);
            a.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(g));
            a.getWindow().getDecorView().setBackgroundColor(g);
            if (b != null && b.getWebView() != null) b.getWebView().setBackgroundColor(g);
        } catch (Exception ignored) {}
    }

    /** The launch theme of the chosen light/dark pair (res/values-v31/launch_themes.xml). */
    // Named directly (not looked up by name), so the build keeps all 9. Rows: light theme; columns: dark theme.
    static final int[][] LAUNCH = {
        { R.style.Launch_Sandstone_Jade, R.style.Launch_Sandstone_Indigo, R.style.Launch_Sandstone_Teal },
        { R.style.Launch_Sage_Jade, R.style.Launch_Sage_Indigo, R.style.Launch_Sage_Teal },
        { R.style.Launch_Sky_Jade, R.style.Launch_Sky_Indigo, R.style.Launch_Sky_Teal } };
    static int splashTheme(Context c) { return LAUNCH[lightTheme(c)][darkTheme(c)]; }

    /** Android 13+: the next start's launch screen uses the chosen themes' colours. Kept by Android between starts. */
    static void applySplash(Activity a) {
        if (a == null || Build.VERSION.SDK_INT < 33) return;
        try { int id = splashTheme(a); if (id != 0) a.getSplashScreen().setSplashScreenTheme(id); } catch (Exception ignored) {}
    }

    /**
     * The phone's status and navigation bars (19 Nov 2026, Notion: "at the opening the phone's notification bar does not
     * match the app's theme"): see-through, so the theme's ground behind them shows, with dark icons on light themes
     * and light icons on dark ones. Set before the first frame (MainActivity) and again when the appearance changes.
     */
    @SuppressWarnings("deprecation")
    static void bars(Activity a) {
        if (a == null) return;
        try {
            android.view.Window w = a.getWindow();
            boolean dark = isDark(a);
            w.setStatusBarColor(android.graphics.Color.TRANSPARENT);
            w.setNavigationBarColor(android.graphics.Color.TRANSPARENT);
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            c.setAppearanceLightStatusBars(!dark);
            c.setAppearanceLightNavigationBars(!dark);
        } catch (Exception ignored) {}
    }

    /** Applies the mode to this run and, on Android 12 and later, to the launch screen of the next start. */
    static void apply(Context c, String mode) {
        boolean light = "light".equals(mode), dark = "dark".equals(mode);
        int want = light ? AppCompatDelegate.MODE_NIGHT_NO : dark ? AppCompatDelegate.MODE_NIGHT_YES : AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
        // Only when it changes: setting it again can make Android redraw the screen (a blink when coming back).
        try { if (AppCompatDelegate.getDefaultNightMode() != want) AppCompatDelegate.setDefaultNightMode(want); } catch (Exception ignored) {}
        if (Build.VERSION.SDK_INT >= 31) {
            try {
                UiModeManager ui = (UiModeManager) c.getSystemService(Context.UI_MODE_SERVICE);
                int m = light ? UiModeManager.MODE_NIGHT_NO : dark ? UiModeManager.MODE_NIGHT_YES : UiModeManager.MODE_NIGHT_AUTO;
                // Android keeps this between starts; it is set again only when the choice changes ("nm" remembers it).
                SharedPreferences p = prefs(c);
                if (ui != null && p.getInt("nm", -1) != m) { if (m == UiModeManager.MODE_NIGHT_AUTO) lifted = SystemClock.elapsedRealtime(); ui.setApplicationNightMode(m); p.edit().putInt("nm", m).apply(); }
            } catch (Exception ignored) {}
        }
    }

    @PluginMethod
    public void set(PluginCall call) {
        String m = call.getString("mode", "system");
        final String mode = "light".equals(m) || "dark".equals(m) ? m : "system";
        final String lt = call.getString("light", null), dt = call.getString("dark", null);
        try {
            SharedPreferences.Editor e = prefs(getContext()).edit().putString(KEY, mode);
            if (lt != null && idx(LIGHT, lt, -1) >= 0) e.putString(LT, lt);
            if (dt != null && idx(DARK, dt, -1) >= 0) e.putString(DT, dt);
            e.apply();
        } catch (Exception ignored) {}
        getActivity().runOnUiThread(() -> {
            apply(getContext(), mode);
            applySplash(getActivity());
            // The window, the view behind the status bar and the WebView take the new ground at once (13 Dec 2026: and the
            // activity theme too, so the status bar keeps it when SystemBars repaints).
            paint(getActivity(), getBridge());
            bars(getActivity());
        });
        call.resolve();
    }
}
