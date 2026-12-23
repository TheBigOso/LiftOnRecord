#!/usr/bin/env bash
# Install the app with the network off, open it, and fail if it is not still running 25 seconds later.
set -eu
mkdir -p proof
adb install LiftOnRecord-x86_64.apk
adb shell svc wifi disable; adb shell svc data disable
adb logcat -c
adb shell monkey -p com.liftonrecord.trial -c android.intent.category.LAUNCHER 1
sleep 25
adb exec-out screencap -p > proof/start.png
adb shell uiautomator dump /sdcard/ui.xml && adb pull /sdcard/ui.xml proof/ui.xml || true
adb logcat -d > proof/logcat.txt
grep -E "FATAL EXCEPTION|ReactNativeJS.*(Error|error)" proof/logcat.txt || true
adb shell pidof com.liftonrecord.trial
