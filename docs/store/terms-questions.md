# Before the terms can be final (GYM-466, issue 1217)

The draft is in `liftonrecord/src/legal/text.ts`. The longer list of 2026-12-09, for the store release, is `docs/store/open-questions.md` on the branch `mvp10-store-listing` (GYM-247, issue 880).

## Only Ryan can answer
1. The name of the company or person behind the app.
2. A contact email.
3. The state whose law applies.
4. The date the terms start.

## For the lawyer
5. The whole text. The warranty and liability part is still empty.
6. Is one I agree button enough, or is a box to tick needed?
7. Is "13 or older" on the same screen enough?
8. Do state health data laws apply to body weight and workouts that stay on the phone?
9. What belongs to whom, once the license of the code is chosen (issue 979).

## To change the text later
- Sign-in, saving online, Pro, ads, the AI coach or social coming back: change the text in the same pull request.
- When the text is final: fill the blanks, set `legalDraft` to false, and raise `termsVersion` to 2, so people who agreed to the draft are asked again.
