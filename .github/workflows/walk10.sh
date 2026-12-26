#!/bin/bash
adb shell settings put global hide_error_dialogs 1
adb shell settings put secure show_ime_with_hard_keyboard 1   # the emulator has a hardware keyboard: show the real one too
adb shell pm disable-user --user 0 com.google.android.googlequicksearchbox >/dev/null 2>&1
sleep 45; adb shell pm clear com.liftonrecord.test >/dev/null; sleep 5
timeout 900 python3 -u .github/workflows/keyboard.py
