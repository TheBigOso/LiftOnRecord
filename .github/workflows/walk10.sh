#!/bin/bash
# GYM-360: the keyboard walk twice on this emulator, then the GYM-370 walk once. Five emulators make 10 and 5.
adb shell settings put global hide_error_dialogs 1
adb shell settings put secure show_ime_with_hard_keyboard 1
adb shell pm disable-user --user 0 com.google.android.googlequicksearchbox >/dev/null 2>&1
sleep 45; bad=0
adb shell pm clear com.liftonrecord.test >/dev/null; sleep 5
[ $1 -ge 3 ] && w=OLD || w=NEW
timeout 1500 python3 -u .github/workflows/names.py $w
