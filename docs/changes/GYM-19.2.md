# GYM-19.2: The AI coach's 48-hour rest rule

**Ticket:** GYM-19 (AI coach) · **Skill lane:** `skill:ai` · **Branch / PR:** `claude/gym-19-2-coach-rest-rule` (pull request linked on issue #302)
**Date:** 2026-12-11

## What changed
The AI coach no longer suggests a muscle group the person trained in the last 48 hours. The coach is told which groups are resting, and the server also removes any exercise of a resting group from the suggested workout, so the rule holds even if the AI ignores it.

## Why
GYM-19: "What should I do today?" "avoids muscle groups trained in the last 48 hours", and the acceptance item "returns only library exercises that fit the routine and skip groups trained in the last 48 hours". The other two parts of GYM-19.2 were already in place from GYM-19.1 and are unchanged: only library exercises (any other id is removed from the plan) and the safety response (pain, an injury or a medical condition: stop that exercise and see a professional; not medical advice).

How the rule works:
- A group rests when the person checked a set of one of its exercises less than 48 hours ago, in a workout that is over (finished or stopped). At exactly 48 hours it is free again.
- The workout in progress does not count, so the coach can still add to today's workout. Deleted sets, deleted workouts and exercises taken out of a workout do not count. Another person's training never counts.
- Only the seven everyday muscle groups rest (Chest, Back, Shoulders, Arms, Legs, Glutes, Core). Cardio and Stretching are not muscle groups.
- The coach's instructions say: "Never suggest an exercise for a muscle group the user data lists as trained in the last 48 hours: that group is resting." The person's data adds one line, for example "Muscle groups trained in the last 48 hours: Chest, Shoulders. They are resting: do not suggest exercises for them." or "... : none."
- After the reply, any exercise of a resting group is removed from the suggested workout card. If nothing is left, no card is shown (the same as when every suggested id is not in the library).

## Screenshots
Server only: no screen changed. Test output instead.

New Rust unit tests in `services/crates/clients/src/coach.rs` (no database, no Claude call), run 10 times:

```
running 12 tests
test tests::a_group_trained_less_than_48_hours_ago_rests ... ok
test tests::a_set_stamped_after_now_counts_as_just_trained ... ok
test tests::a_plan_of_only_resting_groups_is_no_plan ... ok
test tests::a_suggested_exercise_of_a_resting_group_is_dropped ... ok
test tests::at_exactly_48_hours_a_group_is_free_again ... ok
test tests::cardio_stretching_and_unknown_groups_never_rest ... ok
test tests::one_line_strips_breaks_and_quotes ... ok
test tests::plan_keeps_library_ids_and_fills_blanks ... ok
test tests::resting_groups_come_once_in_app_order ... ok
test tests::the_prompt_names_the_resting_groups ... ok
test tests::plan_is_split_from_the_text ... ok
test tests::with_nothing_resting_every_library_exercise_stays ... ok

test result: ok. 12 passed; 0 failed   (10 runs out of 10)
```

Sample prompt line and result (from the unit tests): with Chest resting, a suggested plan of barbell-bench-press (Chest), barbell-full-squat (Legs) and push-up (Chest) comes back to the app as barbell-full-squat only.

## Recording
None: nothing moves.

## How it was tested
- [x] The 12 pure tests above (the 9 new ones and the 3 plan tests already there) pass 10 times out of 10, and `cargo clippy --all-targets -- -D warnings` is clean on them. They were run in a small stand-alone crate holding the same functions copied straight from coach.rs, because the sandbox disk was too full (about 1.5 GB free, shared by about 20 builders) to build the whole services workspace (sqlx, aws-lc, reqwest).
- [x] `rustfmt --check` passes on both changed files.
- [ ] New end-to-end test `groups_trained_in_the_last_48_hours_rest_and_leave_the_plan` in `services/crates/api/tests/coach.rs` (real migrations on Postgres 16, a stand-in Claude, no real Claude call): not run here (no Postgres and no room to build). The "Server CI" GitHub check runs it with `cargo test --locked --workspace`, plus `cargo fmt --check` and `cargo clippy -D warnings`, on this pull request.
- [ ] Acceptance items ticked in GYM-19 (left for Steve and the validation run)

## Validation
Validated by a separate run: [docs/validation/GYM-19.2.md](../validation/GYM-19.2.md) · Result: not run yet

## Code diff in plain words
`coach.rs` reads each muscle group's last checked set from finished or stopped workouts in the last 48 hours, works out which groups rest (`resting_groups`), writes them into the coach's prompt (`rest_rule_line`), and after the reply keeps only plan exercises whose group is not resting (`allowed_ids`, inside the existing library check). The end-to-end test builds a person with chest trained 20 hours ago, shoulders 30 hours ago (stopped), legs 60 hours ago, back in the workout in progress, arms in a deleted workout and another person's legs an hour ago, and checks the prompt says "Chest, Shoulders" and the card keeps only the legs exercise.

## Files touched
- `services/crates/clients/src/coach.rs`: the rest rule, the prompt line, the plan filter and 9 new unit tests.
- `services/crates/api/tests/coach.rs`: one new end-to-end test and two small helpers.
- `docs/changes/GYM-19.2.md`: this document.

## Not done / follow-ups
- Choices made that Steve may want Ryan to confirm: the workout in progress does not count (so the coach can add to today's workout), a workout that is over counts even if it was finished earlier today, and Cardio and Stretching never rest.
- The list of library ids sent to the coach still includes resting groups (it is also used to answer questions about a given exercise); the rule is enforced on the suggested workout instead.
- The reply text could still name a resting exercise if the AI ignored the instruction; only the card is cleaned. If Ryan wants the text checked too, that is a follow-up.
- A workout left in progress (never finished) does not count toward the rule.

## How to undo
Revert the pull request. No database change is involved.
