# GYM-58: research ratings merged onto the exercise library

Ryan, 2026-12-13: combine the 5,742 research ratings with the 2,871 exercises, look through all the tabs, and do not overwrite what we have.

## What changed

One new folder, `research/exercise-studies/`. No existing file was changed. No app code, no exercise file, no source list.

- 2,871 exercises, each with two rated papers: 5,742 ratings over 720 PubMed papers.
- Counts match the workbook exactly: 144 at fit 5, 684 at 4, 3,714 at 3, 1,143 at 2, 57 at 1.
- All 17 tabs were read. Only Studies holds the ratings; Catalog agrees with it for every exercise.

Details, the checks and what is left are in `research/exercise-studies/README.md`.

## Tested

`python3 research/exercise-studies/merge.py <export.xlsx>` ran twice with the same result, and stopped as it should when a rating on file was changed by hand.

## Needs Ryan

1. Which fit level may be shown in the app under "Why it works": 4 and 5 only, 3 and up, or everything with its rating shown?
2. Whether the 57 fit 1 papers should be replaced now.
3. Whether to check all 720 PMIDs against PubMed (needs a place that can reach PubMed).
