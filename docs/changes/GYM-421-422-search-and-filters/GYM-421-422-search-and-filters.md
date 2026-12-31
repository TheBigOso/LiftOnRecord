# GYM-421 and GYM-422: search and filters are separate (2026-12-30)

- Tapping the search bar on Pick exercises only searches (issue #1171). It no longer opens the filters.
- The filters are one slim line under it, minimized until tapped (issue #1174). Closing keeps what is set, and the line says how many are on.
- `after-phone.jpg`: left, search tapped; right, Filters tapped.

Checked once each at phone size: check-find-box (also at 320 wide), check-pick, check-pick-muscles, check-straight-to-workout, check-exercise-details: no failures. check-pick-top stops at the Finish step and check-saved-search has four coach failures; both do the same on the branch without this change.

Still owed: tablet, desktop, the full 10 runs, separate validation, and a real Android phone with its keyboard.
