#!/bin/bash
# GYM-370: the same walk twice on this emulator, each from a freshly cleared app. Five emulators make 10.
adb shell settings put global hide_error_dialogs 1   # the emulator's own home screen freezes; walk.py watches our app itself
adb shell pm disable-user --user 0 com.google.android.googlequicksearchbox >/dev/null 2>&1
sleep 45; bad=0
for i in 1 2; do
  adb shell pm clear com.liftonrecord.test >/dev/null; sleep 5   # Android stops the app late when it wipes it
  if timeout 900 python3 -u .github/workflows/walk.py; then echo "RUN $1-$i PASS"; else c=$?; [ $c = 3 ] && echo "RUN $1-$i NO RESULT (emulator lost)" || echo "RUN $1-$i FAIL"; bad=1; fi
done
exit $bad
