# Validation review: GYM-278 to GYM-283 (2026-12-12)

Six independent validation runs, one per ticket, against main at d0a3e8ad. Each validator started fresh, did not build the change, and worked in a web export of main (`EXPO_PUBLIC_TEST_BUILD=1`, server switch off) in a headless browser at phone 390x844, tablet 820x1180 and desktop 1440x900. Nothing was tested on a real iPhone or a real Android, and nothing was tested with the server switched on. The reports are in `docs/validation/GYM-27x.1/`, each with its screenshots; the verdicts below are the validators' own words, unchanged.

## The six tickets

| Ticket | What it is | Check task | Verdict | Report |
|---|---|---|---|---|
| GYM-278 (#968) | Leaderboard shows no Go Pro while everyone is Pro | GYM-278.1 | No verdict yet: the run was still going at 11:36 and had not written its report | none yet |
| GYM-279 (#969) | Stats shows no Go Pro while everyone is Pro | GYM-279.1 | FAIL | `docs/validation/GYM-279.1/GYM-279.1.md` |
| GYM-280 (#970) | Home: plan coming days, last two days, new order | GYM-280.1 | FAIL | `docs/validation/GYM-280.1/GYM-280.1.md` |
| GYM-281 (#971) | Today's plan and Back to muscle groups at the top | GYM-281.1 | PASS (web only) | `docs/validation/GYM-281.1/GYM-281.1.md` |
| GYM-282 (#972) | A suggested weight beside the suggested reps | GYM-282.1 | FAIL | `docs/validation/GYM-282.1/GYM-282.1.md` |
| GYM-283 (#973) | Sets and reps first, weight and reps side by side, sets in orange | GYM-283.1 | PASS (web only) | `docs/validation/GYM-283.1/GYM-283.1.md` |

GYM-278's screenshots exist in the validator's own folder but no report was written, so nothing was copied for it and no acceptance box in GYM-278 is ticked. That run still owes its report.

## Defects the runs found

GYM-279 (FAIL)
1. `gymbro/scripts/check-stats.py` cannot run to the end on main: its Free checks open `/stats` with no `?plan=free`, and the account now reads as Pro, so the run stops with a TypeError. The same fix was made for check-home and check-workout and missed here. GYM-100 says nothing ships until the check passes, so this blocks the gate.
2. Even with that fixed, the Stats check fails on one label: the "Show all 7" button in the Not trained lately card has no accessibility name (from GYM-906, not from this ticket).
3. The Menu line and the Go Pro screen tell everyone they are on Pro at 10 dollars a month, renewing on 12 January 2027, while nobody is paying.

GYM-280 (FAIL)
1. High. On a touch screen in a browser, a tap on any day of the week strip paged to next week, so no day of this week could be picked or planned by touch. The swipe handler read `event.nativeEvent.pageX`, which a browser touch event does not carry.
2. High on a phone. Tapping a day changed a card about 1,300 px down the page, under the nine muscle group tiles, so nothing visible happened.
3. Medium. Plans are lost on reload (kept in the session only).
4. Medium. Planning a saved workout on a day is not built, only muscle group chips.
5. Medium. With no tap, Home opened on the last day trained, not today.
6. Medium. Today did not move at midnight until a reload.
7. Low. The picked day carried no aria-selected or aria-pressed, so a screen reader cannot tell which day is picked.
8. Low. Wording and order of the day line differ from Ryan's example, and Home has extra blocks inside his order.
9. Only 7 of the 30 browser check runs were done, because of the shared browser lock. 23 runs are still owed before GYM-280.1 can pass.
10. The check scripts cover only the order of the Home sections. Nothing in a browser plans a day, changes it, removes it or taps the last two days, which is why defect 1 was not caught.

GYM-281 (PASS)
1. Low. At 320 px wide with all nine groups picked, the end of the Today line is cut off.
2. Low. The Exercise page says "Back to muscle groups" and Pick exercises says "Back to Muscle groups", with a comma instead of "and" in the groups.

GYM-282 (FAIL)
1. Medium. With a last time on record, no goal and no style in Workout settings changes the suggested weight or reps, although the ticket asks for it and lists it under Testing, and nobody wrote it down as left out.
2. Low. With a last time, each row shows the same numbers three times (the row, the suggestion, and Last time).
3. Low. At 320 px a bodyweight exercise wraps the reps under the weight.
4. Low. The dash for "no weight yet" is an en dash character, which the project's wording rule does not allow.

GYM-283 (PASS)
1. Low. An old error line stays on the set form after a correct number is entered, so it looks as if the new number was refused.
2. Low. A minus number gets the wrong message ("Weight can have one decimal digit.").

## What is being fixed, and where

| Branch | Takes | State |
|---|---|---|
| `gym-280-calendar-fixes` | GYM-280 defects 1, 2, 5, 6, 7 and the lb against kg mismatch between the day card and the lists | One commit (0dd48d1): a new `src/home/swipe.ts` reads the point from any shape a tap arrives in and pages only on a clear sideways move, Home scrolls the day card into view when a day is tapped, a new `selectedDay` opens on today, a new `useToday` moves today at midnight, and aria-selected is set |
| `gym-282-goal-style-fixes` | GYM-282 defect 1 (the goal and style adjustment), with Ryan's answer needed on whether it is built or dropped | Branch cut from main, no commit yet |
| `gym-283-small-fixes` | GYM-283 defects 1 and 2 (the stale error line and the wrong message for a minus number) | Branch cut from main, no commit yet |

Not on a fix branch yet: the GYM-279 check script fix and the not-trained-more label, the Menu and Go Pro wording while Pro is free, GYM-280 defects 3 and 4 (saving plans, planning a saved workout) because they need Ryan's answers, GYM-281's two low findings, GYM-282 defects 2 to 4, and the 23 owed GYM-280 browser runs.

## Issues 968 to 973 were closed when their pull requests were merged

Three of the validators raised the same thing, and it is the same for all six tickets. Issues 968 to 973 (GYM-278 to GYM-283) are closed, while every one of the check tasks GYM-278.1 to GYM-283.1 was still open at the time, and three of the six runs have now failed. So the app has merged work on main, with its ticket issues shut, that the project's own rule (GYM-100 and GYM-80: nothing ships until the check task has passed and is labelled `validated`) says is not finished. Nothing was reopened or relabelled by this pass.

Question for Ryan: should the release gate treat a closed ticket issue with an open or failing check task as a stop, and should a ticket issue stay open until its check task has passed, with the merge of the pull request closing nothing? A line was added to GYM-80 today saying the gate must catch exactly this, so it is written down either way, but the rule for who closes a ticket issue, and when, is his call.

## Still open for Ryan

- GYM-280: where a planned day is stored (device only, or a server table, which needs a migration). Today a plan is gone on reload.
- GYM-280: whether planning a saved workout on a day is still wanted in this ticket.
- GYM-280: Home has extra blocks inside the order he gave (the Today card, the banner ad on Free, Not trained lately, and on a phone the search box above the calendar). Is that all right?
- GYM-280: which day Home should open on, today or the last day trained, and the wording of the day line ("Friday, December 11 and Chest and Shoulders" against his "Friday, December 11th, shoulders, chest").
- GYM-281: one wording for both screens, and the ticket title still says Pick exercises while the card was built on the Exercise page.
- GYM-282: what to suggest for an exercise never done (today a dash), and whether the goal and style should move the suggestion or that line is dropped.
- GYM-283: on a phone, sets and reps starts about 40 percent down the screen, because the GYM-281 card and the Previous and Next buttons are above it. He asked for it "on top".
- GYM-283: on tablet and desktop the six sections are split over two columns that read left then right, which he has not said yes to.
- GYM-278, GYM-281 and GYM-283 were built with no mockup round, because he asked to build straight away. GYM-280 and GYM-283 asked for Jane's mockup and his OK first.
- Everyone is on Pro for free, but the Menu and the Go Pro screen say "Pro, monthly, $10 a month".
- Nothing here was checked on a real iPhone or a real Android, which the validation rule asks for, so no check task can pass yet on that count alone.

## One wrong file claim in the wire diagram inputs

A researcher found that the GYM-264 row of `design-source/wire-diagram/build/ticket-status-2026-12-12.json` said the go-live steps are "in docs/runbooks/go-live.md (on main with docs/changes/GYM-246-go-live.md)". Neither file is on main: both were written on the unmerged branch `mvp9-go-live`. The row now says so. Every other row of that file was checked the same way today, by pulling every file path out of its `parts`, `evidence` and control text and looking each one up in `git ls-tree origin/main`: GYM-264 was the only wrong claim. The rows for GYM-22, GYM-28, GYM-30, GYM-37, GYM-80, GYM-114, GYM-115, GYM-117, GYM-244 to GYM-247, GYM-252, GYM-253, GYM-255, GYM-259, GYM-261 and GYM-271 also name files that are not on main, and each of those rows already says the file is only on a branch or does not exist, so they were left as they are.

## What this pass did not do

No app code was changed. No verdict or defect was softened, no issue was reopened, no label was changed, and no check run was repeated. The validators' scripts and raw logs stay in their own folders; only the reports and their screenshots were copied into `docs/validation/`.
