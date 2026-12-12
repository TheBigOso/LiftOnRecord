# Video verification

[Open the review sheet](video-verification.csv). Filter by exercise or sort by score. Each row compares a specific clip with the named gymbro animation. The link opens at the start of the reviewed sequence.

| Score | Meaning |
|---|---|
| 5 | Exact exercise. Equipment, setup, main movement, landing or end position, and return agree. Mirrored sides and playback speed are allowed. |
| 4 | Same exercise with a small difference in setup or execution, or a return the camera does not show. |
| 3 | Related variation with a changed movement or equipment. |
| 2 | A defining part differs, such as landing on the wrong number of feet. |
| 1 | Different exercise. |
| Blank | Unchecked. This is not a rejection. |

Only 5 earns Yes under Verified exact. The score measures movement similarity. It does not rate coaching quality or safety. AI frame review means selected video frames were compared with the exercise file and its cues. Human approval stays pending until a person checks the clip.

On December 12, 2026, the first pass covered eight candidates for the two box jumps at gym commit d0a3e8ad. The original descriptions in the exercise folders predate the visual checks. The remaining rows list the other videos in the app. RAWR Strength remains outside the app. Its reviewed repetition used one foot to land.

For new reviews, record the clip time, observed movement, reviewer and date. Update the matching row in gymbro/src/workout/youtube.ts with the score and playback start in whole seconds. Run the YouTube tests from gymbro. Recheck scores when the animation or video changes.
