# GYM-398 (#1133) Tilt the 3D model up and down

Ryan, 2026-12-27, trying Pixel build 1.4: "On the 3D model I can't pitch up and down".

**What changed:** dragging down on the 3D model looks at it from above, dragging up looks from below, and one drag can turn and tilt together. It stops at 20 degrees below and 85 degrees above. Front, Side and Back put it straight again. The line under the model says the angle, for example "seen 58° from above".

**Before:** an up or down drag on the model scrolled the page. Now the page scrolls from anywhere beside the model. That is Claude's call, not Ryan's words.

![Straight on, from above, from below, and turned](tilt-phone.jpg)

[Recording](tilt-phone.mp4)

**Checked, phone size, one run each, in a browser:** the angle maths (21 unit tests), and with a finger: tilt down, tilt up, both in one drag, the top limit, tilting while it plays, tap to play, and the page scrolling from beside the model. `check-top50.py` passes for bench press, push-up and deadlift. Its nine Home tile picture checks fail; this change does not touch Home, and they were not run without it.

**Not checked:** tablet, desktop, the 10 runs, independent validation, a real phone, the new red-muscle models. Mockups not updated yet.
