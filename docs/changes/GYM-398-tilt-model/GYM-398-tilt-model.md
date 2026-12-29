# GYM-398 (#1133) Tilt the 3D model up and down

Ryan, 2026-12-27, trying Pixel build 1.4: "On the 3D model I can't pitch up and down".

**What changed:** dragging down on the 3D model looks at it from above, dragging up looks from below, and one drag can turn and tilt together. It stops at 20 degrees below and 85 degrees above. Front, Side and Back put it straight again. The line under the model says the angle, for example "seen 58° from above".

**Before:** an up or down drag on the model scrolled the page. Now the page scrolls from anywhere beside the model. That is Claude's call, not Ryan's words.

![Straight on, from above, from below, and turned](tilt-phone.jpg)

[Recording](tilt-phone.mp4)

**Checked, phone size, one run each, in a browser:** the angle maths (21 unit tests), and with a finger: tilt down, tilt up, both in one drag, the top limit, tilting while it plays, tap to play, and the page scrolling from beside the model. `check-top50.py` passes for bench press, push-up and deadlift. Its nine Home tile picture checks fail; this change does not touch Home, and they were not run without it.

**On a simulated Android phone:** the first version let a quick flick scroll the page, so phones now use a native gesture (react-native-gesture-handler, already in the app; its root view is in `app/_layout.tsx`). After that, 36 of 36 up and down drags tilted the model with the page still, from quick flicks to slow drags. Turning and tilting in one drag, Front, and scrolling from under the model worked in both walks. Tap to play passed in one walk. In the other, and in the December 26 walk, the script could not read the result, most likely because it can't read the screen while the model plays. The rest of the December 26 walk passes (22 of 23), swiping between exercises included.

**For whoever merges:** a player inside a `Modal` (the Details sheet of PR 1091) needs its own `GestureHandlerRootView` there, or it can't be dragged on Android.

**Not checked:** tablet, desktop, the 10 runs, independent validation, a real phone, iPhone, the new red-muscle models (their camera distance ignores the tilt, so look for cropping from above). Mockups not updated yet.
