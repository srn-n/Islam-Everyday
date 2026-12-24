package com.simplymadestudio.islameveryday;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Only wakes the phone for a moment. Android hands out every alarm that is already due whenever anything wakes it, so a
 * reminder it was holding back is delivered then (see RemindersPlugin.nudge).
 */
public class ReminderNudge extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {}
}
