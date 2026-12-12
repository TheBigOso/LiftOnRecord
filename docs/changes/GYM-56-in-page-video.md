# GYM-56.6: videos play inside the Exercise page on phones

**Ticket:** GYM-56 (YouTube built into the Exercise page, with thumbnails and two creators per exercise), sub-task GYM-56.6 · **Skill lane:** `skill:expo-app` · **Branch / PR:** `gym-56-in-page-video` (not pushed, no pull request yet)
**Date:** 2026-12-12

## What changed
On iPhone and Android a tap on a video card in "Watch it done" now puts YouTube's player in the card's place, inside the Exercise page. Before, phones opened the player in the in-app browser sheet over the page. The web already played in the page and still does; it now says "Loading the video..." until the player has loaded.

The phone player is a web view (the new package `react-native-webview`) that is allowed to load YouTube's player and nothing else:
- It shows one small page the app makes itself, with a single frame: YouTube's player from the privacy-enhanced address (`www.youtube-nocookie.com`).
- The video does not start by itself. The user taps play in the player, and it plays in the box (full screen only from the player's own button).
- A tap on a YouTube link inside the player (the logo, the title) opens YouTube outside the app. Every other address, pop-up or scheme (`intent:`, `tel:`, `file:`, `javascript:` and so on) is stopped.
- The page cannot talk to the app: no message channel, no injected script, no access to files or location.
- "Loading the video..." while it loads. "The video could not load. Try again, or open it in YouTube." with a Try again button if the web view reports an error or is still loading after 20 seconds. With no signal: "No connection. The video will play when you are back online." and nothing plays (unchanged).
- "Open in YouTube" under the player opens the video's YouTube page in the in-app browser sheet, the way phones opened videos before. This is the way out when YouTube's own player refuses to play.

## Why
- Ryan, 2026-12-12 (chat, question 9 of `docs/reviews/wire-diagram-update-2026-12-12.md`): "yes its ok to add playing videos inside the page needs one new package (react-native-webview)".
- GYM-56 acceptance: "Tapping a video plays it inside the Exercise page on iPhone, Android and the web, without leaving the app." GYM-56.1 (pull request 957) left this open for phones because the package was not approved.

## The package
- `react-native-webview` **14.0.1**, added with `npx expo install react-native-webview`. That is the version Expo SDK 58 lists for this package (`node_modules/expo/bundledNativeModules.json`), and the SDK 58 Expo page for it says "Included in Expo Go" with "Recommended version: 14.0.1". So it can be tried in Expo Go on a phone with no new app build.
- The build computer may not reach Expo's version service, so the install ran with `EXPO_OFFLINE=1`, which makes `expo install` use the SDK's own version list. The result is the same version.
- Docs read before writing code: the package's reference for 14.0.1 (through Context7), the Expo SDK 58 page, and YouTube's "Required Minimum Functionality" page. Two things from them shaped the code:
  - YouTube's player shows "error 153" unless it is told which app is showing it. YouTube asks for `https://` plus the app id; setting the page's base address does that. The app has no store ids yet, so Expo Go's own id is used until it has (it then switches by itself).
  - The package hands any address that is not on its allow list to the phone to open. So the list is left open and every address goes through the app's own rule, which blocks instead.

## Screenshots
Web build (the iframe player), taken on the build computer at phone (390 px), tablet (1024 px) and desktop (1440 px). **This computer may not reach YouTube**, so the thumbnails are grey stand-in pictures and the player box shows a stand-in page. The pictures prove the layout and the states, not YouTube. Pictures of the same screen with real YouTube thumbnails, from GitHub, are in [GYM-56.1.md](GYM-56.1.md); the layout is the same.

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Watch it done | ![](media/GYM-56-in-page-video/after-videos-phone.png) | ![](media/GYM-56-in-page-video/after-videos-tablet.png) | ![](media/GYM-56-in-page-video/after-videos-desktop.png) |
| Loading, just after the tap (new) | ![](media/GYM-56-in-page-video/after-videos-loading-phone.png) | ![](media/GYM-56-in-page-video/after-videos-loading-tablet.png) | ![](media/GYM-56-in-page-video/after-videos-loading-desktop.png) |
| Player in the page | ![](media/GYM-56-in-page-video/after-videos-playing-phone.png) | ![](media/GYM-56-in-page-video/after-videos-playing-tablet.png) | ![](media/GYM-56-in-page-video/after-videos-playing-desktop.png) |
| No connection | ![](media/GYM-56-in-page-video/after-videos-offline-phone.png) | ![](media/GYM-56-in-page-video/after-videos-offline-tablet.png) | ![](media/GYM-56-in-page-video/after-videos-offline-desktop.png) |

Before: the web looked the same without the Loading words (GYM-56.1's "after" pictures). There is no picture of the phone web view: it only exists on a phone. `media/GYM-56-in-page-video/shots.json` lets the App proof check on GitHub retake these with real YouTube once there is a pull request.

## Recording
None. The part that moves is the phone player, and it cannot run here. Ryan's try on his Pixel (below) is the first real look.

## How it was tested
- [x] `python3 scripts/check-youtube.py 10`: `{"checks": 11, "runs": 10, "unit_tests_passed": 160, "failed": 0}` (16 unit tests, 10 runs each: the 7 from GYM-56.1 and 9 new ones for the player rules).
- [x] `python3 scripts/check-video-page.py 10` (Chrome, the web view's page at phone, tablet and desktop box sizes, 10 runs each): `{"checks": 330, "failed": 0}`. One player frame for the right video, YouTube is told `https://host.exp.exponent/`, no autoplay in the address, the player fills the box, and a picture, script, frame and request to another site are all stopped by the page's rules.
- [x] `GYM_YT_STANDIN=1 python3 scripts/check-watch-it-done.py <size> 10` on the test web build, 10 runs each at phone, tablet and desktop: 320 checks each, 0 failed (the Loading words show and go, the player is in the page, Stop video, Next, Previous, a tile, No connection, the plain card).
  - Without the stand-in the same check fails only its four "thumbnail loaded" lines, because this computer may not reach `i.ytimg.com`. On GitHub (GYM-56.1) all 8 thumbnails loaded.
- [x] `npx tsc --noEmit`: no errors. `npx expo lint`: no errors (whole app before the test file was added; the five touched source files again at the end with `npx eslint`).
- [x] Release check (`scripts/release/release-check.sh`, release exports with no test flag): web 64 files, iPhone 358 files, Android 362 files, each scanned, 0 hits. The iPhone and Android bundles hold the web view player; the web bundle does not hold the package.
  - The three exports were run one at a time with the script's own export command and then `release-check.sh --scan` on each folder, because the shared build lock was busy and the script's single run was stopped at its time limit after the web export.
- [ ] `scripts/check-workout.py phone|tablet|desktop 1`: 220, 214 and 214 checks, **1 failure each, not from this change** ("empty suggestion sent", see Not done). Its video step passes.
- [ ] Checked on: iPhone · Android. Not possible here. See the next two parts.

## What was proven and what was not
Proven here:
- The rules of the player (what loads, what opens outside, what is blocked, the page, the addresses, the words) by unit tests.
- In Chrome, the page the web view shows loads exactly one YouTube player frame, tells YouTube the app address, fills its box and stops everything else.
- The phone code compiles and is in the iPhone and Android bundles; the web bundle does not carry the package.
- The web player and the rest of "Watch it done" still work at the three sizes.

Not proven here (needs a real phone):
- That the web view shows YouTube's player and the video plays on Android and iPhone. Nothing here can run a phone web view.
- That YouTube accepts the app address and does not show "error 153".
- That a tap on the YouTube logo opens YouTube outside the app, and that full screen and Stop video behave.
- That real YouTube plays at all: this computer is not allowed to reach YouTube, so even the web player was checked against a stand-in.

## Steps for Ryan: try it on the Pixel in Expo Go
1. On the computer, get the branch: `git fetch` then `git checkout gym-56-in-page-video` (once it is pushed), and in `gymbro/` run `npm ci`.
2. Still in `gymbro/`, run `npx expo start`. A QR code shows in the terminal. Phone and computer must be on the same Wi-Fi (if they cannot see each other, run `npx expo start --tunnel`).
3. On the Pixel, open **Expo Go** (it must be the version for SDK 58; update it from the Play Store if it says the project is not compatible) and scan the QR code.
4. In the app, pick one of the four test exercises: Close-Grip Dumbbell Press, Dumbbell Floor Fly, Dumbbell Gorilla Row or Dumbbell Pendlay Row, and open it on the Exercise page.
5. Scroll to **Watch it done** and tap the large video card. Expect: "Loading the video..." for a moment, then YouTube's player in the same box, not playing yet.
6. Tap play in the player. Expect: the video plays in the box, the page behind stays put, and the app is not left.
7. Tap the YouTube logo in the player. Expect: YouTube (the app or the browser) opens outside gymbro; coming back, the Exercise page is as it was.
8. Tap **Open in YouTube** under the player. Expect: the video's YouTube page in a sheet over the app; closing it comes back to the exercise.
9. Tap **Stop video**, then a card under "More videos". Expect: that video loads in the large place.
10. Tap **Next**. Expect: the video stops and the next exercise's videos show.
11. Turn on airplane mode and tap a video card. Expect: "No connection. The video will play when you are back online." and no player. Turn it off and tap again: the player loads.

If the box shows a YouTube message instead of the video (for example "error 153" or "Video unavailable"), or stays grey, or the app closes, note which step and which video and send a screenshot. Those are the things this change could not prove.

## Validation
Waiting for a separate validation run (GYM-56.5): `docs/validation/GYM-56.6.md`.

## Code diff in plain words
A new file of plain rules (`youtube-embed.ts`): the page the web view shows, the address the app gives YouTube, and what to do with each address the page tries to open. The phone player (`youtube-player.tsx`) now draws a web view that follows those rules, with loading and error covers and an Open in YouTube button, instead of opening the browser sheet at once. The web player shows the Loading words until its iframe has loaded.

## Files touched
- `gymbro/package.json`, `gymbro/package-lock.json`: `react-native-webview` 14.0.1 (and one small helper package it needs).
- `gymbro/src/workout/youtube-embed.ts` (new): the page, the app address, the address rules, the loading and error words.
- `gymbro/src/workout/youtube-player.tsx`: the phone player is now the in-page web view.
- `gymbro/src/workout/youtube-player.web.tsx`: "Loading the video..." until the iframe has loaded.
- `gymbro/src/workout/watch-it-done.tsx`: comment only.
- `gymbro/src/workout/youtube-embed.test.ts` (new), `gymbro/scripts/check-youtube.py`: the unit tests and their runner (now runs both YouTube test files).
- `gymbro/scripts/check-video-page.py` (new): the Chrome check of the web view page.
- `gymbro/scripts/check-watch-it-done.py`: checks the Loading words; a `GYM_YT_STANDIN=1` switch for computers that may not reach YouTube.
- `frontend-tickets.md`: sub-task GYM-56.6 under GYM-56, in the three parts.
- `docs/decisions.md`: Ryan's approval of the package, 2026-12-12.
- `design-source/wire-diagram/build/ticket-status-2026-12-12.json`, `design-source/wire-diagram/data.json`: GYM-56 and GYM-40 say what is now built on the branch (rebuilt, `verify.py` passes).
- `docs/changes/media/GYM-56-in-page-video/`: the pictures and `shots.json`.

## Not done / follow-ups
- Not tried on a real phone (see the steps above). GYM-56.5 validates on iPhone, Android and web.
- The app cannot see an error YouTube shows inside its own player (removed video, "error 153", a bot check), because the page has no channel to the app by design. "Open in YouTube" is always there for that.
- On phones the user taps twice: the card, then play in the player (no autoplay, as asked). On the web the video still starts on the first tap, as before. Ryan can say after trying it whether phones should start on the first tap too.
- "Open in YouTube" opens the video's YouTube page; before this change the sheet opened the bare player address, which is the address that can show "error 153" when nothing says which app is asking.
- `scripts/check-workout.py` has one failing check at every size that this change did not cause: it expects "Say what should change first." after an empty suggestion, and the app on main now says "Pick what's wrong first." (the same with and without a video playing). The check needs updating in its own ticket.
- The videos still live in the app (`youtube.ts`) until the server table is read (GYM-40.1, GYM-56.3). A person still has to watch them (GYM-56.4).
- GitHub issue for GYM-56.6 is not created (nothing was pushed).

## How to undo
Revert the branch's commits. `npm ci` then removes the package. No data or migration is involved.
