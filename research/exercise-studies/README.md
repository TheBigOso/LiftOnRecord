# Research ratings for the 2,871 exercises

Asked for by Ryan on 2026-12-13: "we need to combine this 5,742 research ratings and merge it with our 2,871 exercises. Make sure you look through all the tabs." and "We want to make sure we don't overwrite what we have."

Source: the workbook "Gym - Exercise Master Audit" (Google Sheet and its .xlsx export, snapshot 2026-12-12, 17 tabs).

## What is here

| File | What it holds |
|---|---|
| `by-exercise.json` | Every exercise id with its two papers, each paper's fit from 1 to 5, the reason for the score, and the exercise's training category. This is the merged set. |
| `studies.csv` | The same 5,742 ratings as flat rows, easy to filter and compare. |
| `papers.csv` | The 720 distinct PubMed papers, how many exercises use each, and how they scored. |
| `proposed-exercises.csv` | The 20 proposed new exercises and their papers. They are NOT part of the 2,871 and are kept apart. |
| `summary.json` | The counts below, written by the script. |
| `merge.py` | The script that made all of this. Run it again on a newer export. |

## The scale

Fit says how relevant a paper is to that exact exercise. It does not rate how good the study is, and it does not show a health benefit.

| Fit | Ratings | Meaning |
|---|---|---|
| 5 | 144 | Exact movement and setup studied |
| 4 | 684 | Exercise studied directly, with some setup details uncertain |
| 3 | 3,714 | Close variation or one part of a mixed protocol |
| 2 | 1,143 | Related muscle group, equipment or movement only |
| 1 | 57 | Different exercise or unrelated paper |
| Total | 5,742 | Two per exercise, all scored |

Per exercise, taking the better of its two papers: 116 have a 5, 522 a 4, 1,930 a 3, 297 a 2, and 6 a 1. So 303 exercises have no paper above 2.

## Nothing was overwritten

- This folder is new. `src/exercises/` and `build/meta/` were not touched.
- The 9,500 sources already listed in `build/meta/<id>.json` stay as they are. The column `already_in_our_sources` says whether a rated paper is already one of them for that exercise: 414 are, 5,328 are new to that exercise.
- The script refuses to change a rating that is already on file unless it is run with `--replace`.

## Checks the script makes before it writes anything

- Every exercise id in the workbook is in `src/exercises`, and every library exercise has ratings (2,871 and 2,871, none missing either way).
- Every exercise has exactly two papers, slots 1 and 2.
- The Catalog tab and the Studies tab name the same two papers for every exercise.
- Every PMID is a number, every row has a title and a reason, and no PMID carries two different titles.

## What was looked at in each tab

- Studies: the 5,742 ratings. Merged.
- Catalog: one row per exercise. Its two PubMed columns match Studies. Training category and additional categories were taken from here.
- Research and Proposed exercises: the 20 proposals. Kept apart in `proposed-exercises.csv`.
- Review progress, Review rules, Dashboard, Category guide: counts, the scale and the rules. Used to check the totals; nothing to merge.
- Videos, Video categories, New videos, Shortlist, Findings, Candidates: video links and video checks, not research. Not merged here. Video scores are still blank in the workbook.
- Name findings, Variant review, Variant media: name and duplicate candidates and the wider inventory. Not research. Not merged here.

## Not checked, and what is left

- The papers were NOT checked against PubMed from this workspace: PubMed blocks automated reading here. One partial check was possible: 38 of the papers are also cited by name in our own source lists, and all 38 titles agree. The other 682 PMIDs still need a check that the number opens the paper named.
- 57 ratings are fit 1 ("Replace source"). Those papers should be replaced, not shown.
- The app does not use this yet. "Why it works" (GYM-58) still shows its stand-in rows. Which fit level is good enough to show to a person is Ryan's decision.
- A physical therapist has not reviewed any of it.
