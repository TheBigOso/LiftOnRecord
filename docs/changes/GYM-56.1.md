# GYM-56.1: Watch it done shows the real YouTube thumbnails and plays the videos in the page

**Ticket:** GYM-56 (YouTube built into the Exercise page, with thumbnails and two creators per exercise), also builds GYM-56.2 and GYM-40.5 · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-56-1-watch-it-done`, [pull request #957](https://github.com/TheBigOso/gym/pull/957)
**Date:** 2026-12-11

## What changed
The "Watch it done" section on the Exercise page now shows each exercise's real YouTube videos: one large card and a "More videos" list under it. Every card has that video's own YouTube thumbnail, an orange play button, the title and the channel (and a "Variation" tag where the research rated it a variation). Tapping a card plays it with YouTube's embedded player inside the page; "Stop video" stops it. If a thumbnail cannot load, the card shows a plain play-button card instead of an empty box. With no signal, a tap shows "No connection. The video will play when you are back online." and nothing plays. Next, Previous and a tap in Picked for today switch the section to that exercise's videos and stop anything playing; a line under the heading names the exercise ("Close-Grip Dumbbell Press: 2 videos from 2 channels").

## Why
- GYM-56.1 / GYM-56 acceptance: every card shows the correct YouTube thumbnail with title and channel; a tap plays it inside the Exercise page; a thumbnail that fails shows the plain play-button card.
- GYM-56.2: switching exercise changes the videos to that exercise's videos.
- GYM-40.5: one large player and a list of more videos, playing in the app with YouTube's embedded player.
- Ryan, 2026-12-01 (docs/decisions.md): "Have YouTube baked in with their thumbnail photos", "two videos ... from different people".

## Which videos (no made-up ids)
Only ids written in the project's sources are used, and a unit test reads those sources to prove it:
- The eight GYM-56 test videos (issue #446): Close-Grip Dumbbell Press (HybridFitness zZX5AGyg3VQ, Body Factory Bali hUZ85OKtuDQ), Dumbbell Floor Fly (Coach Nick Fitness Z2plyYaToHQ, Total Body Training fUWA_KAXKyQ), Dumbbell Gorilla Row (Syracuse Fitness Center sIfC9QsjHys, The Barbell Physio B1AUuOzWG5U), Dumbbell Pendlay Row (Coach Kayne SePa6ADv1gM, Chris Borel fFdEw3f6WaA).
- The ten Batch 1 exercises researched in `docs/exercises/*/videos.md`: only rows rated a match or a variation; "unsure" rows are left out (GYM-40 rule). 3/4 Sit-up has only one such row, so it shows one video and the line "Only one channel so far" (the "needs a second video" list).
- None of these has been watched by a person yet (GYM-56.4), so the section says "Picked from YouTube by title and description. The app team has not watched these yet."

## Screenshots
Taken by the App proof check on GitHub (test build, `/workout?exercises=close-grip-dumbbell-press,dumbbell-floor-fly,dumbbell-gorilla-row,dumbbell-pendlay-row`).

Watch it done with the thumbnails:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| Before | ![](media/GYM-56.1/before-videos-phone.png) | ![](media/GYM-56.1/before-videos-tablet.png) | ![](media/GYM-56.1/before-videos-desktop.png) |
| After | ![](media/GYM-56.1/after-videos-phone.png) | ![](media/GYM-56.1/after-videos-tablet.png) | ![](media/GYM-56.1/after-videos-desktop.png) |
| Changed | ![](media/GYM-56.1/changed-videos-phone.png) | ![](media/GYM-56.1/changed-videos-tablet.png) | ![](media/GYM-56.1/changed-videos-desktop.png) |

Playing in the page after a tap on the large card:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-56.1/after-videos-playing-phone.png) | ![](media/GYM-56.1/after-videos-playing-tablet.png) | ![](media/GYM-56.1/after-videos-playing-desktop.png) |

After Next, Previous and a tap on Dumbbell Pendlay Row in Picked for today:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-56.1/after-videos-change-exercise-phone.png) | ![](media/GYM-56.1/after-videos-change-exercise-tablet.png) | ![](media/GYM-56.1/after-videos-change-exercise-desktop.png) |

No signal (test build `?offline=1`), after a tap:

| | Phone (390 px) | Tablet (1024 px) | Desktop (1440 px) |
|---|---|---|---|
| After | ![](media/GYM-56.1/after-videos-offline-phone.png) | ![](media/GYM-56.1/after-videos-offline-tablet.png) | ![](media/GYM-56.1/after-videos-offline-desktop.png) |

## Recording
- [media/GYM-56.1/after-videos-playing-phone.mp4](media/GYM-56.1/after-videos-playing-phone.mp4): tap the large card and the video plays in the page.
- [media/GYM-56.1/after-videos-change-exercise-phone.mp4](media/GYM-56.1/after-videos-change-exercise-phone.mp4): Next, Previous and a tile in Picked for today change the videos.
(Tablet and desktop recordings sit next to them with `-tablet` / `-desktop` in the name.)

## How it was tested
- [x] `python3 scripts/check-youtube.py 10`: `{"checks": 11, "runs": 10, "unit_tests_passed": 70, "failed": 0}` (7 unit tests, 10 runs each: the eight GYM-56 ids per exercise, every id found in issue #446's ticket text or that exercise's videos.md, no "unsure" row, ratings match the docs, each exercise's videos are its own, two channels or on the "needs a second video" list, thumbnail and embed addresses, the no-signal wording).
- [x] `npx tsc --noEmit`: no errors. `npx expo lint` on every touched file: no errors.
- [x] `EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web`: builds; the web bundle has the iframe player and the native one has the in-app browser player.
- [x] Browser checks on GitHub (App proof, this computer has no browser), results in [media/GYM-56.1/checks.txt](media/GYM-56.1/checks.txt):
  - `scripts/check-watch-it-done.py` at phone, tablet and desktop: 30 checks each; **all 8 thumbnails loaded from i.ytimg.com on the GitHub runner** ("8 of 8"), the large card and the second card play YouTube's player in the page, Stop video, Next / Previous / a tile change the videos and stop playback, the No connection message offline, the plain card when thumbnails are blocked. The first run had one failure per size, "the video did not play once back online": in Chrome the app's network status (NetInfo) did not notice the signal coming back. Fixed: in a browser the browser's own online flag now decides (phones keep NetInfo).
  - `scripts/check-workout.py phone 1` (updated video step): 197 checks, 0 failures.
- Note on the "playing" pictures: YouTube's embedded player does open inside the page, but on GitHub's datacenter computers YouTube shows "Sign in to confirm you're not a bot" instead of the video. That is YouTube blocking the test machine, not the app; on a normal home or phone connection the video plays.
- [ ] Checked on: iPhone · Android (not possible here; see Not done).

## Validation
Waiting for a separate validation run: `docs/validation/GYM-56.1.md`.

## Code diff in plain words
A new list of videos per exercise (`youtube.ts`) with the thumbnail and embed addresses; a new "Watch it done" card list (`watch-it-done.tsx`) that replaces the two grey "Video goes here" stand-in cards; a web player that puts YouTube's embedded player in an iframe and a phone player that opens it in the in-app browser sheet; a test-build address switch `?exercises=` to open the Workout screen with chosen exercises for pictures.

## Files touched
- `gymbro/src/workout/youtube.ts` (new): videos per exercise from the sources above, thumbnail, embed and watch addresses, two-channel rule, the no-signal copy.
- `gymbro/src/workout/watch-it-done.tsx` (new): the large card, the More videos list, thumbnail with fallback card, play and stop, no-signal message, the exercise name line.
- `gymbro/src/workout/youtube-player.web.tsx` (new): YouTube's embedded player in the page (iframe, privacy-enhanced youtube-nocookie.com).
- `gymbro/src/workout/youtube-player.tsx` (new): phones, the embedded player in the in-app browser sheet (expo-web-browser, already used by sign-in).
- `gymbro/src/workout/sections.tsx`: Watch it done uses the new cards instead of the stand-in ones (the Add a YouTube link box is unchanged).
- `gymbro/src/workout/stand-in.ts`: the stand-in video cards removed.
- `gymbro/src/state/session.ts`: test builds take `?exercises=id,id` to pick those exercises.
- `gymbro/src/workout/youtube.test.ts`, `gymbro/scripts/check-youtube.py` (new): unit test and runner.
- `gymbro/scripts/check-watch-it-done.py` (new): browser check; `gymbro/scripts/check-workout.py`: the video step now checks the real player.
- `docs/changes/media/GYM-56.1/shots.json`: the proof pictures.

## Not done / follow-ups
- Phones: the app has no in-page web view (react-native-webview is not installed, and new packages wait for Ryan's approval). On iPhone and Android a tap opens YouTube's embedded player in the in-app browser sheet over the Exercise page; closing it comes back to the page and the app is never left. Playing inside the page itself on phones needs react-native-webview (one package, needs Ryan's OK).
- Not tried on a real iPhone or Android here (no simulator). GYM-56.5 validates on phones.
- The videos still live in the app (`youtube.ts`) until the server table exists (GYM-40.1, GYM-56.3). Removed or private videos are not hidden yet (GYM-40 weekly check).
- A person still has to watch all the listed videos (GYM-56.4).
- Ryan's "Add a YouTube link" box keeps working as before (waiting for review); the admin list is GYM-40.6.

## How to undo
Revert the pull request. No data or migration is involved.
