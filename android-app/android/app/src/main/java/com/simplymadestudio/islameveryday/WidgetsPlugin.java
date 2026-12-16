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

    static void fromIntent(Intent i) {
        if (i == null) return;
        String g = i.getStringExtra(GO);
        if (g != null && g.matches("[a-z]{1,12}")) pendingGo = g;
        i.removeExtra(GO);
    }

    @PluginMethod
    public void takeGo(PluginCall call) {
        JSObject r = new JSObject();
        String g = pendingGo;
        pendingGo = null;
        if (g != null) r.put("go", g);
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
