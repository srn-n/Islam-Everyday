package com.simplymadestudio.islameveryday;

import android.content.Context;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.SystemClock;
import android.view.Surface;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The Qibla compass's heading (29 Nov 2026, Notion "Optimize the compass"). The WebView's own compass event gave a
 * heading from MAGNETIC north, with no tilt handling and no way to tell a compass that needs calibrating, so the Qibla
 * could be off by the place's magnetic declination (about 13° in Sydney). This reads Android's rotation-vector sensor
 * (the phone's fused gyroscope, accelerometer and magnetometer), turns it into a heading from TRUE north using the
 * declination at the chosen place (Android's GeomagneticField, worked out on the phone), and reports the magnetometer's
 * accuracy so the page can ask for a figure-8 calibration. Held upright, the heading is the way the back of the phone
 * points. The sensors run only while the Qibla page is open and the app is in front; nothing is stored or sent.
 */
@CapacitorPlugin(name = "Compass")
public class CompassPlugin extends Plugin implements SensorEventListener {
    private SensorManager sm;
    private Sensor rot, mag;
    private boolean on;
    private float decl;
    private int acc = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM;
    private long last;
    private final float[] r = new float[9], rr = new float[9], o = new float[3];

    @PluginMethod
    public void start(PluginCall call) {
        double lat = call.getDouble("lat", 0.0), lng = call.getDouble("lng", 0.0);
        try {
            decl = new GeomagneticField((float) lat, (float) lng, 0f, System.currentTimeMillis()).getDeclination();
        } catch (Exception e) { decl = 0f; }
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        rot = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        if (rot == null && sm != null) rot = sm.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
        mag = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        JSObject res = new JSObject();
        if (rot == null) { res.put("ok", false); call.resolve(res); return; }
        on = true; listen();
        res.put("ok", true); res.put("decl", decl);
        call.resolve(res);
    }

    @PluginMethod
    public void stop(PluginCall call) { on = false; quiet(); call.resolve(); }

    private void listen() {
        if (sm == null || rot == null) return;
        sm.registerListener(this, rot, SensorManager.SENSOR_DELAY_GAME);
        if (mag != null) sm.registerListener(this, mag, SensorManager.SENSOR_DELAY_UI);
    }

    private void quiet() { try { if (sm != null) sm.unregisterListener(this); } catch (Exception ignored) {} }

    @Override protected void handleOnPause() { quiet(); }
    @Override protected void handleOnResume() { if (on) listen(); }
    @Override protected void handleOnDestroy() { on = false; quiet(); }

    @Override
    public void onSensorChanged(SensorEvent e) {
        if (!on) return;
        if (e.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) { acc = e.accuracy; return; }
        long now = SystemClock.uptimeMillis();
        if (now - last < 40) return; // about 25 readings a second is plenty for a dial
        last = now;
        SensorManager.getRotationMatrixFromVector(r, e.values);
        // Screen turned sideways: measure from the top of the screen as the person sees it.
        int ax = SensorManager.AXIS_X, ay = SensorManager.AXIS_Y;
        int rotn = Surface.ROTATION_0;
        try { rotn = getActivity().getWindowManager().getDefaultDisplay().getRotation(); } catch (Exception ignored) {}
        if (rotn == Surface.ROTATION_90) { ax = SensorManager.AXIS_Y; ay = SensorManager.AXIS_MINUS_X; }
        else if (rotn == Surface.ROTATION_180) { ax = SensorManager.AXIS_MINUS_X; ay = SensorManager.AXIS_MINUS_Y; }
        else if (rotn == Surface.ROTATION_270) { ax = SensorManager.AXIS_MINUS_Y; ay = SensorManager.AXIS_X; }
        SensorManager.remapCoordinateSystem(r, ax, ay, rr);
        SensorManager.getOrientation(rr, o);
        double pitch = Math.toDegrees(o[1]), roll = Math.toDegrees(o[2]);
        // Held upright (like taking a photo): use the way the back of the phone faces instead of the top edge.
        boolean upright = Math.abs(pitch) > 55;
        if (upright) {
            float[] up = new float[9];
            SensorManager.remapCoordinateSystem(rr, SensorManager.AXIS_X, SensorManager.AXIS_Z, up);
            SensorManager.getOrientation(up, o);
        }
        double h = (Math.toDegrees(o[0]) + decl + 720) % 360;
        double tilt = upright ? 0 : Math.max(Math.abs(pitch), Math.abs(roll));
        JSObject d = new JSObject();
        d.put("h", h);
        d.put("acc", acc); // 0 unreliable, 1 low, 2 medium, 3 high
        d.put("tilt", Math.round(tilt));
        d.put("upright", upright);
        notifyListeners("heading", d);
    }

    @Override public void onAccuracyChanged(Sensor s, int a) { if (s.getType() == Sensor.TYPE_MAGNETIC_FIELD) acc = a; }
}
