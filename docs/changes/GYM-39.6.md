# GYM-39.6: "Why it works" with the Studies and journals and Articles and websites lists

**Ticket:** GYM-39 (Research links for every exercise) · **Skill lane:** `skill:expo-app` · **Branch / PR:** `claude/gym-58-4-why-it-works`, built together with GYM-58.4 in one pull request
**Date:** 2026-12-11

## What changed
The Exercise page's "Why it works" card shows the two lists, **Studies and journals** and **Articles and websites**, with each source numbered and showing its title, who wrote or published it, the year, the journal or website and the site it opens. Tapping a source opens it. An exercise with no checked research yet says "No good research found yet." instead of padding the list.

This is the same change as GYM-58.4. The full change document, with the screenshots at phone, tablet and desktop sizes, the recording, the tests and how to undo it, is [GYM-58.4.md](GYM-58.4.md).

## Position on the page
GYM-39.6 says "below the videos". The newer GYM-60 (Ryan, 2026-12-01, docs/decisions.md) moved Why it works up, right under sets and reps, so the card stays there.

## Not done / follow-ups
- GYM-39.1: the `exercise_sources` table. The app reads stand-in rows with the same fields until then.
- GYM-39.3 and GYM-39.4: finding sources for the rest of the library; only 14 exercises have sources so far.
- GYM-39.5: the link check and the weekly dead-link check.
