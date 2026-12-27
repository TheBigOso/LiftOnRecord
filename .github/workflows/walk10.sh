#!/bin/bash
# GYM-360: the keyboard walk twice on this emulator, then the GYM-370 walk once. Five emulators make 10 and 5.
adb shell settings put global hide_error_dialogs 1
adb shell settings put secure show_ime_with_hard_keyboard 1
adb shell pm disable-user --user 0 com.google.android.googlequicksearchbox >/dev/null 2>&1
sleep 45; bad=0
run() { adb shell pm clear com.liftonrecord.test >/dev/null; sleep 5; timeout 900 python3 -u .github/workflows/$1.py $3; c=$?; case $c in 0) echo "RUN $1 $2 PASS";; 3) echo "RUN $1 $2 NO RESULT (emulator lost)"; bad=1;; *) echo "RUN $1 $2 FAIL"; bad=1;; esac; }
run keyboard $1-1; [ $1 = 2 ] && run keyboard $1-2 film || run keyboard $1-2; run walk $1-1
exit $bad
