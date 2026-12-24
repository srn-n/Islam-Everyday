package com.simplymadestudio.islameveryday;

import android.app.ActivityManager;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Helps the prayer reminders arrive on time (24 Dec 2026). The reminders themselves are set by the notifications plugin.
 * No permission is needed for anything here.
 */
@CapacitorPlugin(name = "Reminders")
public class RemindersPlugin extends Plugin {
    private static final int BASE = 91000, MAX = 200;
    private static final long WINDOW = 10 * 60 * 1000L; // the shortest window Android gives an app without exact alarms

    /** held: the phone does not let the app work in the background, so reminders come late or not at all. */
    @PluginMethod
    public void state(PluginCall call) {
        boolean held = false;
        try {
            ActivityManager am = (ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
            held = Build.VERSION.SDK_INT >= 28 && am != null && am.isBackgroundRestricted();
        } catch (Exception ignored) {}
        JSObject o = new JSObject();
        o.put("held", held);
        call.resolve(o);
    }

    /** The phone's own settings page for this app (battery, autostart, notifications). */
    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())));
            call.resolve();
        } catch (Exception e) {
            call.reject("unavailable");
        }
    }

    /**
     * at: the reminder times, when the app may not set exact alarms (an empty list clears them). Android may then keep an
     * ordinary alarm back for up to an hour. One with a window has to come within it, and brings the due reminder along.
     */
    @PluginMethod
    public void nudge(PluginCall call) {
        try {
            Context c = getContext();
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSArray at = call.getArray("at", new JSArray());
            int n = at == null ? 0 : Math.min(at.length(), MAX);
            for (int i = 0; am != null && i < MAX; i++) {
                Intent in = new Intent(c, ReminderNudge.class);
                if (i < n) {
                    PendingIntent pi = PendingIntent.getBroadcast(c, BASE + i, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                    am.setWindow(AlarmManager.RTC_WAKEUP, at.getLong(i) + 1000, WINDOW, pi);
                } else {
                    PendingIntent pi = PendingIntent.getBroadcast(c, BASE + i, in, PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
                    if (pi == null) break;
                    am.cancel(pi);
                    pi.cancel();
                }
            }
        } catch (Exception ignored) {}
        call.resolve();
    }
}
