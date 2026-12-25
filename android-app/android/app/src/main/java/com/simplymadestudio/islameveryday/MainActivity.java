package com.simplymadestudio.islameveryday;

import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.content.res.Resources;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void attachBaseContext(Context base) {
        // Before anything is drawn: light or dark as chosen in the app, so every colour the activity reads is the right one.
        AppearancePlugin.apply(base, AppearancePlugin.saved(base));
        super.attachBaseContext(base);
    }

    @Override
    protected void onApplyThemeResource(Resources.Theme theme, int resid, boolean first) {
        super.onApplyThemeResource(theme, resid, first);
        // 13 Dec 2026: every time a theme is set on this activity (Capacitor sets its own during start-up, before the
        // status bar is first painted), the chosen theme's ground goes over it (AppearancePlugin.groundStyle), so the
        // status bar never shows the default Sandstone ground while the app opens.
        try { theme.applyStyle(AppearancePlugin.groundStyle(this), true); } catch (Exception ignored) {}
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // The window behind everything: the ground colour of the theme chosen in the app (14 Nov 2026), set before the
        // first frame. On Android 11 and older that IS the first thing on screen (no system launch picture).
        getWindow().setBackgroundDrawable(new ColorDrawable(AppearancePlugin.ground(this)));
        // 24 Dec 2026 (owner: "opened from the icon, it still jumps to the verse"). When Android has closed the app in the
        // background and it is opened again, from the icon or the recent apps, it hands over the intent the app was first
        // started with: an old widget or notification tap, which was then carried out again each time. A tap counts once:
        // on such a start the old intent is replaced with a plain one, before Capacitor passes it to the plugins. A new
        // tap still arrives, through onNewIntent.
        if (replayed(savedInstanceState, getIntent()))
            setIntent(new Intent(this, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER));
        registerPlugin(AppearancePlugin.class);
        registerPlugin(WidgetsPlugin.class); // what the home-screen widgets show
        registerPlugin(RingerPlugin.class); // the phone's sound profile, for the app's own sounds
        registerPlugin(RemindersPlugin.class); // helps the reminders arrive on time (24 Dec 2026)
        registerPlugin(CompassPlugin.class); // the Qibla compass: heading from true north (29 Nov 2026)
        super.onCreate(savedInstanceState);
        // Behind the page, the same colour, never the WebView's default white: launch screen, window, status bar area,
        // WebView and page are one colour from the first frame to the opening (13 Dec 2026: the status bar area too).
        AppearancePlugin.paint(this, getBridge());
        // Status and navigation bars in the theme's light or dark (19 Nov 2026). Only here, after super.onCreate: reaching
        // the window's decor view any earlier builds it with the launch theme, which has an action bar, and the app then
        // opened under a black "Islam Everyday" title bar (build #23). This still runs before the first frame is drawn.
        AppearancePlugin.bars(this);
        // Android 13+: the next start's launch screen in the chosen themes' colours (kept by Android between starts).
        AppearancePlugin.applySplash(this);
        // Opened by tapping a widget: which card to show (17 Dec 2026)
        WidgetsPlugin.fromIntent(getIntent());
    }

    /** Whether this start is Android bringing the app back, not a new tap: it has saved state, or comes from recent apps. */
    static boolean replayed(Bundle saved, Intent i) {
        return saved != null || (i != null && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        // Already running (single task): a widget tap brings the app forward with the card to open
        WidgetsPlugin.fromIntent(intent);
        super.onNewIntent(intent);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        // The phone switching light/dark (with System chosen) or turning: SystemBars repaints behind the status bar from
        // the activity theme, so the theme and window take this appearance's ground again (13 Dec 2026).
        AppearancePlugin.paint(this, getBridge());
        // The page follows at once when it is matching the phone (26 Dec 2026; app.js, phoneLook)
        if (getBridge() != null) getBridge().triggerWindowJSEvent("iephone");
    }
}
