package com.simplymadestudio.islameveryday;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** The app hands the home-screen widgets what they show (see WidgetData). Kept on the phone only. */
@CapacitorPlugin(name = "Widgets")
public class WidgetsPlugin extends Plugin {
    /** Intent extra: the card a widget tap should open (17 Dec 2026). Kept until the page asks for it once. */
    static final String GO = "ie_go";
    private static volatile String pendingGo = null;

    /** The running page's plugin, told at once of a tap so the card is in place before the app is on screen (24 Dec 2026). */
    private static volatile WidgetsPlugin live = null;

    @Override
    public void load() { live = this; }

    @Override
    protected void handleOnDestroy() { if (live == this) live = null; }

    static void fromIntent(Intent i) {
        if (i == null) return;
        String g = i.getStringExtra(GO);
        i.removeExtra(GO);
        if (g == null || !g.matches("[a-z]{1,12}")) return;
        pendingGo = g;
        WidgetsPlugin p = live;
        if (p != null) p.notifyListeners("go", new JSObject()); // the page answers by asking takeGo
    }

    @PluginMethod
    public void takeGo(PluginCall call) {
        JSObject r = new JSObject();
        String g = pendingGo;
        pendingGo = null;
        if (g != null) r.put("go", g);
        r.put("sdk", android.os.Build.VERSION.SDK_INT); // from Android 13 the phone shows its own pop-up for a copy
        call.resolve(r);
    }

    @PluginMethod
    public void update(PluginCall call) {
        String data = call.getString("data");
        if (data == null || data.length() > 200000) { call.reject("bad data"); return; }
        WidgetData.save(getContext(), data);
        WidgetData.refreshAll(getContext());
        call.resolve();
    }
}
