# Backlog tickets

Set aside by Ryan on 2026-12-21: simplify the app first and build it up from there. **Don't read this file unless Ryan asks about a backlog ticket.** Each section was moved word for word from `frontend-tickets.md` and keeps its layer. Their GitHub issues carry the `backlog` label.

# Layer 0: Foundation

## GYM-30 Step 1: update Claude and every Claude plugin
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`
**Storyboard step:** before anything else
**Build**
- Update Claude Code and the Claude desktop app to the latest versions.
- Refresh every plugin marketplace and update every installed Claude plugin to its latest version (in Claude Code, the `/plugin` menu, or the CLI equivalent).
- Remove plugins that aren't used for this project, so build runs don't load them.
- Record what's installed, with versions before and after, in `docs/tooling.md`.
**Acceptance**
- [ ] Claude Code, the desktop app and every installed plugin are on their latest versions.
- [ ] `docs/tooling.md` lists each plugin with its old and new version and why it's kept.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-30.1 `skill:devops` Update Claude Code and the Claude desktop app; note the versions
- [ ] GYM-30.2 `skill:devops` Refresh all plugin marketplaces and update every installed plugin; remove ones this project doesn't use
- [ ] GYM-30.3 `skill:devops` Write `docs/tooling.md` with each plugin, old and new version, and why it's kept

---

## GYM-00 Step 2: create the GitHub issues
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`
**Storyboard step:** before anything else
**Build**
- On your PC, open a terminal in the gym repo folder, with this file and `create-issues.sh` in it.
- Make sure the GitHub CLI is installed and signed in (`gh auth status`).
- Run `bash create-issues.sh`.
**Acceptance**
- [ ] Every ticket and every sub-task (GYM-xx.n) exists in TheBigOso/gym with its layer and `skill:` labels.
- [ ] Close GYM-00 once the rest are created.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-00.1 `skill:devops` Run create-issues.sh: create the layer and skill labels, milestones, and every ticket and sub-task issue
- [ ] GYM-00.2 `skill:devops` Create a GitHub Project board with columns Backlog, Ready, In progress, Review, Done, grouped by skill label

---

## GYM-31 Step 3: update the tickets
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:research`
**Storyboard step:** after the GitHub issues exist
**Build**
- Compare `frontend-tickets.md`, CLAUDE.md, `docs/decisions.md` and the GitHub issues. Anything Ryan has said that isn't in a ticket gets added; anything in a ticket he never asked for gets flagged for him.
- Every ticket is granular and specific: each sub-task has one skill lane, a clear deliverable and a done condition.
- Make GitHub match the file: missing issues created, changed ones updated, labels and milestones correct.
**Acceptance**
- [ ] Every want in `docs/decisions.md` maps to at least one ticket, and every ticket maps back to a want.
- [ ] GitHub issues match `frontend-tickets.md` exactly (count, titles, labels, milestones).
- [ ] Ryan has approved the updated ticket list.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-31.1 `skill:research` Cross-check the tickets against `docs/decisions.md` and CLAUDE.md; list gaps and extras for Ryan
- [ ] GYM-31.2 `skill:research` Tighten any sub-task that isn't specific enough to build from: one lane, one deliverable, one done condition
- [ ] GYM-31.3 `skill:devops` Sync GitHub issues, labels and milestones to the updated file, and report the differences

---

## GYM-32 Step 5: review and approve the flow and mockups before building
**Layer:** 0 (Foundation)
**Skills:** `skill:design`, `skill:research`
**Storyboard step:** all (the storyboard and the mockups canvas linked in CLAUDE.md)
**Why:** nothing gets built until Ryan has looked over the flow and every screen, moved things around, and signed off.
**Build**
- Before the review, the mockups must include every screen at phone (390 px), tablet (1024 px) and desktop (1440 px) sizes, plus GYM-38's Workout settings and weekly focus switch.
- Walk Ryan through the storyboard (the flow) and the mockups (every screen, all three sizes), and list the open questions for him to decide (app name, look, anything unclear).
- Make the changes he asks for on the storyboard and in the mockups, not in code.
- When he approves, log the sign-off in `docs/decisions.md` with the date. Building (GYM-24 skills setup onwards) starts only after this.
**Acceptance**
- [ ] Every mockup screen exists at phone, tablet and desktop sizes, including GYM-38's screens, before the review starts.
- [ ] Ryan has reviewed the storyboard and every mockup screen.
- [ ] All his requested changes are made on the storyboard and mockups.
- [ ] His sign-off is recorded in `docs/decisions.md`, and Steve won't approve any build pull request before that date.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-32.1 `skill:research` Write a one-page walkthrough of the storyboard and mockups with the open questions for Ryan
- [ ] GYM-32.2 `skill:design` Apply Ryan's changes to the mockups canvas and storyboard
- [ ] GYM-32.3 `skill:research` Record Ryan's sign-off in `docs/decisions.md` and tell Steve building is unlocked

---

## GYM-24 Set up the skills before any build work
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:research`
**Storyboard step:** all (do right after GYM-00, before any other ticket)
**Why:** each build run loads only the skills for its ticket's `skill:` label, so it stays focused on one area (e.g. only Postgres for database tickets), then moves on.
**Build**
- One skill per lane in the Skill lanes table at the top of this file, saved under `.claude/skills/` in the repo.
- Use `docs/skills-shortlist.md` (researched picks for UI, Postgres, exercise science, project management, validation, research and more). Pull in the official ones; vet every community skill before installing; write the rest, starting from the lessons already in the repo's skills.md and memory.md.
- Each skill says when to use it, the rules that matter, commands to run, and how to check the work.
- CLAUDE.md gets a routing table: label → skills to load.
**Acceptance**
- [ ] Every skill lane has a skill in `.claude/skills/` (or an installed plugin), and each ticket's sub-tasks name one lane.
- [ ] CLAUDE.md routing table lists every `skill:` label.
- [ ] A test run on one sub-task per lane loads only that lane's skills.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-24.1 `skill:devops` Install the official Supabase plugin (`claude plugin install supabase@claude-plugins-official`: both Supabase Postgres skills plus the Supabase MCP server, scoped to a test project with read-only on) and Timescale's pg-aiguide for migration safety
- [ ] GYM-24.2 `skill:devops` Install Expo's official Claude Code plugin (`/plugin install expo@claude-plugins-official`), which includes the expo-router, design-system, data-fetching, EAS workflow and app-store skills
- [ ] GYM-24.3 `skill:research` Evaluate community React Three Fiber / three.js skills; keep the best as reference and write `gym-3d-player` from the animation library's lessons (skills.md, memory.md)
- [ ] GYM-24.4 `skill:research` Write the `gym-domain` skill: exercise naming rules, the seven everyday groups, muscle mapping, push/pull classification, taken from the library's existing skills.md
- [ ] GYM-24.5 `skill:research` Write the `offline-sync` skill: content versioning, media cache limits, local SQLite, sync queue and conflict rules
- [ ] GYM-24.6 `skill:research` Write the `ai-features` skill: Claude API calls only from Supabase edge functions, prompt files, safety rules, per-user limits, cost logging
- [ ] GYM-24.7 `skill:research` Write the `qa` skill: unit tests, Maestro mobile end-to-end, Playwright for Chrome and Edge, the device test matrix
- [ ] GYM-24.8 `skill:research` Write the `charts` and `device` skills (react-native-svg charts; contacts, camera, share sheet, notifications, voice)
- [ ] GYM-24.9 `skill:devops` Add a skill routing table to CLAUDE.md: for each `skill:` label, which skills to load and which to ignore
- [ ] GYM-24.10 `skill:devops` Install the UI skills from `docs/skills-shortlist.md`: Anthropic Frontend Design, Vercel `vercel-react-native-skills` and `web-design-guidelines`; review and add Community-Access `mobile-accessibility` and Callstack `react-native-best-practices`
- [ ] GYM-24.11 `skill:devops` Install the validation and security tools: Microsoft Playwright CLI skill and Playwright MCP, the Maestro MCP, and Anthropic security-guidance (with our row-level security and API-key rules in `.claude/claude-security-guidance.md`); review supabase-pentest-skills for a test project only
- [ ] GYM-24.12 `skill:devops` Install the research plugins: Firecrawl and Exa (both official), plus Anthropic's built-in deep research; competitor app research uses Apple's official search/RSS and manual review, never bulk App Store scraping
- [ ] GYM-24.13 `skill:research` Write our own `exercise-science` skill grounded in data: free-exercise-db (public domain) to check names and muscles, Uberon for standard muscle names and IDs, ACSM 2026 resistance training guidelines for set and rep defaults, guardrails borrowed from the community exercise-science skill (MIT); then have a qualified kinesiologist or physical therapist review it
- [ ] GYM-24.14 `skill:devops` Set Steve up: install the official GitHub, code-review and pr-review-toolkit plugins; review CCPM (requirements to issues), gh-pms (board sync and PR gates) and cc-sdd (spec format); write Steve's own project-management skill, using only MIT or Apache PM collections (phuryn or product-on-purpose)
- [ ] GYM-24.15 `skill:devops` Install Sentry (plugin and `sentry-react-native-sdk` skill) and Anthropic's doc-coauthoring skill; confirm the built-in claude-api skill is available
- [ ] GYM-24.16 `skill:research` Review CloudAI-X threejs-skills (animation, loaders, react-three-fiber, asset-pipeline, performance only) and native-three-r3f for the 3D player
- [ ] GYM-24.18 `skill:devops` Finalise the named specialist agents in `.claude/agents/` (one per lane, plus Steve, Nancy, Jane and Rachel), each with an L1 (Haiku, low effort), L2 (Sonnet, high effort) and L3 (Fable) version; check each loads only its own lane's skills and that L3s and Steve keep every worker supplied with ready tickets
- [ ] GYM-24.17 `skill:research` Review the app-store-compliance skill for Apple privacy labels and Google Play data safety; a privacy lawyer still reviews fitness and photo data

---

## GYM-29 Steve, the project manager
**Layer:** 0 (Foundation)
**Skills:** `skill:devops`, `skill:qa`, `skill:research`
**Storyboard step:** all (set up right after GYM-24, before build work starts)
**Why:** Ryan wants one place that knows everything he has said, checks every push against it, and asks him only when something hasn't been decided.
**Build**
- **Steve** is a Claude Code subagent at `.claude/agents/steve.md` (drafted). He doesn't write app code.
- **Source of truth:** `docs/decisions.md` (seeded with everything Ryan said on 2026-11-29), plus CLAUDE.md, the tickets and the mockups. Newest decision wins.
- **Review order for every pull request:** builder → independent validation (`validated`) → Steve (`steve-approved`) → Ryan (GitHub's Approve button) → merge. Only Ryan merges.
- **Steve's review:** does the change do what the ticket asks, match Ryan's decisions, add nothing he didn't ask for, follow the guardrails, and include its proof? Clear problems go back to the builder with the ticket line quoted. Things Ryan hasn't decided go to Ryan.
- **Asking Ryan:** Steve opens a `Steve asks:` GitHub issue labelled `ask-ryan` that mentions Ryan, so the GitHub mobile app sends a push notification. It has one or two lines of context, Steve's recommendation, and clickable checkboxes (Approve / Approve with changes / No). Several questions are batched into one issue.
- **After Ryan answers:** Steve adds a dated entry to `docs/decisions.md`, updates CLAUDE.md or the ticket if the plan changed, tells the builder exactly what to do, and removes the hold.
- **Builders ask Steve first:** any "does Ryan want X?" question goes to Steve, who answers from the sources or asks Ryan. Builders never guess.
**Acceptance**
- [ ] `docs/decisions.md` covers every want in CLAUDE.md and the tickets, each with a date and source.
- [ ] A pull request that matches the plan gets `steve-approved` with a three-line summary for Ryan.
- [ ] A pull request that adds something Ryan never asked for is held, and Ryan gets a push notification with a one-tap question.
- [ ] After Ryan ticks Approve, the decision is logged, the builder is told, and the hold is lifted without Ryan doing anything else.
- [ ] Nothing can be merged without both `validated` and `steve-approved`.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-29.1 `skill:research` Review `docs/decisions.md` against CLAUDE.md, the tickets and the research files; add anything missing with date and source
- [ ] GYM-29.2 `skill:devops` Finalise `.claude/agents/steve.md` and add Steve to the CLAUDE.md routing and review order
- [ ] GYM-29.3 `skill:devops` Add Steve's review step to the pull request flow: runs on every `validated` pull request, adds `steve-approved`, `ask-ryan` or change requests
- [ ] GYM-29.4 `skill:devops` The ask-Ryan flow: `Steve asks:` issue template with checkboxes, mention for push notifications, batching, and a watcher that acts on Ryan's answer
- [ ] GYM-29.5 `skill:devops` Branch protection: merging needs `validated`, `steve-approved` and Ryan's approval
- [ ] GYM-29.6 `skill:qa` Test Steve with three pull requests: one on plan, one off plan, one with a guardrail broken, and confirm each is handled right

---

## GYM-28 Independent validation and a daily full-app walkthrough
**Layer:** 0 (Foundation)
**Skills:** `skill:ai`, `skill:devops`, `skill:qa`
**Storyboard step:** all (set up right after GYM-22, then grows with every feature)
**Why:** builders test their own work, but Ryan wants a second, independent check before he sees anything, and a daily check that the whole app still works.
**Build**
- **Visual diffs on every change:** for every screen a change touches, capture before and after at phone, tablet and desktop sizes, plus a diff image with the changed areas highlighted (Playwright screenshot comparison). Code changes get a plain-words summary of the diff.
- **Independent validation of every pull request:** a separate run with fresh context (not the one that built it) loads only the `qa` skill, reads the ticket, and physically goes through the changed parts of the app on web, iPhone and Android: taps every button, follows every link, plays every video, changes every selection, checks every document and link it touches, and tries the obvious wrong inputs. It writes `docs/validation/<sub-task id>.md` (pass/fail per check, screenshots of anything wrong) and adds the `validated` label only if everything passes. Anything that fails goes back to the builder, not to Ryan.
- **Daily full-app walkthrough** (every morning, e.g. 5 AM Pacific), on web (Chrome and Edge), an iPhone simulator and an Android emulator, with a test account:
  - Every screen opens and every button and link works (no errors, no dead ends, no broken links).
  - Every exercise preview and player video loads and plays: the full library checked for loading, a rotating sample played in the app each day so all of it is played at least once a week.
  - AI coach chat: scripted questions get valid answers (library exercises only, sensible sets and reps, the safety response when pain is mentioned).
  - Comments (the exercise forum): post, like, report, admin reply and notification all work; test posts cleaned up afterwards.
  - Suggestion box: submit, admin notified, reply reaches the user.
  - Every selection works and saves: filter chips, stars, routine choice, sets and reps picker, privacy switches, tab bar.
  - Search, offline download and sync, sign-in methods.
  - Documentation: every link in `docs/` and in-app help resolves.
- **Daily report** to Ryan: pass/fail summary, screenshots or recordings of every failure, and a GitHub issue opened for each new failure (labels `bug`, `found-by-walkthrough`). No duplicate issues for a failure already open.
**Acceptance**
- [ ] A test pull request shows before, after and diff images at all three sizes.
- [ ] A pull request can't be shown to Ryan or merged without the `validated` label and a validation report.
- [ ] A deliberately broken button, link, video or selection is caught by both the validator and the daily walkthrough.
- [ ] The daily walkthrough runs on schedule on web, iPhone and Android, sends the report, and opens one issue per new failure.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-28.1 `skill:qa` Visual diff setup: Playwright screenshot comparison producing before, after and highlighted diff images per screen at 390, 1024 and 1440 px; baselines stored in the repo
- [ ] GYM-28.2 `skill:qa` Write `docs/validation-checklist.md` (what the validator must try for buttons, links, videos, selections, forms, docs) and the validation report template
- [ ] GYM-28.3 `skill:devops` Require the `validated` label and a passing validation check before review or merge (branch protection plus a status check)
- [ ] GYM-28.4 `skill:qa` Web walkthrough crawler: visits every route, clicks every button and link, fails on errors, 404s and dead ends
- [ ] GYM-28.5 `skill:qa` Phone walkthrough flows in Maestro for iPhone and Android: sign in, browse, player, log sets, comment, suggestion, coach, settings
- [ ] GYM-28.6 `skill:qa` Media check: every preview and player video loads; a rotating daily sample plays in the app so the full library is played weekly
- [ ] GYM-28.7 `skill:qa` Documentation check: every link in docs/ and in-app help resolves
- [ ] GYM-28.8 `skill:ai` Daily AI coach check with scripted questions and checks on library-only answers, sets and reps, and the safety response
- [ ] GYM-28.9 `skill:qa` Daily comments and suggestion-box check with a test account, including admin reply notifications and clean-up
- [ ] GYM-28.10 `skill:qa` Selections check: every chip, star, switch, picker and filter changes state and stays changed after reload
- [ ] GYM-28.11 `skill:devops` Schedule the daily run (GitHub Actions cron plus phone simulators), send the daily report, and open de-duplicated bug issues

---

## GYM-37 Daily team meetup: ideas, storyboards and deeper research
**Layer:** 0 (Foundation), starts once the team (GYM-24) and Steve (GYM-29) are set up, then runs every day
**Skills:** `skill:design`, `skill:devops`, `skill:research`
**Storyboard step:** all
**Why:** Ryan wants the specialists to meet every day, talk to each other, research other apps, the web and forums, go a little deeper each day, and come up with ideas for the app.
**Build**
- **A scheduled daily meetup** (e.g. 7 AM Pacific). Steve (L3) runs it; Nancy (Note Taker) writes it up; Rob (Researcher) brings the day's research; each lane's L3 brings one idea or problem from their area; Jane (Designer) sketches the most promising ideas.
- **Research that goes deeper every day:** Rob keeps a research backlog (`docs/research-backlog.md`) of topics and sources, picks up where yesterday stopped, and records what's been covered so nothing is repeated: other fitness apps (features, stats, reviews), fitness and physical therapy research, and forums and communities (e.g. Reddit fitness groups), following each site's rules and never scraping the App Store.
- **Agenda:** what got built yesterday and what's blocked; new findings; ideas (each with who it helps, effort and the source that inspired it); storyboard sketches for the best ideas; and a check that every worker has a ready ticket for today.
- **Outputs:** meeting notes at `docs/meetings/YYYY-MM-DD.md`; idea sketches added to an "Ideas" area on the storyboard; each worthwhile idea becomes a GitHub issue labelled `idea` and `needs-approval` (duplicates folded into existing tickets); a short daily summary sent to Ryan with the top ideas to approve. Nothing is built from an idea until Ryan approves it.
**Acceptance**
- [ ] The meetup runs on schedule every day and produces dated notes.
- [ ] The research backlog shows each day's topic, sources and what's next, with no topic repeated.
- [ ] Ideas arrive as `needs-approval` issues with a source and effort, and the best ones have storyboard sketches.
- [ ] Ryan gets one short summary a day; no idea is built without his approval.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-37.1 `skill:devops` Schedule the daily meetup and the daily summary to Ryan
- [ ] GYM-37.2 `skill:research` Set up `docs/research-backlog.md` (topics, sources covered, what's next) and the site-rules list for forums and app stores
- [ ] GYM-37.3 `skill:research` Meeting notes template (`docs/meetings/`) and idea format: who it helps, effort, source, suggested layer
- [ ] GYM-37.4 `skill:design` An "Ideas" area on the storyboard for daily sketches
- [ ] GYM-37.5 `skill:devops` Turn ideas into `needs-approval` issues automatically, folding duplicates into existing tickets

# Layer 1: Browse and play

## GYM-74 Free plan ad is step 2: right after sign-in, once a day, gone when you pay
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2 Free plan ad (between 1 Sign in and 3 Home)
**Build**
- Decided 2026-12-07: the ad is skipped at sign in when a workout is in progress (kept).
- Asked for by Ryan on 2026-12-02: the free plan ad should come right after sign-in, be shown just once a day, and be removed if the user pays. The ad becomes step 2 and Home becomes step 3, so every later screen moves down one number (see GYM-69). This changes the earlier rule in the ads and Pro tickets that the video played before picking the first workout of the day. Mockup board: "2 Free plan ad".
- On the free plan, after signing in (or the first time the app is opened that day while already signed in), one short video ad plays before Home.
- It is shown once per day per account. After it has been shown, no video ad plays again until the next day, however many times the user signs in or opens the app. The day changes at midnight in the user's own time zone.
- The ad never plays in the middle of a workout.
- The ad screen has a skip button that goes to Home when the ad allows skipping, a "Go Pro, no ads" button that opens the Go Pro page, and a short "Why am I seeing this?" explanation.
- Paying users never see it: with Pro the app goes from sign-in straight to Home, and the banner ads are gone too.
- If the ad cannot load (no connection, no ad available), the app goes straight to Home and does not block the user.
- Whether today's ad has been shown is kept on the server, so signing in on a second device the same day does not show it again.
**Acceptance**
- [ ] On the free plan, the first sign-in or first open of the day shows the video ad, then Home.
- [ ] A second sign-in or open on the same day goes straight to Home, on the same device and on another device.
- [ ] The next day the ad shows once again.
- [ ] A Pro account never sees the video ad.
- [ ] If the ad fails to load, the user reaches Home without delay.
- [ ] The ad never appears during a workout.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-74.1 `skill:postgres` Record per account and day that the video ad was shown, using the user's time zone, and expose whether the account is on Pro
- [ ] GYM-74.2 `skill:expo-app` Show the video ad between sign-in and Home on the free plan, once a day, with skip, Go Pro and the explanation, and go straight to Home for Pro or when the ad cannot load
- [ ] GYM-74.3 `skill:qa` Follow-up validation: on phone, tablet and web, check the ad shows once on the first sign-in of the day, not again that day (including on a second device), again the next day, never for a Pro account, and that a failed ad does not block Home

## GYM-75 Go Pro page is step 2a: opens from the ad, and you choose your subscription
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro (opens from 2 Free plan ad)
**Build**
- Decided 2026-12-07: the placeholder wording stays for now; Ryan will rewrite it himself (docs/changes/GYM-75-plan.md).
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): after a purchase the person lands back where they were. Buying from a locked card opens the thing that card locked: the full Leaderboard, the AI coach, Stats, or the Progress photos comparison. Buying from the menu, Home or the Free plan ad lands on Home. Where this ticket says every purchase opens Home, this line wins.
- Changed by Ryan on the mockup walk of 2026-12-05: the Go Pro page opens with Monthly chosen, not Yearly. His words: "It should open on monthly." Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where this ticket says Yearly is chosen first, this line wins. Testing: open the Go Pro page 10 times at phone, tablet and desktop and confirm Monthly is the chosen plan each time.
- Updated by GYM-94 (2026-12-04): the prices are 10 dollars a month and 100 dollars a year, and the Pro list is the one in GYM-94.
- Asked for by Ryan on 2026-12-02: clicking the Go Pro button should send you to the Go Pro page where you can choose your subscription, and the page should be listed as 2a, right under the ad. It builds on GYM-74 (the ad) and the earlier ads and Pro tickets. Mockup board: "2a Go Pro: choose your subscription".
- "Go Pro, no ads" on the free plan ad opens the Go Pro page. Every other Go Pro button in the app (locked Stats and Leaderboards, Remove ads on a banner, the menu) opens the same page.
- The page shows Free and Pro side by side in plain words, as it does now.
- On the Pro card the user chooses a subscription: Yearly or Monthly. One is always chosen. Each shows its price and how often it is billed. In the mockup Yearly is chosen first and marked "Best value", and the prices are placeholders: the real monthly and yearly prices are still Ryan's decision.
- The button under the choices reads "Go Pro with this plan" and starts the purchase for the chosen subscription through the App Store, Google Play or the web.
- After a successful purchase the account is Pro at once: the video ad and banners stop (GYM-74), the locked screens open, and the user lands on Home.
- "Stay on Free" and Back leave without buying. If the purchase fails or is cancelled, the user stays on the page with a clear message and nothing is charged.
**Acceptance**
- [ ] The Go Pro button on the ad opens the Go Pro page, and the page is listed as 2a between the ad and Home.
- [ ] Yearly and Monthly can each be chosen, exactly one at a time, and each shows its real price and billing period.
- [ ] "Go Pro with this plan" starts the purchase for the chosen subscription.
- [ ] After paying, ads stop and Pro screens unlock without signing in again.
- [ ] A cancelled or failed purchase leaves the account on Free with a clear message.
- [ ] Ryan has set the monthly and yearly prices, and whether Yearly is chosen first.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-75.1 `skill:postgres` Store the account's plan (Free, Pro monthly, Pro yearly), when it renews, and where it was bought
- [ ] GYM-75.2 `skill:expo-app` Go Pro page with the Yearly or Monthly choice, purchase through the App Store, Google Play and the web, and unlocking Pro straight after
- [ ] GYM-75.3 `skill:qa` Follow-up validation: on phone, tablet and web, open the page from the ad, choose each subscription, complete and cancel a test purchase, and check ads stop and Pro screens unlock only after a successful one

## GYM-82 Free plan ad: 12 second countdown placeholder and a test-only Skip button
**Layer:** 1 (Browse and play)
**Skills:** `skill:expo-app`, `skill:devops`, `skill:qa`
**Storyboard step:** 2 Free plan ad
**Build**
- Asked for by Ryan on 2026-12-02 by voice: for the free plan ad, show a quick 12 second countdown saying this would be an ad, and put a button there for now to skip it while testing. That button will have to be removed later. It builds on GYM-74 (the ad is step 2, once a day, gone with Pro). Mockup board: "2 Free plan ad".
- Until a real ad network is connected, the ad screen is a placeholder: it says "This would be an ad" and shows a number counting down from 12 to 0, one per second, with a progress bar and a line saying when Home opens.
- When the countdown reaches 0, Home opens by itself. (In the mockup the user taps "Continue to Home", and "Play the countdown again" reruns it.)
- A "Skip (test only)" button on the screen goes straight to Home, so testers do not wait 12 seconds on every sign-in. The screen says it is for testing only.
- The Skip button must not reach users. It is shown only in test and developer builds, and it is removed (not just hidden) before the app goes live. The release gate (GYM-80) blocks a production release while the test Skip is still in the build.
- When the real ad network replaces the placeholder, any skip follows that network's own rules, and the once-a-day and Pro rules in GYM-74 stay as they are.
- "Go Pro, no ads" stays on the screen and opens the Go Pro page (GYM-75).
**Acceptance**
- [ ] The placeholder shows "This would be an ad" and counts down from 12 to 0 in 12 seconds.
- [ ] At 0, Home opens without a tap.
- [ ] In a test build, "Skip (test only)" goes straight to Home.
- [ ] In a production build, the Skip button does not exist, and a release that still contains it is stopped.
- [ ] The once-a-day and Pro rules from GYM-74 still hold with the placeholder.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-82.1 `skill:expo-app` Ad placeholder: "This would be an ad", 12 second countdown with progress bar, Home opens at 0, Go Pro button
- [ ] GYM-82.2 `skill:expo-app` "Skip (test only)" button, built only into test and developer builds
- [ ] GYM-82.3 `skill:devops` Before go-live: remove the test Skip button, and make the release step fail if it is still in a production build
- [ ] GYM-82.4 `skill:qa` Follow-up validation: time the countdown, check Home opens at 0, check Skip works in a test build and is absent from a production build, and check the ad still shows once a day and never for Pro

# Layer 2: Train and track

## GYM-42 Free plan with ads, and the paid Pro plan
**Layer:** 2 (Train and track)
**Skills:** `skill:auth`, `skill:devops`, `skill:expo-app`, `skill:postgres`, `skill:qa`, `skill:research`
**Storyboard step:** Go Pro screen, the video ad before a workout, banner spots on Home, the exercise list and the Exercise page
**Build**
- Decided 2026-12-08: RevenueCat for billing; AdMob on phones, non-personalized; web banners stay placeholders.
- Updated by GYM-94 (2026-12-04): Pro is 10 dollars a month or 100 a year, and Pro unlocks stats, leaderboards, progress photo comparison, profile picture upload, the custom username number and the AI coach. Where this ticket differs, GYM-94 wins.
- The app is close to free. **Free:** browse every muscle group and every exercise, create and save your own workouts, see how many sets and reps to do, and log sets. **Pro (paid):** statistics, leaderboards and the advanced features, with no ads at all. Which advanced features are Pro (for example AI coach, offline downloads, challenges) is Ryan's call before build.
- **Two kinds of ad, free plan only:**
  - **Video ad:** one short video, shown when a free user is about to start: they cannot pick or start their first workout of the day until it has played. At most once a day per user. It never plays in the middle of a workout.
  - **Banner ads:** a small bar in the scroll on Home (after the muscle groups), in the exercise list, and low on the Exercise page (below Why it works). Never inside the set logger, never over the tab bar.
- Every ad is labelled "Ad", and each banner has a "Remove ads" link to the Go Pro screen. The video screen says why the user is seeing it and offers "Go Pro, no ads".
- **Go Pro screen** per the mockup: Free and Pro side by side, price, and what a locked screen looks like. On Free, Stats and Leaderboards keep their tab and menu entries but show a locked card with "Go Pro" in place of the charts and rankings.
- Payments through the App Store, Google Play and the web, with restore purchases and cancel anytime. Pro status is stored on the account and checked on the server, so it follows the user across phone, tablet and desktop.
- Research first: ad networks that work in an Expo app on iPhone, Android and the web, what they pay, and the store and privacy rules (tracking permission, child-safety settings, health-app ad limits), plus what similar fitness apps put behind their paywall and what they charge.
**Acceptance**
- [ ] A free user can browse all groups and exercises, build and save a workout, see set and rep targets, and log sets without paying.
- [ ] A free user sees the video ad before their first workout of the day and not again that day; it never interrupts a workout in progress.
- [ ] Banner ads appear only in the agreed spots, are labelled "Ad", and never cover the tab bar or the set logger.
- [ ] A Pro user sees no ads anywhere, and Stats and Leaderboards are unlocked on every device they sign in on.
- [ ] Buying, restoring and cancelling Pro work on iPhone, Android and the web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-42.1 `skill:research` Compare ad networks for Expo (iPhone, Android, web), store and privacy rules for ads in a fitness app, and competitor pricing and paywalls; recommend one setup
- [ ] GYM-42.2 `skill:postgres` Plan and entitlement tables (free or Pro, source store, renewal date) and the once-a-day video ad record per user
- [ ] GYM-42.3 `skill:auth` Server-side check of Pro status and purchase receipts, so the plan cannot be faked on the device
- [ ] GYM-42.4 `skill:devops` Store products, subscription setup for App Store, Google Play and web checkout, and the ad network accounts and keys
- [ ] GYM-42.5 `skill:expo-app` Banner ad component and its three spots (Home, exercise list, Exercise page), hidden for Pro
- [ ] GYM-42.6 `skill:expo-app` The once-a-day video ad screen before the first workout, with the skip countdown and "Go Pro, no ads"
- [ ] GYM-42.7 `skill:expo-app` Go Pro screen, purchase and restore flow, and the locked cards on Stats and Leaderboards
- [ ] GYM-42.8 `skill:qa` Test free and Pro on iPhone, Android and web: ad frequency, no ads mid-workout, purchase, restore, cancel and the locked screens

---
## GYM-94 Pro plan: 10 dollars a month or 100 a year, and exactly what Pro unlocks
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:auth`, `skill:qa`
**Storyboard step:** 2a Go Pro, 6 Stats, 7 Leaderboard, 9 Profile, 9a Progress photos, 10 AI coach
**Build**
- Decided 2026-12-08: PENDING Ryan's OK: deleting a profile picture is allowed on any plan, so someone no longer on Pro can still take it down; upload stays Pro only. Built that way in migration 10020 (docs/changes/GYM-94-server2-db.md); one line to change if Ryan wants delete only while Pro.
- Changed by Ryan on the mockup walk of 2026-12-05: the Go Pro page opens with Monthly chosen, not Yearly. His words: "It should open on monthly." Words in quotation marks come from the notes of what he said aloud and may not be word for word. See the same note on GYM-75.
- Changed by Ryan on 2026-12-05, see GYM-146: The Free summary shows sets done, Save as a workout, Done, and Back to the workout. No note and no Share switch. Where this ticket says something different, GYM-146 wins.
- Changed by Ryan on 2026-12-05, see GYM-151: Lifts logged on Pro stay on the Leaderboard after you cancel. Lifts logged on Free stay hidden, then show once you pay for Pro again. Where this ticket says something different, GYM-151 wins.
- Changed by Ryan on 2026-12-05, see GYM-169: A Free user picks a new name, and that name with their number is taken, so the app gives them a new free number. Where this ticket says something different, GYM-169 wins.
- Asked for by Ryan on 2026-12-04 by voice: make the Pro subscription ten dollars. Stats and leaderboards are part of the Pro plan. Picture comparison and the profile picture are part of the Pro plan. Making a custom number extension for your username is part of the Pro plan. If someone paid for Pro and changed their ID and username, it stays, even if they go back to the Free plan. Make it a ticket so all of this can be followed up. He then chose: 10 dollars a month and 100 dollars a year; the profile picture is Pro only and goes back to the default on Free; and a returning Pro user gets their old profile picture back.
- This ticket settles the prices GYM-75 left open and the "advanced features" GYM-42 left open. Where GYM-42, GYM-75, GYM-03, GYM-11 or GYM-12 say something different about what is Free or Pro, this ticket wins.
- Prices: Monthly is 10 dollars a month. Yearly is 100 dollars a year. The Go Pro screen shows both, with Yearly marked as two months free.
- Free plan (with ads, GYM-42 and GYM-74): muscle groups, picking exercises, sets, reps and weight, every 3D model, and adding workouts.
- Pro plan, no ads, unlocks:
  - Stats (screen 6 and the stats sections elsewhere).
  - Leaderboards (screen 7 and 7a).
  - Progress photo comparison (screen 9a). Taking and keeping private photos stays as GYM-12 says; comparing them is Pro.
  - Uploading a profile picture.
  - Choosing a custom number on the end of the username (the #tag in `name#tag`).
  - The AI coach (screen 10).
- A Free user who opens a Pro feature sees a locked card that says what Pro adds, with a Go Pro button that opens the Go Pro screen. Nothing is half shown.
- After Finish workout (Ryan, 2026-12-04): a Free user sees a short summary with the number of sets done, Save as a workout and Done. The stats charts and the Leaderboard show under it as locked cards with Go Pro. A Pro user sees the full Stats page and then the Leaderboard, as GYM-76 and GYM-78 say. The detail is in docs/tickets/GYM-98/06-stats.md.
- Username number: every user gets a number assigned at first login. Choosing or changing the number needs Pro. A number chosen on Pro is kept for good: it stays when the user goes back to Free, and when they come back to Pro. This changes GYM-03 and GYM-11, where every new user picked their own number.
- Profile picture: uploading or changing it needs Pro. When a user goes back to Free, everyone sees the default picture (their initial). The uploaded picture is kept on file and is shown again as soon as they pay for Pro again; they do not upload it twice.
- Going back to Free never deletes data: logged workouts, stats history, photos and leaderboard entries are kept and come back with Pro.
**Function review** (each is checked before release, per GYM-80, and each function is tested 10 times)
- Go Pro screen shows 10 dollars monthly and 100 dollars yearly, and each plan can be bought.
- Each of the six Pro features is locked on Free and open on Pro.
- The locked card's Go Pro button opens the Go Pro screen from every Pro feature.
- Free user: number is assigned and cannot be changed. Pro user: number can be chosen if it is free for that name.
- Pro to Free: the chosen number stays, the profile picture shows the default, no data is lost.
- Free back to Pro: the old profile picture is shown again without a new upload, and stats, leaderboards and the coach open again.
- Free features (muscle groups, sets, reps, weight, 3D models, adding workouts) never show a lock.
- Finish workout on Free opens the short summary with the two locked cards; on Pro it opens the full Stats page.
**Acceptance**
- [ ] The prices are 10 dollars a month and 100 dollars a year everywhere they are shown.
- [ ] Stats, leaderboards, progress photo comparison, profile picture upload, the custom username number and the AI coach need Pro; everything in the Free list works without it.
- [ ] A username number chosen on Pro is unchanged after going back to Free.
- [ ] A profile picture shows the default on Free and returns by itself on Pro.
- [ ] All of the above hold on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-94.6 has passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-94.1 `skill:design` Go Pro screen with the two prices and the Pro list, and the locked card for each Pro feature, on all three sizes
- [ ] GYM-94.2 `skill:postgres` Plan and entitlement tables: which plan a user is on, the six Pro features, the kept username number and the kept profile picture
- [ ] GYM-94.3 `skill:expo-app` Lock and unlock each Pro feature from the user's plan, with the locked card and its Go Pro button
- [ ] GYM-94.4 `skill:expo-app` Username number: assigned on Free, chosen on Pro, kept for good; profile picture: upload on Pro, default on Free, restored on Pro
- [ ] GYM-94.5 `skill:auth` First-login flow assigns the number for Free users in place of the number picker (changes GYM-03.6 and GYM-11.1)
- [ ] GYM-94.6 `skill:qa` Follow-up validation: on phone, tablet and web, check every line of the function review 10 times, including Pro to Free and back to Pro

## GYM-111 New Free user: profile name, then Home, no ad on the very first sign-in
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:auth`, `skill:postgres`, `skill:qa`
**Storyboard step:** 1 Sign in
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a brand new person's whole first day is ad free: no video ad and no banner ads, even if they sign in again later that day. Both start the next day. After that it is one video ad per day (GYM-74).
- Asked for by Ryan: On 2026-12-04, by voice while driving, and confirmed on 2026-12-05 at the read back with pictures: a brand new Free user picks a profile name, then goes to Home, with no ad on the very first sign-in.
- This ticket records Ryan's final answer to open question 11 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screens: 1 Sign in, the first-login step (profile name), 2 Free plan ad, 3 Home.
- After Create account, or a first sign-in with Apple, Google, Facebook or the emailed link, the app shows the first-login step (GYM-97), then opens Home. The ad screen is not shown on that sign-in.
- Data: the server already records per account and day that the video ad was shown (GYM-74.1). When the first-login step is finished, the server writes that record for today for the new account, so the same rule that hides a second ad in one day also hides this one. No new table is needed. The profile row keeps the time the first-login step was finished, so it shows once only.
- The check runs on the server, in the same call that tells the app whether to show today's ad, so a second device follows the same answer.
- Text to change in GYM-97: take "whether the first-login step comes before or after the ad" out of the open questions, add a line "A brand new user: first-login step, then Home, no ad on the very first sign-in", and change to say the rule is for a returning user.
- Text to change in GYM-74: get the words "except a brand new account on its very first sign-in, which goes from the profile name step to Home".
- Answered on 2026-12-05, see the decision lines under Build. Was: does "no ad on the very first sign-in" cover the whole first day (the ad starts on day two), or only that one sign-in (a second sign-in the same day would show the ad)? The build line above assumes the whole first day. The read back on 2026-12-05 did not cover this.
- Answered on 2026-12-05, see the decision lines under Build. Was: do the banner ads on Home show on that first visit? Ryan's answer speaks only of the ad after sign-in.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of each screen is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- New account by email and password: profile name step, then Home, no ad screen. Repeat with Apple, Google, Facebook and the emailed sign-in link.
- The same account the next day: the ad shows once, then Home.
- A returning Free user who has not seen today's ad still sees it. A Pro user never sees it.
- Edge cases: the app is closed in the middle of the profile name step and opened again (the step shows again, still no ad); the new user signs in on a second device the same day; a sign-up just before midnight in the user's time zone, then an open just after; a new account made with an email that links to an old account (it is a returning user and sees the ad); the two test-only sign-in buttons still skip the ad.
- Layout: the first-login step has no mockup board yet, so its layout is checked against the design made for GYM-98.18.
**Function review** (each is checked before release, per GYM-80)
- A brand new Free account never sees the ad screen on its very first sign-in, by any sign-in method, on any device.
**Acceptance**
- [ ] A brand new Free user picks a profile name, then goes straight to Home, with no ad on the very first sign-in.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-111.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-111.1 skill:qa: Follow-up validation: on phone, tablet and web, make a new Free account by each sign-in method 10 times and confirm the order is profile name then Home with no ad, and that the ad shows from the next day.
- [ ] GYM-111.2 Function review: go through each function review line above and record the result.
---

## GYM-112 Go Pro from the ad, then leave without paying: Home, and today's ad counts as shown
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2 Free plan ad
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving, and confirmed on 2026-12-05 at the read back with pictures: if a Free user taps Go Pro on the ad and leaves without paying, they go to Home and today's ad counts as shown.
- This ticket records Ryan's final answer to open question 12 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screens: 2 Free plan ad ("Go Pro, no ads" button), 2a Go Pro ("Stay on Free" and the Home back button), 3 Home.
- Tapping "Go Pro, no ads" on the ad stops the countdown and opens the Go Pro page. The countdown does not run on behind the page.
- Leaving with Stay on Free or Back opens Home. The app does not go back to the ad, and the ad does not show again that day, on this device or another.
- Data: the server writes the per account and day "ad shown" record (GYM-74.1) through the same service call the ad screen uses when the countdown reaches 0. No new table.
- If the user pays, the account is Pro and the ad rules no longer apply (GYM-75).
- Text to change in GYM-74: add after "Tapping Go Pro on the ad and leaving without paying counts as today's ad shown." Text to change in GYM-82: add the same words to. The GYM-98 screen file for 2 Free plan ad moves this point from QUESTIONS to a build line.
- Open point: when is the record written, at the tap on "Go Pro, no ads" or when the user leaves the Go Pro page? It matters if the app is closed while the Go Pro page is open. Writing it at the tap is simpler and never shows the ad twice. The read back on 2026-12-05 did not cover this.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of the ad screen and Home is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- Tap Go Pro at 11 seconds left, at 6 and at 1, then Stay on Free: Home opens, no ad again that day. The same with Back.
- Sign out and in again the same day, and sign in on a second device: no ad. The next day the ad shows once.
- Edge cases: the app is closed while the Go Pro page is open, then opened again; a purchase is started, cancelled, then Stay on Free; a purchase fails, then Back; no connection at the moment of leaving (the record is sent when the connection returns and the ad is not shown twice); the countdown is not still running and does not open Home on top of the Go Pro page.
- A returning Free user who does not tap Go Pro still sees the full countdown and then Home.
**Function review** (each is checked before release, per GYM-80)
- After Go Pro is opened from the ad and left without paying, Home opens and today's ad is recorded as shown.
**Acceptance**
- [ ] If a Free user taps Go Pro on the ad and leaves without paying, Home opens and today's ad counts as shown.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-112.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-112.1 skill:qa: Follow-up validation: on phone, tablet and web, open Go Pro from the ad and leave without paying 10 times by each exit, and confirm Home opens and the ad does not return that day on any device.
- [ ] GYM-112.2 Function review: go through each function review line above and record the result.
---

## GYM-113 Go Pro page: Stay on Free and Back open Home, and the ad does not return that day
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving, and confirmed on 2026-12-05 at the read back with pictures: leaving Go Pro without paying opens Home, and today's ad counts as shown. One answer covers Q12 and Q13.
- This ticket records Ryan's final answer to open question 13 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- This is the Go Pro page half of the Q12 ticket. It is best merged into that ticket so the rule is written once.
- Screen 2a Go Pro: "Stay on Free" and the Home back button open 3 Home whichever way the user came in (the ad, a locked card, a Remove ads link, the menu).
- When the user came from the ad, the app never returns to the ad screen, and the countdown does not start again.
- Data and service call: the same "ad shown" record for the account and day as in the Q12 ticket (GYM-74.1). The Go Pro page adds no data of its own.
- When the user came from a locked card, a Remove ads link or the menu, leaving does not change the ad record.
- Text to change in GYM-75: "Stay on Free" and Back leave without buying and open Home; when the page was opened from the ad, today's ad counts as shown. The GYM-98 screen file for 2a Go Pro moves this point from QUESTIONS to a build line.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function is tested 10 times, and the layout of the Go Pro page is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule).
- From the ad: Stay on Free opens Home; the Home back button opens Home; neither returns to the ad; no ad again that day.
- From a locked card, a Remove ads link and the menu: both buttons open Home, and a Free user who has not yet seen today's ad still gets it by the normal rule.
- Edge cases: the phone's own back button or back swipe, and the browser back button on the web, do the same as the Home back button and never land on a running countdown; a cancelled or failed purchase followed by Stay on Free.
**Function review** (each is checked before release, per GYM-80)
- Every way out of the Go Pro page without paying opens Home, and from the ad it never brings the ad back that day.
**Acceptance**
- [ ] Back or Stay on Free on the Go Pro page opens Home, and today's ad counts as shown.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-113.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-113.1 skill:qa: Follow-up validation: on phone, tablet and web, leave the Go Pro page 10 times by each exit from each way in, and confirm Home opens and the ad rule holds.
- [ ] GYM-113.2 Function review: go through each function review line above and record the result.
---

## GYM-114 Restore purchases link on the Go Pro page
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Decided 2026-12-07: Restore purchases shows on the web too (kept).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Restore purchases link on the Go Pro page."
- This ticket records Ryan's final answer to open question 14 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 2a Go Pro, all three sizes: add a small text link "Restore purchases" under the "Go Pro with this plan" button. The spot under the button is the option Ryan was read; it is not on the mockup yet, so the design is added (GYM-98.18).
- Tapping it asks the App Store or Google Play for a Pro plan this person already paid for. The answer is checked on the server (GYM-42.3), not trusted from the device.
- If a paid plan is found: the account's plan row (the plan and entitlement tables in GYM-42.2 and GYM-94.2: plan, source store, renewal date) is updated, Pro turns on at once, ads stop, locked cards open, and a short message says Pro was restored.
- If none is found: the account stays on Free and a clear message says no purchase was found. Nothing is charged.
- While it is working the link shows a busy state and cannot be pressed twice.
- Ticket text to change: in docs/tickets/GYM-98/02a-go-pro.md, replace "Where the control sits is under QUESTIONS" with "It is a small link on the Go Pro page under Go Pro with this plan (Ryan, question 14)". Add one line to GYM-75 Build saying the same. Remove question 14 from the open questions list.
- Open point: Ryan did not say whether the link also shows on the web. The web has no store to restore from, and Pro already follows the account there (GYM-42). Hide it on the web or show it?
- Open point: Ryan did not say whether an account that is already Pro still sees the link (see Q16, which removes the buy button for Pro).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: the link is under the button at all three sizes and does not wrap badly or overlap; restore for a person who paid on iPhone turns Pro on with no second charge; the same on Android; restore for a person who never paid leaves Free with a clear message; restore with no connection shows a clear message and can be tried again; double tap starts only one restore; restore of a plan that has already run out leaves Free; restore when signed in to a different gymbro account than the one that bought (say what happens and that no two accounts end up Pro from one purchase); after a restore that works, ads are gone and locked cards open without signing in again.
**Function review** (each is checked before release, per GYM-80)
- Restore purchases sits under "Go Pro with this plan", turns Pro on only for a person who already paid, never charges, and shows a clear message when nothing is found.
**Acceptance**
- [ ] Restore purchases is a small link on the Go Pro page, under the Go Pro with this plan button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-114.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-114.1 skill:qa: Follow-up validation: on phone, tablet and web, press Restore purchases 10 times in each case (paid on iPhone, paid on Android, never paid, expired, offline) and confirm the result and the layout each time.
- [ ] GYM-114.2 Function review: go through each function review line above and record the result.
---

## GYM-116 Go Pro page for an account that is already Pro: plan and renewal date
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Decided 2026-12-07: the Pro view shows the plan and the Pro list, with no Free and Pro comparison (kept).
- Decided by Ryan on 2026-12-05 (open points walk): a Pro user's Go Pro page has a "Switch to Yearly" or "Switch to Monthly" button that opens the App Store, Google Play or web billing, where the change is made. The app never handles the money itself.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "A Pro user sees their plan and renewal date."
- This ticket records Ryan's final answer to open question 16 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 2a Go Pro, all three sizes: when the account is Pro, the page shows "You are on Pro", the plan (Monthly or Yearly) and the date it renews. The Yearly and Monthly choice, "Go Pro with this plan" and "Stay on Free" are not shown, so a second purchase cannot be made by mistake.
- The plan and date come from the account's plan row (GYM-75.1 and GYM-42.2: plan, renewal date, where it was bought), read from the server each time the page opens. No new field is needed for this answer.
- The date is shown in the user's own time zone and date style.
- If the plan has been cancelled and is running out, the page shows the end date and days left in place of the renewal date (Q17).
- Way in: the Pro line in the menu opens this page (Ryan's answer to question 90). Back to Home stays.
- Ticket text to change: add this as a Build line and an Acceptance line in GYM-75; in docs/tickets/GYM-98/02a-go-pro.md and function review, replace "under QUESTIONS" and "what Ryan picks" with this answer, and correct "none of the Free ones exist" to say the menu Pro line is the way in. Remove question 16 from the open questions list.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan did not say whether the Pro view lets a Monthly user switch to Yearly (or back). Until he does, no switch is built.
- Open point: does the Pro view keep the Free and Pro side by side list, or show only the plan and date?
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: a Pro monthly account sees Monthly and the right date; a Pro yearly account sees Yearly and the right date; no buy button, plan choice or Stay on Free shows for Pro; a Free account still sees the normal page; straight after a purchase the page (if reopened) shows the Pro view without a new sign-in; the date is right across time zones and on the renewal day itself; a plan bought on iPhone shows the same plan and date on Android and the web; a cancelled plan shows the end date, not a renewal date; a lapsed plan shows the Free page again; offline shows the last known plan or a clear message, never a buy button for a Pro user.
**Function review** (each is checked before release, per GYM-80)
- A Pro account on the Go Pro page sees its plan and renewal date read from the server, and is never offered a second purchase.
**Acceptance**
- [ ] A Pro user who opens the Go Pro page sees their plan, Monthly or Yearly, and the date it renews, with no buy button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-116.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-116.1 skill:qa: Follow-up validation: on phone, tablet and web, open the Go Pro page 10 times each as Free, Pro monthly, Pro yearly and cancelled Pro, and confirm the plan, the date and that no buy button shows for Pro.
- [ ] GYM-116.2 Function review: go through each function review line above and record the result.
---

## GYM-117 Cancelled Pro runs to the end of the paid period, with the end date and days left shown
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro
**Build**
- Decided 2026-12-08: keep Pro until the end of the paid period on cancel (the decision of 2026-12-05, kept); built into the RevenueCat billing and its tests (GYM-42.3, docs/changes/GYM-42.3-server2-billing.md).
- Decided by Ryan on 2026-12-05 (open points walk): the "Pro ends on ... days left" line shows on the Go Pro page Pro view, next to Manage subscription on Profile, and on a card on Home. The Home card is its own ticket, GYM-199, and shows only in the last 14 days. The Go Pro page and Profile show the line the whole time.
- Decided by Ryan on 2026-12-05 (open points walk): before a cancelled Pro ends, the app sends an email and a phone notification 30, 14 and 3 days before the end. This is its own ticket, GYM-200.
- Decided by Ryan on 2026-12-05 (open points walk): when a renewal payment fails, Pro turns off right away and comes back as soon as the payment goes through. Nothing is deleted. The app says why: "Your payment did not go through," with a button that opens the store. The builder must check the App Store and Google Play settings for failed payments so the store and the app agree.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: "Pro stops at the end of the paid period, and the app tells the user when it is ending and how many days are left."
- This ticket records Ryan's final answer to open question 17 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- After a cancel in the App Store, Google Play or on the web, the account stays Pro until the end of the month or year already paid for. Every Pro feature stays open and ads stay off until then.
- Data: the plan row (GYM-42.2, GYM-75.1, GYM-94.2) needs two more things next to the renewal date: whether the plan will renew (yes or no) and the date and time Pro ends. A Rust service takes the store and web billing notices and keeps these up to date; the device is never trusted for them (GYM-42.3).
- While a plan is cancelled and not yet ended, the app shows a plain line such as "Pro ends on 14 January. 9 days left." It shows on the Go Pro page Pro view (Q16) and next to the Manage subscription button in Profile (Q15).
- Days left is counted in the user's time zone. On the last day it reads "Pro ends today".
- At the end time the server sets the account to Free: ads come back, the six Pro features show locked cards, the profile picture shows the default, the chosen username number stays, and no data is deleted (all as GYM-94 says).
- If the user turns renewal back on before the end, the notice goes away and the renewal date shows again.
- Ticket text to change: add "will renew" and "end date" to GYM-75.1 and GYM-42.2; add a Build line to GYM-94 next to "Going back to Free never deletes data"; in docs/tickets/GYM-98/02a-go-pro.md and function review, replace "at the time Ryan picks" with "at the end of the paid period, with the end date and days left shown (Ryan, question 17)". Remove question 17 from the open questions list.
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan said the app tells the user, but not where. The two places above are a proposal. Should it also show on Home or in the menu Pro line?
- Answered on 2026-12-05, see the decision lines under Build. Was: does the notice show for the whole remaining period, or only in the last days (and how many)?
- Answered on 2026-12-05, see the decision lines under Build. Was: should the app also send a phone notification or an email before Pro ends? Ryan did not ask for one, so none is built.
- Answered on 2026-12-05, see the decision lines under Build. Was: a failed renewal payment (card declined) is a different case from a cancel. The stores give a grace time. What the app shows then is not decided.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, and the layout checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Checks: cancel a monthly test plan and confirm Pro still works the same minute, the next day and on the last day; the same for a yearly plan; the notice shows the right end date and the right days left at 30 days, 9 days, 1 day and 0 days ("ends today"); days left is right across a time zone change and at midnight; at the end time the account is Free on every signed-in device without a new sign-in; after the end, ads are back, locked cards show, the picture is the default, the number is kept and no workouts, stats, photos or leaderboard entries are lost; turning renewal back on removes the notice; a plan cancelled on iPhone shows the same notice on Android and the web; an account that never cancelled never sees the notice; offline shows the last known end date and does not cut Pro off early; the notice line fits on one or two lines at all three sizes.
**Function review** (each is checked before release, per GYM-80)
- Cancelled Pro keeps working to the end of the paid period, the app shows the true end date and days left, and the account turns Free at that time with nothing deleted.
**Acceptance**
- [ ] After cancelling, Pro runs to the end of the paid period, and the app shows the end date and how many days are left.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-117.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-117.1 skill:qa: Follow-up validation: on phone, tablet and web, cancel test monthly and yearly plans and check 10 times each that Pro lasts to the end date, the end date and days left are right, and the account turns Free on time with no data lost.
- [ ] GYM-117.2 Function review: go through each function review line above and record the result.
---

## GYM-121 Home: the Last session card is a locked card with Go Pro on the Free plan
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving: "The Last session card on Home is a locked card with Go Pro on the Free plan." Confirmed on 2026-12-05 at the read back with pictures: locked with Go Pro, no numbers.
- This ticket records Ryan's final answer to open question 21 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 3 Home, the Last session card and its See stats link.
- Pro user: the card shows the numbers of the last finished workout (sets, weight moved, the change from the time before) and See stats opens Stats (screen 6), as the mockup shows.
- Free user: in the same place, the standard locked card from GYM-94. It says what Pro adds and has a Go Pro button that opens the Go Pro screen (2a). No sets, weight or change numbers are shown, and there is no See stats link.
- The app picks the card from the user's plan (GYM-94.3). On Free the numbers are not fetched at all, so nothing can leak through the service call.
- When the plan changes (buying Pro, or Pro ending at the end of the paid period) the card switches the next time Home is shown, with no sign out needed.
- Data: nothing new is stored. It reads the user's plan and, on Pro only, the last finished session from `workout_sessions`.
- Ticket text to change: add a Last session card line and a See stats line to docs/tickets/GYM-98/03-home.md, add "the Last session card on Home" to the Pro list wording in GYM-94, and reword the GYM-05 item in the GYM-99 clean-up list.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function 10 times, per GYM-100: Free account opens Home and sees the locked card with no numbers; Go Pro on the card opens the Go Pro screen; Pro account sees the numbers; See stats opens Stats.
- Check the Free response from the service 10 times: it holds no session numbers.
- Buy Pro from the card, return to Home: the numbers show. Let Pro end: the locked card is back and the old numbers are not shown.
- Edge cases: a Free user with no finished workout; a Pro user with no finished workout (see the open point); offline on Free and on Pro; a workout in progress on Home (GYM-92) with the card below it.
- Layout checked 10 times at phone, tablet and desktop: the locked card fills the same space as the Pro card, nothing is cut off, and the Go Pro button is fully tappable.
**Function review** (each is checked before release, per GYM-80)
- A Free user never sees last session numbers on Home, the Go Pro button opens the Go Pro screen, and a Pro user sees the numbers and See stats opens Stats.
- Open point: Ryan has not said what a Pro user with no finished workout sees in this place (GYM-05 says a friendly empty state for a new user), or whether a brand new Free user sees the locked card or nothing.
**Acceptance**
- [ ] On the Free plan the Last session card on Home is a locked card with a Go Pro button, with no numbers.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-121.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-121.1 skill:qa: Follow-up validation: on phone, tablet and web, open Home as Free and as Pro 10 times each and confirm Free sees only the locked card with Go Pro and Pro sees the numbers and See stats.
- [ ] GYM-121.2 Function review: go through each function review line above and record the result.
---

## GYM-132 Leaderboard "Pick an exercise": search box and list only
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 4a Search all exercises
**Build**
- Decided 2026-12-07: picker order: the current pick, then starred, then recent, then A to Z, with no headings.
- Asked for by Ryan: "The Leaderboard exercise picker is a search box and a list only." (answered by voice, 2026-12-04 or 2026-12-05). One answer for question 33 and question 95. It matches the Leaderboard mockup.
- This ticket records Ryan's final answer to open question 33, 95 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the "Pick an exercise" button under Compare on. It opens a sheet from the bottom on phone and a centered pop-up on tablet and desktop.
- The sheet holds three things only: a Close button, a search box labelled "Search exercises", and one scrolling list of the whole exercise library.
- There are no body-area chips and no Muscle groups drop-down.
- Typing narrows the list by exercise name as the user types. If nothing matches, the sheet says so.
- Tapping an exercise closes the sheet, adds that exercise as a Compare on button, selects it and re-ranks the list (GYM-68). Close changes nothing.
- Data and service: the same library search call as GYM-70.1, sent with no muscle group filter. Nothing new is stored. The chosen exercise is kept while the app is open, as GYM-68 says.
- The sheet covers the navigation while it is open (see the ticket for questions 31, 54 and 55).
- Ticket text to change: GYM-21 drops "body-area chips to narrow it". GYM-70 becomes "The Leaderboard keeps its own "Pick an exercise" sheet (GYM-68), which is a search box and a list only, with no muscle group filter." Add a dated line to decisions.md that replaces the chips part of.
- Open point: the order of the list. GYM-21 puts starred first, then recent, then A to Z, with the current pick check-marked. Ryan's answer does not say whether those headings stay or the list is plain A to Z. This draft keeps the order from GYM-21 until he says.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Open the picker 10 times on phone, tablet and web: only Close, the search box and the list show. No chips and no drop-down.
- Type a full name, a part of a name, capitals and small letters, and a word with no match, 10 times: the list narrows correctly and the no match message shows.
- Pick an exercise 10 times: the sheet closes, a selected Compare on button appears and the ranks change. Friends or World, the time range and the weight classes are unchanged.
- Close without picking 10 times: nothing changes on the Leaderboard.
- Edge cases: clear the search box (the whole library returns), scroll to the end of a library of about 2,900 exercises, pick the exercise that is already selected, pick one that is already a starred button (no second button), search on a slow connection and with no connection, a very long exercise name.
- Formatting checked 10 times at phone, tablet and desktop sizes: sheet on phone, centered pop-up on tablet and desktop, the search box stays in view while the list scrolls, and the phone keyboard does not cover the results.
**Function review** (each is checked before release, per GYM-80)
- The picker has no chips and no drop-down, search finds any exercise in the library, a pick becomes the selected Compare on button, and GYM-21 and GYM-70 no longer disagree with GYM-68.
**Acceptance**
- [ ] The Leaderboard exercise picker is only a search box and a list, with no chips and no muscle group drop-down. Correct?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-132.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-132.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times that the Leaderboard picker shows only a search box and a list, that search narrows it, and that a pick re-ranks the Leaderboard.
- [ ] GYM-132.2 Function review: go through each function review line above and record the result.
---

## GYM-133 Ask the coach opens with "About (exercise name): " in the message box
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): Ask the coach starts the message with "About (exercise name): ".
- This ticket records Ryan's final answer to open question 34 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, the link "Ask the coach about this exercise" under Sets and reps, on every exercise, at phone, tablet and web.
- A tap opens screen 10 AI coach and passes the name of the exercise on screen.
- The "Message the AI coach" box is filled with "About (exercise name): ", for example "About Gorilla row: ". The cursor sits after the space. Nothing is sent until the user presses Send or Enter.
- The text is only a starting point. The user can change it or delete it.
- If the user presses Send with only the filled text and no question, it is treated as an empty message and is not sent (GYM-79 rule for empty messages).
- No new table or field. The sent message is saved in `CoachMessage` like any other. No new service call.
- A Free user still sees the locked card with Go Pro and no filled box (GYM-94).
- Ticket text to change: add this behaviour to GYM-19 (storyboard line) and GYM-79 (Message box line), and move the point out of QUESTIONS in docs/tickets/GYM-98/05-workout.md.
- Open point: if the message box already holds a draft the user has not sent, does the filled text replace it or go in front of it? Ryan has not said.
- Open point: GYM-79 says the name is "AI coach" everywhere. The link reads "Ask the coach about this exercise" in the mockup. Ryan has not said whether the label changes.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Tap the link 10 times on each of the four demo exercises. Each time the box holds "About (that exercise's name): " with the right name and the cursor at the end.
- Switch exercise with Next, Previous and Picked for today, then tap. The name matches the exercise on screen, 10 times.
- Type a question after the filled text and Send. The whole message shows in the chat and the box clears, 10 times.
- Edge cases: a long exercise name, a name with a hyphen or brackets, pressing Send with only the filled text, a Free user (locked card), no reception (draft kept, GYM-19), and coming back with Resume to the same exercise with every checked set kept.
- Layout checked 10 times at phone, tablet and desktop: the filled text is fully visible and the box is not cut off.
**Function review** (each is checked before release, per GYM-80)
- The link opens the AI coach with the right exercise name filled in, sends nothing until the user does, and shows the locked card to a Free user.
**Acceptance**
- [ ] Ask the coach opens the AI coach with "About" and the exercise name already typed, and you finish the question.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-133.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-133.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm Ask the coach fills "About (exercise name): " for every exercise, sends nothing by itself, and passes each check 10 times.
- [ ] GYM-133.2 Function review: go through each function review line above and record the result.
---

## GYM-135 Any user can add a YouTube link, and it shows after the app team approves it
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a person sees their own link as "Waiting for review" and gets a notice inside the app when it is approved or turned down.
- Decided by Ryan on 2026-12-05 (open points walk): up to 5 links waiting at a time per person. The same video added twice to one exercise is refused with a message. Free and Pro users can both add links.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): Any user can add a YouTube link, shown after the app team approves it.
- This ticket records Ryan's final answer to open question 36 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, section Watch it done, the "Add a YouTube link" box and Add button. Every signed-in user sees it, at phone, tablet and web.
- Add with a real YouTube link saves it and shows "Link added. It shows here after a quick review." The box clears. An empty box and a link that is not YouTube give the messages already in the GYM-98 screen 5 file.
- Data: one row in `exercise_youtube_videos` (GYM-40.1) with the exercise, link, YouTube video id, added by (the user) and status `pending`. Row-level security lets a user insert only as themselves and never set the status.
- Only rows with status `approved` are shown in Watch it done, to everyone. A pending link is not shown on the exercise.
- The app team sees pending links in the admin list per exercise (GYM-40) and can approve or reject each one. Approving makes it show, with the GYM-40 match rating rules still applied.
- Ticket text to change: GYM-40, "Ryan can add a video himself" becomes "any user can add a YouTube link, and it shows after the app team approves it". GYM-26 gets a line that a YouTube link waits for approval. Move the point out of QUESTIONS in docs/tickets/GYM-98/05-workout.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: is the user told when their link is approved or rejected? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: can the person who added a link see it as "waiting for review" before it is approved? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: is there a limit on how many links one user can add, and what happens when the same video is added twice? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: is adding a link for Free and Pro users alike? "Any user" suggests yes. Confirm.
- Open point: GYM-26 also lets users upload their own video. Ryan's answer covers YouTube links only, so uploads are left as GYM-26 says.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Add a real YouTube link 10 times with a normal account. Each time the message shows, the box clears, a pending row is saved with the right user and exercise, and the video does not show in Watch it done.
- Approve as the app team 10 times. Each time the video then shows for a second account on that exercise only. Reject 10 times, and it never shows.
- Empty box and a link that is not YouTube, 10 times each: the right message, nothing saved.
- Edge cases: short youtu.be links, links with a time stamp or playlist, Shorts links, the same video added twice, a link added on one exercise not showing on another, a user trying to set the status themselves (refused by the database), no reception, and a Free user.
- Layout checked 10 times at phone, tablet and desktop: the box, the Add button and the message fit and are not cut off.
**Function review** (each is checked before release, per GYM-80)
- Every user can add a YouTube link, a pending link is never shown, an approved link shows to everyone on that exercise, and only the app team can approve.
**Acceptance**
- [ ] Any user can add a YouTube link, and it only shows on the exercise after the app team approves it.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-135.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-135.1 skill:qa: Follow-up validation: with a normal account and an app team account on phone, tablet and web, confirm any user can add a link, it stays hidden until approved, and each check passes 10 times.
- [ ] GYM-135.2 Function review: go through each function review line above and record the result.
---

## GYM-136 A reply to a comment notifies the person who wrote it
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 5 Workout
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): reply notices go inside the app and to the phone, can be switched off on Profile like the other notices, and are not sent when a person replies to their own comment.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): A reply notifies the person.
- This ticket records Ryan's final answer to open question 37 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 5 Workout, Comments, the Reply button on a comment. Reply still puts the commenter's name and number in the "Add a public comment" box (GYM-98 screen 5 file).
- The app remembers which comment Reply was tapped on. When the user presses Post comment, the new `ExerciseComment` row is saved with `parent_comment_id` set to that comment.
- On insert of a comment with a `parent_comment_id`, the database adds one `Notification` row for the author of the parent comment: type `comment_reply`, link to that exercise's comments. This is done on the server (a trigger or an edge function), not in the app.
- The person sees the notification, and a tap opens that exercise at the reply.
- One reply makes one notification, including a reply written offline that posts later (GYM-63).
- Ticket text to change: GYM-15 gain "a reply from any user also notifies the person replied to". Add a function review line to docs/tickets/GYM-98/05-workout.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: is it a push notification on the phone, a notice inside the app, or both? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: can the user switch reply notifications off, like the ones in GYM-20? Ryan has not said.
- Open point: is a person told when they reply to their own comment? Suggested no, but Ryan has not said.
- Open point: if the user deletes the @name from the box before posting, is it still a reply? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- With two accounts, account B replies to account A's comment 10 times. Each time A gets exactly one notification and it opens the right exercise and reply.
- A normal comment with no Reply tap, 10 times: nobody is notified.
- App team reply, 10 times: the commenter is still notified, as GYM-15 says.
- Edge cases: a reply written with no reception (one notification when it posts, no duplicates), a reply to a comment that was deleted before the reply posts, a reply to your own comment, two people replying at the same moment, a reply that is edited or deleted afterwards, and a reply on one exercise not notifying about another.
- Layout checked 10 times at phone, tablet and desktop: the notification and the reply both read clearly and are not cut off.
**Function review** (each is checked before release, per GYM-80)
- Every reply to a comment sends exactly one notification to the author of that comment, and it opens the right exercise.
**Acceptance**
- [ ] When someone replies to a comment, the person who wrote that comment gets a notification.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-136.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-136.1 skill:qa: Follow-up validation: with two accounts on phone, tablet and web, confirm a reply sends one notification to the right person and a plain comment sends none, each passing 10 times.
- [ ] GYM-136.2 Function review: go through each function review line above and record the result.
---

## GYM-145 Free summary: Done opens the Leaderboard with its locked card
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided 2026-12-07: the Free Done button on the short summary reads "Done".
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): after paying from the locked Leaderboard card, the full Leaderboard opens (see GYM-75). The card heading is "Unlock with Pro to see the Leaderboard".
- Decided by Ryan on 2026-12-05 (open points walk): a Free user's finish summary shows weight moved, sets done and time, with Save as a workout above Done. Done opens the Leaderboard, which shows its locked card, "Unlock with Pro to see the Leaderboard", with Go Pro. A Done button there goes to Home. No AI critique button. This keeps Ryan's earlier decision that Done on the Free summary goes to the Leaderboard.
- Asked for by Ryan: On 2026-12-05 (spoken) he confirmed: Done on the Free summary goes to the Leaderboard with its locked card ("locked card"). He was told this means Free users end every workout on a locked screen, and he confirmed it. This replaces his first lean, Home.
- This ticket records Ryan's final answer to open question 46 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6, the short summary a Free user sees after Finish workout. Control: the Done button.
- A tap on Done opens screen 7 Leaderboard. A Free user sees only the locked card and Go Pro there, with no ranks and no numbers (Q51, GYM-94). It never opens Home.
- This is on purpose: a Free user ends every workout on the locked Leaderboard. Do not change it to Home during the build.
- The checked sets are already saved before Done is pressed. Done saves nothing new on Free, because the note and Share switch are not on the Free summary (Q47).
- Data: none new. Reads the user's plan from the plan and entitlement tables in GYM-94.2. No service call beyond the plan check.
- Ticket text to change: GYM-94, add "Done opens the Leaderboard, which shows its locked card". GYM-73 and GYM-76, add that Done opens the Leaderboard on Free too. GYM-98 Stats file, move the question into a build line and reword the note that says "a plain Done".
- Answered on 2026-12-05, see the decision lines under Build. Was: what the Free user sees on the locked Leaderboard to close out the workout. GYM-78 gives Pro a floating Finish (goes Home), Ask AI for a critique and a back button to Stats. Ryan has not said which of these a Free user gets. The AI coach is Pro.
- Open point: the wording on the button for Free. GYM-73 says "Done: see how you compare"; the Free summary says "Done". Ryan has not chosen.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: Free account, finish a workout from each of the three Finish buttons, press Done, and check the Leaderboard page opens with the locked card and no ranks or numbers.
- Check it never opens Home, 10 times.
- Edge cases: Go Pro on the locked card opens the Go Pro page; a user who pays for Pro from there then sees the full Leaderboard; a Pro user still gets the full Stats page and the full Leaderboard; a user whose Pro ended today gets the Free path; double tap on Done opens the Leaderboard once; Done pressed offline; the bottom bar still works on the locked page; the workout does not show as in progress afterward once it is closed out (depends on the first open point).
- Layout checked 10 times at phone, tablet and computer sizes for the summary and for the locked Leaderboard card.
**Function review** (each is checked before release, per GYM-80)
- Done on the Free summary opens the Leaderboard with its locked card every time, and shows no ranks or numbers.
**Acceptance**
- [ ] On the Free plan, Done on the workout summary opens the Leaderboard page showing its locked card, not Home.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-145.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-145.1 skill:qa: Follow-up validation: on phone, tablet and web, finish a workout on a Free account 10 times, press Done, and confirm the Leaderboard opens with only its locked card, never Home.
- [ ] GYM-145.2 Function review: go through each function review line above and record the result.
---

## GYM-146 Free summary: add Back to the workout
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 6 Stats
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): Save as a workout sits above Done on the Free summary (see GYM-145).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "The Free summary also keeps Back to the workout." He did not choose the option that also kept the note and the Share switch.
- This ticket records Ryan's final answer to open question 47 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 6, the short summary a Free user sees after Finish workout. Add a Back to the workout button. The summary then has: number of sets done, Save as a workout, Back to the workout, Done, and the two locked cards.
- A tap returns to 5 Workout on the exercise the user was on, with every checked set, weight and rep kept, the same as on Pro (GYM-52, GYM-76).
- Finish pressed again opens the Free summary again with the updated number of sets done.
- The note box and the Share to friends' activity switch are not on the Free summary.
- Data: no new table or field. The workout session is opened again the same way as on Pro (the `WorkoutSession` row is the same row, not a new one).
- Ticket text to change: GYM-94, list "Back to the workout" in the summary. GYM-98 Stats file, add it to the Free summary build line and function review. GYM-98.18, the design of the Free finish summary shows the button at all three sizes.
- Answered on 2026-12-05, see the decision lines under Build. Was: where the button sits on the Free summary (above or below Done). To settle on the wire diagram.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: Free account, finish a workout, press Back to the workout, and check the same exercise opens with every set, weight and rep as left.
- Check that after going back, adding or unchecking a set and pressing Finish again, the summary shows the new number of sets done, 10 times.
- Edge cases: Finish pressed by mistake with zero sets checked; back and Finish repeated three times in a row; back after Save as a workout was pressed; back from each of the three Finish buttons; back while offline; the app closed on the summary and opened again; no second workout session is created; no note box and no Share switch show on Free; the Pro finish-up card is unchanged.
- Layout checked 10 times at phone, tablet and computer sizes, with all three buttons and both locked cards visible and nothing covered by the bottom bar.
**Function review** (each is checked before release, per GYM-80)
- Back to the workout on the Free summary returns to the same workout with every logged set kept, and the summary has no note or Share switch.
**Acceptance**
- [ ] The Free summary shows sets done, Save as a workout, Done, and Back to the workout. No note and no Share switch.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-146.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-146.1 skill:qa: Follow-up validation: on phone, tablet and web, press Back to the workout on the Free summary 10 times and confirm the same workout continues with nothing lost and can be finished again.
- [ ] GYM-146.2 Function review: go through each function review line above and record the result.
---

## GYM-168 Disconnect Facebook keeps friends already added
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): friend requests sent from a Facebook suggestion and not yet accepted stay pending after the person disconnects (default, told to Ryan).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 71: friends added from Facebook stay friends after disconnect. The words heard were "yeah, one" inside an unrelated remark, so this is marked CHECK and must be confirmed.
- This ticket records Ryan's final answer to open question 71 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Sign-in card, Disconnect Facebook button.
- Disconnect removes the Facebook sign-in and the Facebook "People you may know" list, as GYM-98 (09-profile.md) already says. It does not touch the friends list.
- Friendships are rows in the friends table in Postgres (GYM-20). A friendship row does not depend on the Facebook link, so the disconnect call deletes no friendship rows and no accepted or pending requests.
- The disconnect service call (Supabase Auth unlink, GYM-66.5) removes only the Facebook identity and the stored Facebook friend suggestions for this user.
- Ticket text to change: add one line to GYM-66 and to docs/tickets/GYM-98/09-profile.md (after): "Friends already added from Facebook suggestions stay friends after Disconnect Facebook."
- Answered on 2026-12-05, see the decision lines under Build. Was: friend requests sent from a Facebook suggestion and not yet accepted when the user disconnects. Ryan has not said whether they stay pending or are withdrawn.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile and Social layouts are checked 10 times at phone, tablet and desktop sizes.
- Add 3 friends from Facebook suggestions, disconnect Facebook, and confirm all 3 are still in the friends list on Social, 10 times.
- Confirm the friend on the other side still sees the user as a friend after the disconnect.
- Confirm Friends' activity, challenges and leaderboard rows with those friends still show.
- Confirm the Facebook "People you may know" list is gone after disconnect.
- Edge cases: a user with Facebook friends and non Facebook friends (both kinds stay); a user with zero friends; disconnect, sign out and sign in again by email (friends still there); reconnect Facebook later (no duplicate friendships, already added friends are not suggested again); disconnect while offline (clear error, nothing lost).
**Function review** (each is checked before release, per GYM-80)
- Disconnect Facebook removes the Facebook sign-in and the suggestions list only, and every friend added before the disconnect is still a friend for both people.
**Acceptance**
- [ ] After you disconnect Facebook, friends you already added from Facebook stay your friends in gymbro. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-168.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-168.1 skill:qa: Follow-up validation: on phone, tablet and web, disconnect Facebook 10 times with friends added from Facebook and confirm every friendship stays on both sides and the suggestions list is gone.
- [ ] GYM-168.2 Function review: go through each function review line above and record the result.
---

## GYM-169 Free user renames into a taken name and number: the app gives a new number
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): defaults told to Ryan: a Free person who chose a number on Pro and later hits a name clash gets a new number from the app; if all 9999 numbers are taken for a name, the name is refused.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 72: when a Free user's new name with their number is taken, the app gives them a new free number.
- This ticket records Ryan's final answer to open question 72 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Profile name box and its Save button, Free plan.
- On Save the server checks the pair (new profile_name, current tag_number) in the `User` table, ignoring capitals. If it is free, the name is saved with the same number.
- If the pair is taken, the server picks a random number from 1 to 9999 that is free for that name, saves the name and the new number together in one transaction, and returns the new pair. The unique index on (profile_name, tag_number) stays the final guard, with a retry if two people land on the same pair at the same moment.
- The page then shows the new full name with its number at the top and in the "is yours" line, with a short message that the number changed because the old one was taken for that name.
- Service call: extend the availability and save RPC from GYM-11.6 with this "assign a new free number on clash" path for Free users.
- Ticket text to change: GYM-66, add "For a Free user, a taken name and number is not refused: the name is saved and the app gives a new free number." GYM-94, change to "Free user: number is assigned and the user cannot change it. The app gives a new one only when a name change makes the pair taken." Add the same line to docs/tickets/GYM-98/09-profile.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: a Free user who chose their number while on Pro. The EXTRA answer says a chosen number stays with that person for good. Ryan has not said whether this person gets a new number on a clash or is told to pick another name.
- Open point: whether the user is shown the new number and asked to confirm before the name is saved, or it is saved straight away with a message after.
- Answered on 2026-12-05, see the decision lines under Build. Was: what happens if all 9999 numbers are taken for that name (most likely the name is refused).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile layout with the new number message is checked 10 times at phone, tablet and desktop sizes.
- Free user A is Sam#42. User B is Alex#42. A renames to Alex: the save works, A gets a new number that is not 42 and is free for Alex, 10 times.
- A renames to a name where the pair is free: the number does not change.
- The clash check ignores capitals (alex#42 clashes with Alex#42).
- The new name and number show on Profile, the menu, the account chip, comments and leaderboard rows, and are still there after a restart.
- Edge cases: two Free users rename to the same name at the same moment (both saved, different numbers); the name has only one number left free; rename while offline (clear error, nothing half saved); a blocked or reserved name is still refused; a Pro user with a clash still sees "is taken. Pick another number." and nothing is saved; friends still find the user by the new name and number; the old pair becomes free again for others.
**Function review** (each is checked before release, per GYM-80)
- A Free user's name change never fails because of the number: on a clash the name is saved with a new free number, and the new pair is unique.
**Acceptance**
- [ ] A Free user picks a new name, and that name with their number is taken, so the app gives them a new free number.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-169.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-169.1 skill:qa: Follow-up validation: on phone, tablet and web, rename a Free user into a taken name and number 10 times and confirm the name saves with a new free number every time, and that a Pro user is still refused.
- [ ] GYM-169.2 Function review: go through each function review line above and record the result.
---

## GYM-186 Menu: the "New" tag on AI coach goes away after the first open
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answer to question 89): the "New" tag on the AI coach line goes away after the user opens the AI coach once.
- This ticket records Ryan's final answer to open question 89 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu on phone and tablet, the AI coach line. The computer side menu has no tag (GYM-98, 13-menu.md).
- The tag shows until this user has opened the AI coach screen (screen 10) one time, by any route: the menu line, the bottom bar, the tablet rail, or Ask AI after a workout. After that it never shows again for that user.
- Data: one field per user in Postgres, for example `ai_coach_first_opened_at` on the user's profile row, empty until the first open. The tag shows while it is empty. Kept on the account, so the tag stays gone on a second device and after signing in again.
- Service: the app sets the field once, the first time the AI coach screen opens. Later opens change nothing.
- Ticket text to change: in docs/tickets/GYM-98/13-menu.md, replace "When the tag goes away is under QUESTIONS." with "The tag goes away after the user opens the AI coach once", and change the function review line "shows and goes away by the rule Ryan picks" the same way.
- Open point: the AI coach is a Pro feature (GYM-94). A Free user who taps the line sees the locked card, not the coach. Ryan has not said whether that counts as opening the AI coach once, or whether the tag stays until the real coach opens on Pro.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- New account: the tag shows on the menu at phone and tablet sizes. Open the AI coach once, go back to the menu: the tag is gone. 10 fresh accounts per size.
- The tag is gone whichever way the coach was first opened: menu line, bottom bar, tablet rail, Ask AI after a workout.
- Edge cases: opening the menu many times without opening the coach (the tag stays); sign out and back in (stays gone); a second device (stays gone); opening the coach with no connection, then reconnecting (the tag goes once the open is recorded); a Free user who sees the locked card (per the open point); the computer side menu never shows the tag.
- Layout: the tag sits on the right of the line and does not push or wrap the "AI coach" label at phone or tablet size, and the line looks right with the tag gone.
**Function review** (each is checked before release, per GYM-80)
- The "New" tag shows on the AI coach menu line until the user has opened the AI coach once, then stays gone for that account.
**Acceptance**
- [ ] The "New" tag on the AI coach menu line goes away once the user has opened the AI coach one time.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-186.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-186.1 skill:qa: Follow-up validation: on phone, tablet and web, with 10 new accounts, confirm the "New" tag shows before the first open of the AI coach and never after, on any device.
- [ ] GYM-186.2 Function review: go through each function review line above and record the result.
---

## GYM-187 Menu: a Pro user sees their plan on the full line where Free users see Go Pro
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Decided 2026-12-07: the Pro plan line in the Menu reads "Pro, monthly" or "Pro, yearly" (commit ad9de44, GYM-02).
- Decided by Ryan on 2026-12-05 (open points walk): the computer side menu gets the Go Pro (or plan) line first in the list under the gymbro name.
- Asked for by Ryan: On 2026-12-05, about the Go Pro line (question 91, his last word on it): "No, actually, it should be a full line. It would be more definitive and easier for the user to see." Recorded with it: for a Pro user that line shows their plan and opens the Go Pro page. His earlier answer the same day, a small button in "the upper right hand corner" of the header, is replaced and must not be built.
- This ticket records Ryan's final answer to open question 90 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu, at phone, tablet and computer sizes (the Go Pro line is on all three, GYM-98 13-menu.md).
- The line is a full line across the menu, the first line under the header (the identity header on phone and tablet, GYM-95). It is not a corner button and it is not inside the header.
- Free account: the line reads Go Pro and opens the Go Pro page (2a), as already written.
- Pro account: the same full line, in the same place, shows the plan, Pro, and opens the Go Pro page (2a).
- Data: the account's plan, stored by GYM-75.1 (Free, Pro monthly, Pro yearly, and when it renews) and the plan tables in GYM-94.2. No new field. The line switches as soon as the plan changes, with no sign out.
- On the Go Pro page a Pro user sees their plan and renewal date and no buy button (question 16, confirmed 2026-12-05).
- Ticket text to change: in docs/tickets/GYM-98/13-menu.md, add "The Go Pro line is a full line, the first line under the header. Pro accounts see the same line showing their plan (Pro), and it opens the Go Pro page." In docs/tickets/GYM-98/02a-go-pro.md, replace the text with "An already-Pro user reaches this page from the plan line in the menu, and sees their plan and renewal date with no buy button." GYM-95 gains the Go Pro line and the plan line as the first entry in its list of menu lines.
- Open point: the exact words on the line are not decided (for example "Pro", "Your plan: Pro", or Pro monthly and Pro yearly shown apart). Ryan said only that it shows their plan.
- Open point: Ryan has not said what the line shows after a Pro user cancels but is still inside the paid period (question 17 says the app shows the end date and how many days are left, and does not say where).
- Answered on 2026-12-05, see the decision lines under Build. Was: the computer side menu has no identity header (GYM-95 puts the gymbro name and the account chip there). Ryan has not said what "first line under the header" means on a computer, for example first in the list of menu lines.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Pro monthly account and Pro yearly account: the menu shows the plan line, not Go Pro, as the first line under the header, and tapping it opens the Go Pro page. 10 times per size, per plan.
- Free account: the menu shows Go Pro as the first line under the header, and tapping it opens the Go Pro page. 10 times per size.
- On the Go Pro page as a Pro user: the plan and renewal date show, there is no buy button, and no purchase can start by mistake.
- Confirm there is no Go Pro or plan button in the upper right corner of the header at any size.
- Edge cases: buy Pro and open the menu straight away (the line has switched without signing out); Pro runs out at the end of the paid period (the line goes back to Go Pro); a cancelled plan still inside its paid period (per the open point); Pro bought on one device shows as Pro on a second device; no connection (the line shows the last known plan); restore purchases turns the line to the plan line; tapping the identity header just above the line still opens Profile, not the Go Pro page.
- Layout: the line runs the full width of the menu like the other lines, does not wrap at phone size, and sits in the same place for Free and Pro at all three sizes.
**Function review** (each is checked before release, per GYM-80)
- The first line under the menu header is a full line that reads Go Pro for a Free account and shows the plan (Pro) for a Pro account, and both open the Go Pro page.
**Acceptance**
- [ ] A Pro user sees a full menu line, first under the header, that shows their plan, Pro, and opens the Go Pro page.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-187.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-187.1 skill:qa: Follow-up validation: on phone, tablet and web, with a Free, a Pro monthly and a Pro yearly account, open the menu 10 times each and confirm the right full line shows first under the header, opens the Go Pro page, and that no corner button exists.
- [ ] GYM-187.2 Function review: go through each function review line above and record the result.
---

## GYM-188 Menu: Go Pro is a full line, the first line under the header
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 13 Menu
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the computer side menu gets the same Go Pro line, first in the list under the gymbro name.
- Confirmed by Ryan on the mockup walk of 2026-12-05: the menu order is header, Go Pro, Exercises, Profile. This closes the open point about the order with question 93.
- Changed by Ryan on 2026-12-05: the menu line for the Social page reads "Friends", not "Friends and challenges". His words: "friends and challenges is just say friends." Words in quotation marks come from the notes of what he said aloud and may not be word for word. The same wording is used in the desktop side menu. Testing: read the line 10 times at phone, tablet and desktop.
- Mockup: done on 2026-12-05 (phone menu, tablet menu, desktop side menu).
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "No, actually, it should be a full line. It would be more definitive and easier for the user to see." Go Pro is a full line across the menu, the first line under the header, not a corner button. For a Pro user that line shows their plan and opens the Go Pro page. A minute earlier he had said "The upper right hand corner."; the full line replaces that.
- This ticket records Ryan's final answer to open question 91 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 13 Menu, phone and tablet: add Go Pro as a full-width menu line, the first line under the identity header (picture or initial, username with number, Focus). It is a line like the other menu lines, not a small button in the header corner. Nothing is added to the upper right corner of the header.
- Tapping it opens the Go Pro page (screen 2a), the same page every other Go Pro button opens (GYM-75).
- Free user: the line reads Go Pro. Pro user: the same line, in the same place, shows their plan (Pro) and still opens the Go Pro page, where they see the plan and renewal date and no buy button (questions 90 and 16).
- Data: no new table. The app reads the user's plan (Free or Pro) that GYM-94 already keeps, to choose the wording of the line.
- Ticket text to change: GYM-95, start the list of menu lines with "Go Pro is a full line, the first line under the identity header, and opens the Go Pro page; for a Pro user it shows their plan". GYM-02, add Go Pro as the first drawer item. GYM-98.18, add the full Go Pro line to the Menu design at all three sizes.
- Answered on 2026-12-05, see the decision lines under Build. Was: the computer side menu. Ryan's words were about the menu and its header. This ticket assumes the same full line sits first in the computer side menu. He did not say so in so many words.
- Open point: order with question 93. Ryan said Go Pro is the first line under the header, and separately that Exercises is the first menu line, above Profile. Put together the order is header, Go Pro, Exercises, Profile. He did not say it as one sentence, so read it back to him.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: open the menu as a Free user and tap Go Pro, the Go Pro page opens. Open the menu as a Pro user, the line shows the plan and opens the Go Pro page. Tapping anywhere along the full width of the line works.
- Formatting, 10 times at phone, tablet and desktop sizes: Go Pro is a full line across the menu, directly under the header and above every other menu line. There is no Go Pro button in the header corner. Nothing overlaps or is cut off on the smallest supported phone.
- Edge cases: a user who buys Pro with the menu open sees the line change without signing out. A Pro user who goes back to Free sees Go Pro again. A cancelled Pro user still inside the paid period sees the plan. A developer account (with the Developer panel line) still has Go Pro first. No signal: the line still shows, using the last known plan. A long username in the header does not push the line off its place.
**Function review** (each is checked before release, per GYM-80)
- Go Pro is a full menu line, first under the header at all three sizes, reads Go Pro for Free and the plan for Pro, and opens the Go Pro page every time.
**Acceptance**
- [ ] Go Pro is a full line across the menu, first under your name and picture. On Pro, it shows your plan and opens Go Pro.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-188.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-188.1 skill:qa: Follow-up validation: on phone, tablet and web, open the menu 10 times as a Free user and 10 times as a Pro user, confirm Go Pro is a full line first under the header, shows the right words, opens the Go Pro page, and matches the approved wire diagram.
- [ ] GYM-188.2 Function review: go through each function review line above and record the result.
---

## GYM-191 Leaderboard: sort by either column, opens on weight moved, opening sort is a setting
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): tapping the same column heading again flips the order (lowest first), with an arrow on the heading showing which way.
- Decided by Ryan on 2026-12-05 (open points walk): on the All exercises board the ratio column is hidden and the list sorts by weight moved. The ratio shows when one exercise is picked. If the opening sort setting is the ratio, All exercises still opens on weight moved.
- Confirmed by Ryan on the mockup walk of 2026-12-05: when the list is sorted by the ratio, lifters who hide their ratio are placed at the bottom of the list, for now. His words: "let's roll with that right now. We can change it later." Words in quotation marks come from the notes of what he said aloud and may not be word for word. This rule may change.
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "This should be a setting in the settings, but it should open as default on weight." The Leaderboard can be sorted by either column, weight moved or the ratio. It opens sorted by weight moved by default. Which sort it opens on is a setting in Settings. Where exactly in Settings is not decided.
- This ticket records Ryan's final answer to open question 94 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the ranked list: the two column headings, Weight moved and the ratio (best set divided by body weight), can each be tapped to sort the list by that column. The heading in use is marked so the user can see which sort is on.
- Opening sort: the page opens sorted by the user's saved choice. Until the user changes the setting, that choice is weight moved.
- The setting: a control in Settings, "Leaderboard opens sorted by", with two choices, Weight moved (the default) and the ratio. Changing it changes what the Leaderboard opens on the next time it is opened. Tapping a heading on the Leaderboard changes the sort for now and does not change the setting.
- The rank numbers (1, 2, 3) are worked out again for the sort in use, and the user's own row stays highlighted. Sorting works together with every other choice on the page: Friends or World, the Compare on exercise, the time range and the weight classes. Changing any of those keeps the sort in use.
- Data: ranks are worked out on the server (GYM-68), so the ranking query in GYM-68.1 takes a sort choice (weight moved or ratio). The opening sort is kept per user in Postgres (proposed: one field on the user's settings row, default weight moved), so it is the same on every device, and kept on the device for use with no signal.
- Privacy (GYM-46): a lifter who hides the ratio shows a dash. GYM-21 says such users "can't rank on this column". The hidden ratio must never be sent to other users, and the order of rows must not give it away.
- The plain-words sentence under the list (GYM-68) also says which column the list is sorted by.
- Ticket text to change: GYM-68, replace "the list is always sorted by weight moved for the current choices" with "the list is sorted by weight moved or by the ratio, whichever column the user picks; it opens on weight moved unless the user has changed the opening sort in Settings". GYM-68, the hand-calculated check covers both sorts. GYM-68, add that the opening sort comes from the setting. GYM-21 stay as they are. Add the sort control to the Leaderboard design and the setting to the Settings design (GYM-98.18).
- Open point: where in Settings the setting goes. Ryan has not decided. The tickets use the word Settings for two places: Workout settings (screen 11) and the settings part of Profile (GYM-95). Ask him which, and mark the spot on the wire diagram.
- Open point: the field name and place for the saved choice are a proposal for the builder, not something Ryan decided.
- Open point: a Free user sees the Leaderboard as a locked card. Whether the setting shows for Free users (it would do nothing for them) is not decided.
- Open point: where lifters with a hidden ratio (the dash) go when sorting by ratio: left out of the list, or listed at the bottom with no rank number. GYM-21 says only that they cannot rank on that column.
- Answered on 2026-12-05, see the decision lines under Build. Was: whether tapping the same heading again flips the order (highest first to lowest first). Ryan did not ask for it. Build highest first only unless he says so.
- Answered on 2026-12-05, see the decision lines under Build. Was: on the "All exercises" board the ratio of one best set is not clearly defined. Confirm what the ratio column shows there, or whether ratio sort is only offered when one exercise is picked.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each, on phone, tablet and web: tap Weight moved, the list is in weight moved order. Tap the ratio heading, the list is in ratio order. Rank numbers and the highlighted own row are right each time.
- Opening sort, 10 times each, on phone, tablet and web: a new account opens the Leaderboard on weight moved. Change the setting to the ratio, close and reopen the app, the Leaderboard opens on the ratio. Change it back, it opens on weight moved. Tapping a heading on the Leaderboard does not change the setting.
- Hand check: for at least 20 combinations of exercise, time range, Friends or World and weight class, the order under each sort matches hand-calculated numbers (this widens the GYM-68 check to both sorts).
- Formatting, 10 times at phone, tablet and desktop sizes: both headings can be tapped with a thumb, the marked heading is clear, no column is cut off on the smallest supported phone, and the setting shows its current choice clearly.
- Edge cases: two lifters with the same weight moved or the same ratio (order must be the same every time). A lifter with a hidden ratio, and the user's own row when their own ratio is hidden, also when the user's opening sort is the ratio. A lifter with no body weight on record. Only one person on the board, and nobody on the board (the nothing-to-show message still appears). Sort kept after changing Friends or World, the exercise, the time range and the weight class. A held "Pending review" lift stays out of both sorts (GYM-21). Setting changed on one device shows on a second device after sync. Setting changed with no signal is kept and sent later. Arriving on the Leaderboard after a workout (GYM-78) uses the same opening sort. Slow connection: the list does not show a half-sorted state. Free user: the page still shows the locked card, with no sort control (GYM-94).
**Function review** (each is checked before release, per GYM-80)
- The Leaderboard sorts by either column on the user's tap, opens on weight moved unless the setting says otherwise, ranks match hand-calculated numbers for both, and hidden ratios stay hidden.
**Acceptance**
- [ ] The Leaderboard sorts by either column and opens on weight moved. Which sort it opens on is a setting in Settings.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-191.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-191.1 skill:qa: Follow-up validation: on phone, tablet and web, sort the Leaderboard by each column 10 times across the 20 hand-calculated combinations, confirm it opens on weight moved by default and on the ratio after the setting is changed, confirm ranks, the own-row highlight and the dash rows are right, and confirm no hidden ratio can be worked out from the order.
- [ ] GYM-191.2 Function review: go through each function review line above and record the result.
---

## GYM-196 AI coach: one button, Add to today's workout
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** From the ticket clean-up (older tickets that disagree)
**Build**
- Decided 2026-12-07: an answer that only suggests new numbers for an exercise already in today's workout shows "Update today's sets" instead of Add to today's workout.
- Decided by Ryan on 2026-12-05 (open points walk): Add to today's workout brings the coach's sets, reps and starting weight with the exercises. The person can still change them.
- Decided by Ryan on 2026-12-05 (open points walk): during a workout, Add to today's workout puts the coach's exercises at the end. Checked sets are not touched, and Undo takes the new ones out.
- Asked for by Ryan: "One button." Confirmed by Ryan on 2026-12-05: the AI coach has one button, called Add to today's workout.
- This ticket records Ryan's final answer to open question 101 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach. An answer that suggests exercises shows one button under it, "Add to today's workout". There is no "Apply to workout" button anywhere in the app.
- Tapping it adds the suggested exercises to today's workout (the same picked for today list used by Pick exercises and the Workout screen, GYM-44 and GYM-83). An Undo is offered and takes the added exercises back out.
- Exercises already picked for today, and their sets, reps and weights, are kept (GYM-83). An exercise that is already in today's workout is not added twice.
- Data: the suggestion comes from the coach answer saved in `CoachMessage` (the `suggested_plan` field, GYM-01). The add writes to today's picks through the same call Pick exercises uses. No new table.
- Ticket text to change: GYM-19, remove the sentence about the "Apply to workout" button. GYM-19, remove "and "Apply to workout" fills the player correctly". GYM-19.5 is replaced by GYM-79.5 and closed with a note. The GYM-99 clean-up list already carries this. Add one line for the button to docs/tickets/GYM-98/10-ai-coach.md.
- Answered on 2026-12-05, see the decision lines under Build. Was: the mockup answer lists each exercise with numbers ("4 × 8 to 10, start at 45 lb"). Ryan chose one button, but he has not said whether the one button also carries the suggested sets, reps and starting weight into the workout, or whether the numbers come from the user's standard and last time settings (GYM-89, and question 86 as changed on 2026-12-05).
- Answered on 2026-12-05, see the decision lines under Build. Was: what the button does when a workout is already in progress (add to the end of the running workout, or ask first). Ryan has not said.
- Open point: on an answer that suggests only numbers for an exercise already in today's workout (the old "Apply to workout" case), whether the button shows at all. Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule. Tap Add to today's workout 10 times on answers with one, three and many suggested exercises. Each time the exercises show in today's workout on Pick exercises and on the Workout screen, and the picked count goes up by the right number.
- Tap Undo 10 times. Only the exercises just added are removed, and earlier picks and their sets, reps and weights are unchanged.
- Search every screen and frontend-tickets.md: the words "Apply to workout" appear nowhere.
- Layout of the answer card and the button is checked 10 times at phone, tablet and desktop sizes, including a long list of exercises.
- Edge cases: a suggested exercise already picked for today (no duplicate); nothing picked yet today; a workout in progress with sets already checked; tapping the button twice quickly; Undo after leaving the AI coach page and coming back; no connection when the button is tapped; a Free user reaching the AI coach (locked card, GYM-94); an answer with no exercises (no button shown); the next day, when today's picks have reset.
**Function review** (each is checked before release, per GYM-80)
- One button on a coach answer adds the suggested exercises to today's workout and can be undone, and the old Apply to workout button and task are gone.
**Acceptance**
- [ ] The AI coach has one button, Add to today's workout. There is no separate Apply to workout button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-196.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-196.1 skill:qa: Follow-up validation: on phone, tablet and web, use Add to today's workout and Undo 10 times each, confirm the exercises land in today's workout with no duplicates and earlier picks kept, and confirm no "Apply to workout" button exists.
- [ ] GYM-196.2 Function review: go through each function review line above and record the result.
---

## GYM-197 A number chosen on Pro is held for good, and others with the same name are told it is taken (add to GYM-94)
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9 Profile
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a number chosen on Pro moves with the owner to a new profile name when that pair is free. If it is taken, they pick a different number, and the old pair is let go.
- Decided by Ryan on 2026-12-05 (open points walk): when an account is deleted, its name and number is free for others right away.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), asked by Ryan during question 73: a number chosen on Pro stays with that person for good, even back on Free. A new person with the same name who wants that number is told the name and number is taken and must pick a different number. He asked for this to go on the Pro plan ticket GYM-94 with a test.
- This ticket records Ryan's final answer to a point Ryan raised during the read back (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9 Profile, Tag number box (Pro), and the first-login name step.
- The pair (profile_name, tag_number) stays on the owner's `User` row whatever plan they are on. Dropping to Free never clears it, frees it or gives it to anyone. The kept number is already part of task GYM-94.2.
- When another Pro user with the same name types that number, the live check and the Save both answer taken. The page shows that the name and number is taken and asks for a different number. Nothing is saved.
- The random number given to Free users (first login, and the name clash in question 72) never hands out a pair that is held. The unique index on the pair (GYM-11.6) is the final guard.
- Ticket text to change in GYM-94: add to "A new person with the same name who wants that number is told the name and number is taken and must pick a different number." Add a function review line and an acceptance line for it, and add the test below to GYM-94.6.
- Answered on 2026-12-05, see the decision lines under Build. Was: if the owner later changes their profile name, Ryan has not said whether the chosen number goes with them to the new name, or what happens if it is taken there (see question 72).
- Answered on 2026-12-05, see the decision lines under Build. Was: if the owner deletes their account, Ryan has not said whether the name and number becomes free for others.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and the Profile layout with the taken message is checked 10 times at phone, tablet and desktop sizes.
- User A on Pro chooses Sam#7777, then goes back to Free. A still shows as Sam#7777 everywhere, 10 times.
- User B, named Sam, on Pro, types 7777: sees that the name and number is taken, must pick another number, and nothing is saved, 10 times.
- B picks a free number (for example 7778) and it saves.
- A returns to Pro: still Sam#7777, and can change it again (within the 30 day limit).
- Edge cases: B types sam with different capitals (still taken); A has been on Free for a long time (still held); A and B press Save on the same pair at the same moment (only the holder keeps it); a new Free user named Sam is never given 7777 by the app at first login or on a name clash; a person with a different name can take 7777; calling the save RPC directly for the held pair is refused.
**Function review** (each is checked before release, per GYM-80)
- A number chosen on Pro is never lost or reused: the owner keeps it on Free and on Pro, and anyone else with the same name is told it is taken and picks another.
**Acceptance**
- [ ] A number chosen on Pro is yours for good, even on Free. Someone else with that name is told it is taken.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-197.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-197.1 skill:qa: Follow-up validation (add to GYM-94.6): on phone, tablet and web, check 10 times that a number chosen on Pro is kept on Free and that another person with the same name is refused that number with a clear message.
- [ ] GYM-197.2 Function review: go through each function review line above and record the result.
---
## GYM-199 Home: a "Pro ends" card in the last 14 days of a cancelled Pro
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 3 Home
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-117): when Pro is cancelled, the "Pro ends" line also shows as a card on Home, only in the last 14 days before Pro ends. He asked for its own ticket: "Make sure it's a ticket that we can test as well." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Screen 3 Home: a card reading, for example, "Pro ends on 14 January. 9 days left." with a Keep Pro button that opens the store or web billing. On the last day it reads "Pro ends today".
- It shows only while the plan is cancelled and not yet ended, and only in the last 14 days. Days are counted in the user's time zone. If renewal is turned back on, the card goes away.
- Ryan's rule: the card must not get in the way of anything that works on Home, and no text may bleed over. Ryan: "it doesn't interfere with any of the working items and it doesn't bleed over to things." It never covers or pushes into the muscle group tiles, the Start workout card, the search box, the Resume bar or the bottom bar.
- Data: reads the will renew flag and the end date from the plan row (GYM-117). No new table. The server decides, not the device.
- Mockup: add the card to Home at all three sizes (second mockup pass).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: a cancelled plan 20 days from its end shows no card; 14 days from its end shows the card; 1 day shows the right count; the last day shows "Pro ends today"; turning renewal back on removes the card; a plan that is not cancelled never shows it. A test plan whose end date can be moved is used, so nobody waits real days.
- Keep Pro opens the right store or web billing on each platform, 10 times.
- Formatting checked 10 times at phone, tablet and desktop: the card covers nothing, pushes nothing off screen, and no text is cut off or bleeds over, with the longest month name and a two digit day count.
**Function review** (each is checked before release, per GYM-80)
- A cancelled Pro shows a Pro ends card on Home only in its last 14 days, and the card never gets in the way of anything on Home.
**Acceptance**
- [ ] The Home card shows only in the last 14 days of a cancelled Pro, with the date and days left. Right?
- [ ] The card never covers or pushes anything on Home, and no text bleeds over.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-199.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-199.1 skill:qa: on phone, tablet and web, move a test plan's end date through 20, 14, 1 and 0 days left, 10 times each, and confirm the card shows only in the last 14 days, reads right, and covers nothing on Home.
- [ ] GYM-199.2 Function review: go through each function review line above and record the result.
---

## GYM-200 Email and phone notification 30, 14 and 3 days before a cancelled Pro ends
**Layer:** 2 (Train and track)
**Skills:** `skill:design`, `skill:expo-app`, `skill:rust-service`, `skill:postgres`, `skill:qa`
**Storyboard step:** 2a Go Pro, notifications
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-117): "An email and a phone notification thirty days, fourteen days, and three days." Then: "Make that a ticket" and "we'll have to test it." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- When a Pro plan is cancelled and not yet ended, the app sends one email and one phone notification at each of three points: 30 days, 14 days and 3 days before Pro ends.
- A message is only sent if that point is still ahead when the person cancels. A monthly plan cancelled with 20 days left gets the 14 day and 3 day messages only. (Claude's reading, told to Ryan.)
- Each message says the date Pro ends and has one button or link to keep Pro, which opens the store or web billing.
- If the person turns renewal back on, no more messages are sent. Each message is sent once, never twice.
- A Rust service runs the schedule from the plan row (GYM-117) on the server. Email goes through the app's email sender; phone notifications through the app's push service. The phone notification follows the person's notification setting.
- Data: one small table or fields recording which of the three messages were sent for that plan period, so none is sent twice.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times for the email and 10 times for the phone notification at each send point (30, 14 and 3 days), using a test plan whose end date can be moved.
- Edge cases: cancelled with less than 30 days left (no 30 day message); cancelled with less than 3 days left (no message); renewal turned back on between messages (no more messages); the service restarted near a send time (no double send); notifications switched off on the phone (email still sent).
- Formatting checked 10 times at phone, tablet and desktop for the email and the notification text: nothing cut off, the date and button readable.
**Function review** (each is checked before release, per GYM-80)
- A cancelled Pro gets an email and a phone notification 30, 14 and 3 days before it ends, each once, and none after renewal is turned back on.
**Acceptance**
- [ ] Email and phone notification go out 30, 14 and 3 days before a cancelled Pro ends. Right?
- [ ] No message is sent twice, and none after renewal is turned back on.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-200.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-200.1 skill:qa: with test plans whose end date can be moved, check 10 times each that the 30, 14 and 3 day email and phone notification arrive once, that skipped points send nothing, and that turning renewal back on stops them.
- [ ] GYM-200.2 Function review: go through each function review line above and record the result.
---

# Layer 3: Quality loop

## GYM-16 Suggestion box on every exercise
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** 5 (bottom of the Exercise page, under the comment form)
**Build**
- A "Something wrong with this exercise?" box on every exercise in the player. This is separate from the public comments in GYM-15: this feedback goes privately to you as the app owner.
- Fields:
  - What's wrong (pick one): Wrong name · Wrong movement or form · Wrong muscles highlighted · Animation glitch · Other.
  - Details (required, up to 1,000 characters).
  - "Mark the moment" button that captures the current animation time, so you know where the problem is.
- On submit, save an `ExerciseFeedback` with status `new`, show "Thanks, we'll review this.", and send you (the admin) a notification.
- **Close the loop:** you can reply to each suggestion from the admin view. The user gets a notification and sees your reply under "My suggestions" in their profile, e.g. "Thanks, you were right; we fixed the elbow angle in version 1.4." When the status changes to `fixed` or `dismissed`, the user is told that too.
- One user can't submit the same category for the same exercise more than once a day.
**Acceptance**
- [ ] The box appears on every exercise and saves feedback with its category, details, exercise id and timestamp.
- [ ] Submitting with no details is blocked.
- [ ] The duplicate limit works.
- [ ] Submitted feedback shows up in the feedback queue that GYM-17 reads, and the admin is notified.
- [ ] An admin reply reaches the user as a notification and shows under "My suggestions".
**Skill tasks** (each becomes its own issue)
- [ ] GYM-16.1 `skill:postgres` `exercise_feedback` table with a one-per-category-per-day limit
- [ ] GYM-16.2 `skill:expo-app` Suggestion box UI under the comments: categories, details, Mark the moment, Send
- [ ] GYM-16.3 `skill:expo-app` My suggestions list in Profile showing replies and status
- [ ] GYM-16.4 `skill:postgres` Notifications to the admin on submit and to the user on reply or status change
- [ ] GYM-16.5 `skill:qa` Follow-up validation: check every function in this ticket (Suggestion box on every exercise) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-17 Daily AI feedback report
**Layer:** 3 (Quality loop)
**Skills:** `skill:ai`, `skill:expo-app`
**Storyboard step:** admin (runs every day; you are the only reader)
**Build**
- A scheduled daily job (e.g. 6 AM Pacific) that:
  1. Collects all `ExerciseFeedback` with status `new`.
  2. Groups it by exercise and counts how many users raised each issue.
  3. For each exercise, has AI research the complaint against trusted form references and the exercise's current animation, naming and muscle map, then decide whether the feedback is right.
  4. Writes a recommended fix for each one: what to change (name, movement keyframes, muscle highlights), why, and a ready-to-paste prompt for fixing it in the gym repo.
  5. Marks the processed feedback `in_report`.
- Delivers one report a day (email, or a GitHub issue labelled `feedback-report`) ranked by how many users reported it and how serious it is. If there's no new feedback, there's no report.
- Fits alongside the existing daily review of the exercise models; same focus on correct naming, movement and muscles firing.
- An admin view to mark each item `fixed` or `dismissed` and reply to the user who sent it (see GYM-16). The report includes a suggested reply for each user, which you can edit before sending.
**Acceptance**
- [ ] With test feedback seeded, the job produces a report that groups by exercise with correct counts.
- [ ] Each item has a verdict (agree or disagree with the user), a recommended fix, and a paste-ready prompt.
- [ ] Processed feedback isn't repeated in the next day's report unless new reports come in.
- [ ] The report is delivered once a day and is skipped when there's nothing new.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-17.1 `skill:ai` Daily edge function on a Supabase cron schedule that collects new feedback and groups it by exercise
- [ ] GYM-17.2 `skill:ai` Prompt and output format: verdict, recommended fix, paste-ready prompt and drafted reply per item
- [ ] GYM-17.3 `skill:expo-app` Web admin view to mark items fixed or dismissed and send replies
- [ ] GYM-17.4 `skill:qa` Follow-up validation: check every function in this ticket (Daily AI feedback report) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-15 Open comments on every exercise
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** 5 (bottom of the Exercise page)
**Build**
- At the bottom of the Exercise page, a public comment thread for that exercise that **every user can see**, like a comments section.
- A text box (up to 500 characters) and a Post button. Each comment shows the poster's profile name and tag (e.g. `jordan#0412`), profile picture (GYM-11), date, and text.
- Sort by Newest or Most liked. Each comment has a like (thumbs-up) button. Load 20 at a time with "Show more".
- Users can edit or delete their own comments.
- Comments are never hidden automatically. They stay visible.
  - Anyone can tap "Report" on a comment. A report doesn't hide anything; it sends you (the admin) a notification with a link to the comment.
  - You can reply to any comment with an "App team" badge, e.g. to thank the user and explain how the app was changed. The commenter gets a notification about your reply.
  - Deleting a comment is a manual admin action only, for clear abuse or spam.
  - A basic profanity filter runs before posting.
**Acceptance**
- [ ] A comment posted by user A is visible to user B on the same exercise, with A's name and photo.
- [ ] Likes count correctly, and one user can like a comment only once.
- [ ] Edit and delete work only on your own comments; admin can remove any comment manually.
- [ ] Reporting a comment never hides it, and sends the admin a notification with a link to it.
- [ ] An admin reply shows the "App team" badge, and the commenter is notified.
- [ ] Empty comments are blocked, and the 500-character limit has a visible counter.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-15.1 `skill:postgres` Comments, likes and reports tables with row-level security
- [ ] GYM-15.2 `skill:expo-app` Comment thread UI: post, sort, like, edit, delete, report
- [ ] GYM-15.3 `skill:postgres` Profanity filter on insert and admin notification on report
- [ ] GYM-15.4 `skill:expo-app` Admin reply with the App team badge
- [ ] GYM-15.5 `skill:qa` Follow-up validation: check every function in this ticket (Open comments on every exercise) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-41 Recurring app walkthrough from different perspectives (future)
**Layer:** 3 (Quality loop)
**Skills:** `skill:devops`, `skill:qa`, `skill:research`
**Storyboard step:** every screen
**Build**
- Not for now: this starts once there is a clickable build. The first walkthrough was run by hand on 2026-11-30 on the mockups (`docs/reviews/2026-11-30-flow-review.md`).
- A team of reviewer agents goes through the whole app, clicking through every flow, to understand how everything connects and where moving around gets confusing. Each reviewer has a different perspective, starting with five: a coder, a gym-goer who has never seen the app, a doctor, a physical therapist and an app builder. Different bots or AI models can be used for different perspectives, and perspectives can be added.
- Each run also compares our flow with other fitness apps (how they handle the same journeys) and brings back what they do better.
- Each reviewer walks the same set of journeys (sign in to first logged set, a full planned workout with detours, social and leaderboards, settings and back) and reports where they got stuck, with a suggested fix.
- The results are merged into one report: problems several perspectives agree on come first, then single-perspective findings. Each suggestion becomes a GitHub issue labelled `idea` and `needs-approval`; nothing is built without Ryan's approval.
- Schedule: **daily** while the app is taking shape, then **weekly**, then **monthly** once the flow has settled. Ryan decides when to step down.
**Acceptance**
- [ ] A scheduled run walks every journey with all five perspectives and produces one merged report with screenshots.
- [ ] Each run includes a comparison with at least three other fitness apps on the same journeys.
- [ ] Findings already reported and still open are not repeated as new; fixed ones are marked fixed.
- [ ] The schedule can be switched between daily, weekly and monthly in one place.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-41.1 `skill:qa` Write the journey list and the five reviewer briefs (coder, new gym-goer, doctor, physical therapist, app builder), taken from the 2026-11-30 review
- [ ] GYM-41.2 `skill:devops` Scheduled task that runs the five reviewers against the latest build, with the daily, weekly or monthly setting
- [ ] GYM-41.3 `skill:research` Competitor comparison step: walk the same journeys in other fitness apps and note what they do better
- [ ] GYM-41.4 `skill:qa` Merge step: one report ranked by agreement, tracked against earlier findings, with idea tickets created for Ryan's approval

---
## GYM-43 Developer panel (hidden, developer status)
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:devops`, `skill:qa`
**Storyboard step:** hamburger menu
**Build**
- Developer status (changed 2026-11-30): the panel is not only for Ryan. It shows for any account with developer status, because friends testing the app may want to send suggestions and tickets. Ryan, as owner, gives and removes developer status from a "Who has developer status" list in the panel. Wherever this ticket says owner only, read it as developer status; only the owner manages the list.
- A Developer panel for Ryan only, for as long as the app is in ongoing development. It is the last row in the hamburger menu (and the desktop sidebar) and is shown only when the signed-in account is flagged as the owner. For every other account the row and the screen do not exist, even if someone goes looking for the address.
- Talk to Claude: a chat where Ryan describes a change in plain words. Claude drafts a ticket and shows it with an Approve button and an Edit first button. Nothing is created until Ryan approves.
- Add a ticket: a short form with a title, "What should happen?", a kind (Bug, Change, New idea) and a switch to attach the screen he was on (screenshot and screen name). Create ticket adds it as the next GYM number in `frontend-tickets.md` and as a GitHub issue.
- Recent tickets: the latest tickets with their status.
- The GitHub and Claude keys live on the server, never inside the app.
**Acceptance**
- [ ] The Developer panel row shows only for the owner account; other accounts cannot open the screen by any route.
- [ ] A ticket created from the form appears in GitHub issues with the right labels and the next GYM number.
- [ ] A ticket drafted in the chat is only created after Approve is pressed.
- [ ] No GitHub or Claude key is present in the app bundle.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-43.1 `skill:postgres` Developer status on accounts (owner can give and remove it) and a server check that blocks the developer endpoints for everyone else
- [ ] GYM-43.2 `skill:expo-app` Developer panel screen per the mockup: Talk to Claude, Add a ticket, Recent tickets, and the owner-only menu row
- [ ] GYM-43.3 `skill:devops` Server function that creates the ticket (GitHub issue plus the entry in `frontend-tickets.md`) and one that relays the chat to Claude, with keys kept on the server
- [ ] GYM-43.4 `skill:qa` Test that a normal account cannot see or reach the panel and that created tickets land correctly

---
## GYM-63 Comments that work: add a comment on an exercise
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:offline-sync`, `skill:qa`
**Storyboard step:** 5 (Exercise page, Comments, at the very bottom)
**Build**
- Asked for by Ryan on 2026-12-01: make sure the comments are working and I can add a comment. Builds on GYM-15 (comments on each exercise). Comments sit at the very bottom of the Exercise page (GYM-60). Mockup board: "Exercise page", section "Comments".
- Add a comment: the user types in the "Add a public comment" box and presses the send button. The comment appears at the top of the list straight away as "You, just now", the box clears, the count goes up, and a short message says it is posted.
- An empty comment is not posted; the message says "Type a comment first."
- Comments belong to the exercise: each exercise has its own list and its own count, and they change when the user switches exercise.
- Like: tapping the thumb adds one and highlights it; tapping again takes it back.
- Text is shown exactly as typed. It is never run as code or formatting.
- The notice "Comments are public. Everyone using the app can read them." stays above the box.
- With no reception, the comment shows at once marked "Sending" and posts when the connection returns, once, with no duplicates.
**Acceptance**
- [ ] A typed comment appears at the top of that exercise's list at once, the box clears and the count goes up by one.
- [ ] An empty comment is not posted.
- [ ] A comment posted on one exercise does not show on another.
- [ ] Like adds one and can be taken back.
- [ ] A comment containing code or symbols shows as plain text.
- [ ] A comment written offline posts once when the connection returns.
- [ ] The comment is still there after closing and reopening the app, and other users can see it.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-63.1 `skill:expo-app` Add-a-comment box that posts at once to the top of the exercise's list, with the count, the posted message, the empty check and Like
- [ ] GYM-63.2 `skill:postgres` Save comments and likes per exercise with the right access rules, and return them newest first or most liked
- [ ] GYM-63.3 `skill:offline-sync` Comment written offline shows as Sending and posts once on reconnect
- [ ] GYM-63.4 `skill:qa` Follow-up validation: post, like and switch exercises on iPhone, Android and web with two accounts, test an empty comment, a comment with code in it, and an offline comment

## GYM-68 Leaderboard page: every control works, with a function review
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:charts`, `skill:qa`
**Storyboard step:** Leaderboard (from the bottom bar)
**Build**
- Decided 2026-12-07: you always see your own row and your own ratio, whatever your own switches say; the weight class filter never removes your row.
- Changed by Ryan on 2026-12-05, see GYM-191: The Leaderboard sorts by either column and opens on weight moved. Which sort it opens on is a setting in Settings. Where this ticket says something different, GYM-191 wins.
- Asked for by Ryan on 2026-12-02 while reviewing the Leaderboard page: the Compare on buttons, Pick an exercise, the time range, the ranks, changing the weight class and Clear weight class all need to work. This ticket makes every control on the page work and requires a review of every function before the page is called done. It builds on GYM-21 (leaderboard rules), GYM-46 (privacy switches), GYM-65 (the time slider) and GYM-67 (the Leaderboard page and button). Mockup board: "Leaderboard".
- Friends and World: tapping one re-ranks the list against friends only, or against everyone who shares their lifts.
- Compare on: tapping a button ranks everyone on that exercise. "All exercises" ranks on everything added together. The user's starred exercises show as buttons. Exactly one button is selected at a time.
- Pick an exercise: opens a picker with a search box over the whole library. Typing narrows the list. Tapping an exercise closes the picker, adds that exercise as a button, selects it and re-ranks the list.
- Time range: the eleven-stop slider (1 day to 5 years, GYM-65) works by sliding and by tapping a stop, and re-ranks the list for that range. People who did not lift in the range drop out.
- Ranks: the list is always sorted by weight moved for the current choices, numbered from 1, with the user's own row highlighted. Each row shows the lifter, the best set, the weight moved and the best set divided by body weight, or a dash when that lifter keeps the ratio private. If nobody matches, the page says so and suggests a longer range or clearing the weight class.
- Weight class: tapping the weight class box opens the classes (100 lb to 500 lb in 10 lb steps, named by their top weight). The user taps one class or several, the box shows what is chosen, and the list re-ranks to people in those classes. The user's own class is marked.
- Clear weight class: one tap removes every class and shows everyone, whatever they weigh.
- Who sees you here: the three switches work, are saved, and stay in step with the same switches on the Profile page (GYM-66).
- The sentence under the list always says in plain words what is being compared: the exercise, friends or world, the weight classes and the time range.
- Every choice is remembered while the app is open, and ranks are worked out on the server so they are the same for everyone.
- Function review: before this ticket is closed, every control on the Leaderboard page is listed and checked: it does what its label says, the ranks are right for that choice against hand-calculated numbers, it shows a clear message when there is nothing to show, and it works with a slow connection. The list and the result of each check are written in `docs/reviews/`.
**Acceptance**
- [ ] Friends and World each show the right people.
- [ ] Each Compare on button, including All exercises, re-ranks the list, and only one is selected at a time.
- [ ] Pick an exercise searches the library, and a picked exercise becomes a selected button and re-ranks the list.
- [ ] All eleven time ranges re-rank the list, by sliding and by tapping.
- [ ] Ranks are sorted by weight moved and match hand-calculated numbers for at least 20 combinations of exercise, range, scope and weight class.
- [ ] Choosing one or several weight classes filters the list, and Clear weight class shows everyone.
- [ ] The three switches work and match the Profile page.
- [ ] The function review is written, lists every control on the page, and every control passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-68.1 `skill:postgres` Ranking query for any exercise or all exercises, friends or world, any set of weight classes and any of the eleven ranges, with the privacy rules applied
- [ ] GYM-68.2 `skill:expo-app` Friends and World, Compare on buttons, and the exercise picker with search that adds and selects the picked exercise
- [ ] GYM-68.3 `skill:expo-app` Time slider, weight class chooser with several classes, Clear weight class, and the plain-words sentence
- [ ] GYM-68.4 `skill:expo-app` Ranked list with the user's row highlighted, the private-ratio dash, the nothing-to-show message and the three switches
- [ ] GYM-68.5 `skill:qa` Function review and follow-up validation: list every control on the Leaderboard page, check each one against hand-calculated ranks on phone, tablet and web, and write the result in `docs/reviews/`

## GYM-71 Weight class screen (6a): tick any class, Select all, and a clear Confirm
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7a Weight class (opens from 7 Leaderboard)
**Build**
- Asked for by Ryan on 2026-12-02 while reviewing the Weight class board: it should be step 6a, right after the Leaderboard and before Social, it should work so that everything can be selected, and there was no clear way to confirm. Mockup board: "7a Weight class" (6a when Ryan asked, before the ad became step 2). It builds on GYM-21 (leaderboard rules) and GYM-68 (Leaderboard controls).
- The Leaderboard has a button, "Open the full weight class list", that opens this screen.
- The screen is one scrolling list of every class from 100 lb to 500 lb in 10 lb steps, named by its top weight. It opens scrolled to the user's own class, which is marked "(yours)".
- Tapping a class ticks or unticks it. Any number of classes can be ticked.
- "Select all" ticks every class. "Clear weight class" unticks every class, which means everyone is shown, whatever they weigh.
- Each class has a star. Starred classes are remembered for the user.
- A bar pinned to the bottom always shows what is ticked in plain words and holds the Confirm button. The button says what it will do: "Confirm: show 3 classes", "Confirm: show 1 class" or "Confirm: show everyone".
- Confirm closes the screen and re-ranks the Leaderboard for the ticked classes. Close leaves without changing anything. (In the mockup the ticks do not carry back to the Leaderboard, because each board keeps its own state. The real app must carry them.)
**Acceptance**
- [ ] The Leaderboard opens this screen, and the screen is listed as 7a between Leaderboard and Social.
- [ ] Every class from 100 lb to 500 lb can be ticked and unticked, alone or together.
- [ ] Select all ticks every class, and Clear weight class unticks every class.
- [ ] Stars can be turned on and off and are remembered.
- [ ] The Confirm button is always visible without scrolling and its words match what is ticked.
- [ ] Confirm re-ranks the Leaderboard for the ticked classes, and Close changes nothing.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-71.1 `skill:postgres` Save the user's ticked and starred weight classes
- [ ] GYM-71.2 `skill:expo-app` Weight class screen: full list opening at the user's class, tick and untick, Select all, Clear weight class, stars, and the pinned bar with Confirm
- [ ] GYM-71.3 `skill:expo-app` "Open the full weight class list" on the Leaderboard, and carrying the confirmed classes back so the list re-ranks
- [ ] GYM-71.4 `skill:qa` Follow-up validation: on phone, tablet and web, open 7a from the Leaderboard, tick several classes, use Select all and Clear, confirm, and check the Leaderboard shows the right people; check Close changes nothing

## GYM-77 Developer panel is step 12: every function works and is verified in production
**Layer:** 3 (Quality loop)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel (after 11 Settings)
**Build**
- Decided 2026-12-07: the kind starts on Bug and the attach switch starts on (kept); the stand-in switches stay, in test builds only.
- Changed by Ryan on 2026-12-05, see GYM-194: Screen 11 is one screen, and it is called Workout settings everywhere. Correct? Where this ticket says something different, GYM-194 wins.
- Asked for by Ryan on 2026-12-02: after 11 should come the developer page, everything on the page should work, and each function should have a ticket to verify that it works when it goes into production. This builds on the earlier developer panel ticket. Mockup board: "12 Developer panel".
- The panel is step 12 in the screen order (GYM-69), right after Settings.
- Each function below is its own sub-task. A sub-task is only done when the function has been checked in production (the live app with real accounts, real tickets and real GitHub issues), not only in a test build, and the result is written in `docs/reviews/`.
- 1. Access: only accounts with developer status see the panel or its menu entry. For everyone else it does not exist, including by typing its address on the web.
- 2. Talk to Claude: the developer types a change in plain words and sends it. Claude answers with a drafted ticket (title, layer, what it changes) and asks before creating anything.
- 3. Approve: creates the ticket as the next GYM number in the ticket list and as a GitHub issue, and the chat says which number was created.
- 4. Edit first: moves the draft into the Add a ticket form, where it can be changed before creating.
- 5. Add a ticket: title, "What should happen?", and one kind (Bug, Change or New idea). Create ticket refuses an empty title with a clear message. A created ticket gets the next GYM number, a GitHub issue, and a confirmation, and the form clears.
- 6. Attach the screen I was on: when the switch is on, the ticket carries a screenshot and the name of the screen the developer came from. When it is off, neither is sent.
- 7. Recent tickets: shows the newest tickets first with their number, title and status, and a ticket just created appears at the top without reloading.
- 8. Remove developer status: the owner can remove it from anyone else. The owner can never be removed. A removed person loses the panel at once.
- 9. Give developer status to a friend: the owner picks from their friends, and that friend gets the panel. Only the owner can give or remove status.
**Acceptance**
- [ ] The Developer panel is listed as 12 after Settings.
- [ ] Every one of the nine functions works in a test build.
- [ ] Every one of the nine functions has been checked in production, and each check is written in `docs/reviews/` with the date, the account used and the ticket or issue number it produced.
- [ ] A person without developer status cannot reach the panel in production.
- [ ] Test tickets and issues created during the production checks are closed and labelled as tests.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-77.1 `skill:postgres` Access: developer status on the account, enforced on the server; verify in production that a normal account cannot see or open the panel
- [ ] GYM-77.2 `skill:expo-app` Talk to Claude: send a message and get a drafted ticket back; verify in production with a real message
- [ ] GYM-77.3 `skill:expo-app` Approve: create the ticket and the GitHub issue from a draft; verify in production that both exist with the same number
- [ ] GYM-77.4 `skill:expo-app` Edit first: move the draft into the form; verify in production that the edited text is what gets created
- [ ] GYM-77.5 `skill:expo-app` Add a ticket: title, description, kind, empty-title message, confirmation; verify in production for Bug, Change and New idea
- [ ] GYM-77.6 `skill:expo-app` Attach the screen: screenshot and screen name on the ticket when on, nothing when off; verify both in production
- [ ] GYM-77.7 `skill:expo-app` Recent tickets: newest first with status, new ticket shown at once; verify in production against the GitHub issue list
- [ ] GYM-77.8 `skill:postgres` Remove developer status, never from the owner; verify in production that the removed account loses the panel at once
- [ ] GYM-77.9 `skill:postgres` Give developer status to a friend, owner only; verify in production that the friend gains the panel and a non-owner cannot give status
- [ ] GYM-77.10 `skill:qa` Follow-up validation: confirm all nine production checks are written in `docs/reviews/`, rerun each one on phone, tablet and web, and close the test tickets

## GYM-184 Developer panel: Edit first fills "What should happen?" with Claude's draft
**Layer:** 3 (Quality loop)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel
**Build**
- Decided 2026-12-07: Edit first replaces text already typed in the form (kept) and also copies the draft's kind (changed).
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken answer to question 87): after Edit first, Claude's drafted description goes into the "What should happen?" box.
- This ticket records Ryan's final answer to open question 87 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 12 Developer panel, the Edit first button on a draft in Talk to Claude, and the Add a ticket form below it.
- Pressing Edit first puts the draft's title in the Title box and the draft's description in the "What should happen?" box. The page scrolls to the form and the cursor lands in Title, as the GYM-98 detail file already says.
- The two buttons on the draft are replaced by "Moved to Add a ticket. Change it there and press Create ticket." Nothing is created until Create ticket is pressed.
- Create ticket sends whatever is in the two boxes at that moment, so the edited text is what gets created (GYM-77.4).
- Data: no new Postgres field. The draft lives in the chat reply from the server function in GYM-43.3 and is copied into the form in the app.
- Ticket text to change: in docs/tickets/GYM-98/12-developer-panel.md, the Edit first line and its function review line gain "and the draft's description goes into What should happen?". GYM-77 already agrees and needs no change.
- Open point: Ryan has not said what happens if the form already holds text the developer typed when Edit first is pressed (replace it, or ask first).
- Open point: Claude's draft has a title, a layer and "what it changes" (GYM-77 function 2), and the form has a kind (Bug, Change, New idea). Ryan has not said whether Edit first also sets the kind, or where the layer goes.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Send a message to Claude, press Edit first: the Title box holds the draft title and "What should happen?" holds the full drafted description, word for word. 10 times per size.
- Change the text in both boxes, press Create ticket: the ticket and the GitHub issue carry the edited text, not the first draft.
- Edge cases: a very long description (the box scrolls and nothing is cut off); a description with line breaks, quotes and special characters; two drafts in the chat, Edit first on the second one fills the second draft's text; Edit first pressed when the form already has text (per the open point); leaving the panel and coming back before Create ticket.
- Confirm nothing is created, and no GitHub issue exists, until Create ticket is pressed.
**Function review** (each is checked before release, per GYM-80)
- Edit first copies the draft title into Title and the drafted description into "What should happen?", and creates nothing until Create ticket is pressed.
**Acceptance**
- [ ] After Edit first, Claude's drafted description is put into the "What should happen?" box, ready for you to change.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-184.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-184.1 skill:qa: Follow-up validation: on phone, tablet and web, press Edit first on 10 drafts and confirm the title and the full description land in the form, and that the edited text is what gets created.
- [ ] GYM-184.2 Function review: go through each function review line above and record the result.
---

## GYM-185 Developer panel: other developers see the list of names, with no Remove and no Give
**Layer:** 3 (Quality loop)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel
**Build**
- Asked for by Ryan: A developer who is not the owner sees the list of names with no Remove and no Give button. Confirmed by Ryan on 2026-12-05 when the answer was read back to him.
- This ticket records Ryan's final answer to open question 88 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 12 Developer panel, the "Who has developer status" section, at phone, tablet and computer sizes.
- For a developer who is not the owner, the section shows: its title, every name with its line (Owner, or Developer and tickets sent), no Remove button on any row, and no "Give developer status to a friend" button or friend list.
- The owner sees the section as the mockup shows it, with Remove on every row but their own, and the Give button.
- Data: developer status on the account (GYM-43.1). The Postgres rule lets any account with developer status read the list of developer accounts, and lets only the owner add or remove. Accounts without developer status can read nothing.
- Service: the give and remove calls refuse anyone but the owner, even if called directly (GYM-77.9, already written).
- Ticket text to change: add to GYM-77 (after) and to docs/tickets/GYM-98/12-developer-panel.md: "A developer who is not the owner sees the list of names, read only." GYM-43 gains the same sentence.
- Open point: Ryan has not said whether the helper sentence "Friends you add can open this panel and send tickets and suggestions. The owner cannot be removed." still shows to a developer who cannot add anyone.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function is tested 10 times, and the layout is checked 10 times at phone, tablet and computer sizes (GYM-100 rule).
- Sign in as a developer who is not the owner: the list shows every name, with no Remove and no Give button. 10 times per size.
- Sign in as the owner: Remove and Give are there and work as GYM-77 says.
- Call the give and remove service as the other developer, outside the app: both are refused, and the list does not change.
- Edge cases: the owner gives status while the other developer has the panel open (the new name shows after a refresh, still with no buttons); the owner removes that developer while they are looking at the list (they lose the panel at once, GYM-77 function 8); a list with only the owner in it; a long list of names at phone size (no gap where the buttons would be, nothing cut off); a normal account sees no panel and can read no names.
**Function review** (each is checked before release, per GYM-80)
- A developer who is not the owner can read who has developer status and cannot give or remove it, on screen or by any other route.
**Acceptance**
- [ ] A developer who is not the owner sees the names of who has developer status, with no Remove and no Give button.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-185.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-185.1 skill:qa: Follow-up validation: on phone, tablet and web, sign in as a developer who is not the owner 10 times and confirm the names show with no Remove and no Give, and that give and remove are refused on the server.
- [ ] GYM-185.2 Function review: go through each function review line above and record the result.
---
## GYM-223 Developer panel: creating a ticket is safe to send twice and never holds the database while GitHub works
**Layer:** 3 (Quality loop)
**Skills:** `skill:rust-service`, `skill:postgres`, `skill:qa`
**Storyboard step:** 12 Developer panel
**Build**
- Found at the server wave 2 merge on 2026-12-08 (follow-up in the decision log): `create_ticket` holds a database transaction open over the GitHub call, so a timeout can leave a GitHub issue with no ticket row and a resend can open a second issue. Wave 3 work, ticket number given by the ticket audit (GYM-211). Builds on GYM-43.3 and GYM-77.3 (`docs/changes/GYM-43.3-server2-dev-api.md`).
- `POST /v1/dev/tickets` in three steps with no transaction open while GitHub works: reserve the client_id in a new table (migration 10600 `dev_ticket_creates`, short transaction); GitHub (the tickets file entry, then the issue, both carrying a hidden client_id marker); then fill in the reservation and write the `dev_tickets` row (short transaction).
- A resend answers the first ticket. A reservation still pending is waited on briefly, then 503 (try again). One pending for too long is taken over and looks for the issue by its marker before creating again, so two issues are never opened for one client_id.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: create, resend after success, resend while the first is at GitHub, resend after a GitHub timeout, takeover of a stale reservation.
- Edge cases: GitHub down (nothing half-written that blocks a later try), two different client_ids at the same moment (two numbers, never the same one).
**Function review** (each is checked before release, per GYM-80)
- One client_id makes at most one GitHub issue and one ticket row, whatever is resent.
**Acceptance**
- [ ] Sending Approve twice, or after a timeout, never makes a second issue. Right?
- [ ] Nothing in this ticket ships to production until GYM-223.1 has passed.
**Skill tasks**
- [ ] GYM-223.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-223.2 Function review: go through each function review line and record the result.
---
# Layer 4: Social and AI

## GYM-12 Progress photo tracker
**Layer:** 4 (Social and AI)
**Skills:** `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** ☰ menu → Profile → Progress photos
**Build**
- Decided 2026-12-07: the X on a progress photo asks first (Remove, Cancel), then removes it. Add a progress photo on Profile asks which pose first (Front, Side, Back) (docs/changes/GYM-201-profile.md).
- Changed by Ryan on 2026-12-05, see GYM-173: The first build compares last time with today only. Picking any two photos to compare is left out for now. Where this ticket says something different, GYM-173 wins.
- Changed by Ryan on 2026-12-05, see GYM-174: A progress photo always keeps the date it was added. The date can never be edited. Where this ticket says something different, GYM-174 wins.
- Changed by Ryan on 2026-12-05, see GYM-176: On Free, the side by side photos are locked too. Free sees only today's photo and the all photos list. Is that right? Where this ticket says something different, GYM-176 wins.
- Updated by GYM-94 (2026-12-04): comparing progress photos needs Pro.
- Progress check (2026-11-30): the user poses (front, side, back or flexed) with an outline of the last photo to line up, takes today's photo, and the app compares it with the previous one and says, by body area, where they gained muscle or toned up. It is labelled as an estimate from two photos, not a measurement. Photos stay private unless the user chooses to post the comparison to friends. Where the photos are analysed and stored follows the same open decision as coach videos (GYM-47, and the future idea in GYM-50).
- Add a progress photo from the camera or camera roll. It is saved with today's date (editable) and the latest body weight from GYM-11.
- A timeline grid of all progress photos, newest first, each labelled with its date and body weight.
- A compare view: pick any two photos and see them side by side, with the date range and the weight change between them.
- These photos are private to the user and are separate from the profile picture.
**Acceptance**
- [ ] Adding a photo saves a `ProgressPhoto` with its date and weight, and it survives a restart.
- [ ] The timeline shows every photo in date order.
- [ ] The compare view shows two chosen photos side by side with the correct weight change and number of days.
- [ ] A photo can be deleted, and it disappears from the timeline and from storage.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-12.1 `skill:device` Capture or pick progress photos
- [ ] GYM-12.2 `skill:postgres` Private storage bucket for progress photos
- [ ] GYM-12.3 `skill:expo-app` Timeline grid and side-by-side compare view
- [ ] GYM-12.4 `skill:ai` Compare today's photo with the previous one and describe the change by body area, with the estimate warning and no comments on anything but muscle and tone
- [ ] GYM-12.5 `skill:qa` Follow-up validation: photos are private by default, posting is opt-in, the comparison is sensible on test photo pairs, and a deleted photo is gone from storage

---

## GYM-20 Friends and opt-in stat sharing
**Layer:** 4 (Social and AI)
**Skills:** `skill:auth`, `skill:device`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** ☰ menu → Friends & challenges, and Profile
**Build**
- Decided 2026-12-07: Remove friend and Block ask first (a sheet with the action and Cancel) (docs/changes/GYM-153-social.md).
- Decided 2026-12-08: search by name#tag only finds people with "Let people find me" on (off by default); kept as is (see GYM-158).
- Changed by Ryan on 2026-12-05, see GYM-157: Everyone sees From Facebook on Social, and tapping it lets them connect their Facebook account. Where this ticket says something different, GYM-157 wins.
- Changed by Ryan on 2026-12-05, see GYM-163: The contacts consent screen ships with the mockup wording, three headings plus the Profile line, and the Facebook and Share screens get headings too. Where this ticket says something different, GYM-163 wins.
- Changed by Ryan on 2026-12-05, see GYM-164: Profile gets a new card called Contacts, holding the contacts switch and the Delete my contact matches button. Where this ticket says something different, GYM-164 wins.
- Add friends by searching their profile name (or exact `name#tag`), name or email, or by sharing an invite link or QR code. The other person must accept. You can remove or block a friend at any time.
- **Facebook friend suggestions:** for users who signed in with Facebook (GYM-03), a "People you may know" list shows their Facebook friends who also use the app. Facebook only returns friends who use the app and also granted the friends permission, so non-users never appear; use the invite link for them. Suggestions still need a request and an accept; nothing is added automatically. Confirm the current Facebook Graph API supports this before building, and fall back to invite links if it doesn't.
- **Phone contacts:** an optional "Find friends from contacts" button.
  - Ask for contacts permission only when the user taps it, with a one-line reason first ("to find friends already on the app"). Support iOS's limited-access option, where the user picks only some contacts.
  - Matching: hash each contact's phone numbers and emails on the device and send only the hashes; the server compares them to hashed user phone numbers and emails and returns matches. Raw contacts are never uploaded or stored.
  - Contacts already on the app show under "People you may know", each needing a request and an accept.
  - Contacts not on the app get an "Invite" button that opens the phone's share sheet (text message, WhatsApp, email) with the invite link.
  - Add an optional phone number to Profile (GYM-11) so friends can find you by phone, plus a setting "Let people find me by phone or email" (on by default, can be turned off).
- **Sharing is opt-in and off by default.** In Profile → Sharing, each user turns on exactly what friends can see:
  - Workouts done (dates and exercises)
  - Stats (weights, reps, personal records)
  - Body weight trend
  - Progress photos
  - Join leaderboards (GYM-21)
- A friend's profile page shows only what they turned on. Anything off shows as "Private."
- **Clear, short consent screens.** Before the app touches Facebook friends or phone contacts, show one screen that says exactly what happens, in plain words, three lines at most, with two equal-sized buttons. Use this exact copy (`{AppName}` = the app's name):

  **Find friends from your contacts**
  - We check which of your contacts already use {AppName}.
  - Your contacts are scrambled on your phone first. We never upload or keep your contact list.
  - Nobody is added or messaged unless you tap.

  Buttons: **Allow contacts** · **Not now**

  **Find friends from Facebook**
  - We see which of your Facebook friends also use {AppName}.
  - We never post to Facebook or message your friends.
  - You can turn this off anytime in Settings → Privacy.

  Buttons: **Connect Facebook** · **Not now**

  **Share with friends** (shown the first time someone adds a friend)
  - Everything is private until you turn it on.
  - Pick exactly what friends can see: workouts, stats, body weight, progress photos, leaderboards.
  - Change it anytime in Settings → Privacy.

  Buttons: **Choose what to share** · **Keep everything private**
- Only after the user taps the allow button does the phone's own permission prompt appear. "Not now" never asks again in that session.
- **Settings → Privacy** shows one plain list of everything the user has allowed, each with an on/off switch and a one-line description, e.g. "Contacts: used only to find friends on {AppName}." It includes a "Preview what friends see" button and "Disconnect Facebook" and "Delete my contact matches" buttons.
- Notifications (each can be switched off): friend request, request accepted, a friend sets a new personal record.
- Enforced in the database with row-level security, not only in the app.
**Acceptance**
- [ ] A new user shares nothing until they turn something on.
- [ ] A friend sees exactly the categories turned on, and nothing else, even through the API.
- [ ] Turning a category off hides it from friends immediately.
- [ ] Non-friends can't see any of it. Removing or blocking a friend cuts off access immediately.
- [ ] A Facebook user sees their Facebook friends who use the app as suggestions, and users who didn't sign in with Facebook see no Facebook section.
- [ ] Each consent screen uses the exact copy above, fits on one phone screen without scrolling, and has two equal-sized buttons. "Not now" leaves everything off.
- [ ] Settings → Privacy lists every permission with a working switch; "Preview what friends see" matches what a friend actually sees.
- [ ] Contacts permission is requested only on tap. Matched contacts appear as suggestions, and the server never receives raw contact data (verify the network payload holds only hashes).
- [ ] Invite opens the share sheet with the invite link. Users who turned off "Let people find me" never appear in contact matches.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-20.1 `skill:postgres` Friendships, sharing settings and row-level security on shared data
- [ ] GYM-20.2 `skill:expo-app` Friends screens and the three consent screens using the exact copy
- [ ] GYM-20.3 `skill:device` Contacts permission on tap and on-device hashing of phone numbers and emails
- [ ] GYM-20.4 `skill:postgres` Hash-match RPC that returns matching users who allow being found
- [ ] GYM-20.5 `skill:auth` Fetch Facebook friends who use the app
- [ ] GYM-20.6 `skill:device` Invite link through the share sheet
- [ ] GYM-20.7 `skill:qa` API-level privacy tests: non-friends and switched-off categories return nothing

---

## GYM-21 Competitions with friends
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:postgres`
**Storyboard step:** ☰ menu → Friends & challenges
**Build**
- Changed by Ryan on 2026-12-05, see GYM-132: The Leaderboard exercise picker is only a search box and a list, with no chips and no muscle group drop-down. Correct? Where this ticket says something different, GYM-132 wins.
- Changed by Ryan on 2026-12-05, see GYM-147: There is no Report button on Leaderboard rows in the first build. Where this ticket says something different, GYM-147 wins.
- Changed by Ryan on 2026-12-05, see GYM-149: Held lifts get no video upload in the first build. The app team reviews them without a video. Where this ticket says something different, GYM-149 wins.
- Changed by Ryan on 2026-12-05, see GYM-152: A star on a weight class is only a saved marker on the weight class list. It changes nothing on the Leaderboard. Where this ticket says something different, GYM-152 wins.
- Changed by Ryan on 2026-12-05, see GYM-153: Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built. Where this ticket says something different, GYM-153 wins.
- Changed by Ryan on 2026-12-05, see GYM-154: What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-154 wins.
- Changed by Ryan on 2026-12-05, see GYM-155: How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden. Where this ticket says something different, GYM-155 wins.
- Changed by Ryan on 2026-12-05, see GYM-156: Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown. Where this ticket says something different, GYM-156 wins.
- Update 2026-12-02, asked for by Ryan (see GYM-65): the time slider has eleven stops, the same on the leaderboard, the Stats page and the Exercise page stats: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 3 years, 4 years and 5 years. This adds 3 years and 4 years and removes "All time". Where the text below lists the older stops, this line is the newer decision.
- **Leaderboards** among friends who opted in (GYM-20), by week and month:
  - Total volume (weight × reps)
  - Workout streak (days in a row with a logged workout)
  - Most improved (biggest % gain on a chosen exercise)
  - Personal records set
- **World ranking (opt-in):** a global leaderboard for users who turn on "Join the world ranking" (off by default, separate from the friends setting). Rankings per exercise (e.g. best bench press) and overall (volume, streaks, most improved), filterable by the same time ranges (default 90 days), and by body-weight class and age group for fair comparison. Shows only profile name#tag and the score, never real names or photos unless the user shares them. The same no-cheating rules apply (including the 20 lb rule), and the top 100 of each board can be reported by any user.
- **Leaderboard privacy (2026-11-30):** by default only you see your own row. Three separate switches sit under the ranking and again in Profile under privacy, all off by default: "Show me to the whole world" (everyone sees your name, tag and how much you lifted), "Show me in weight class rankings" (when off you only appear in the everyone ranking, because a class reveals your weight to within 10 lb), and "Show my lift divided by body weight" (when off, others still see how much you lifted, and the ratio column shows a dash).
- **Challenges:** any user can create one, choose a metric and a date range (e.g. "Most bench volume in December"), and invite friends. Live standings during it, a winner badge at the end.
- **Leaderboard columns** (friends and world):
  - **Total weight moved:** weight × reps × sets, added up (e.g. 100 lb × 10 reps × 5 sets = 5,000 lb). Shown per exercise and overall, by week, month and all time.
  - **Strength-to-body-weight ratio:** best lift ÷ the lifter's body weight, shown as "2.75×" (e.g. a 109 lb lifter squatting 300 lb = 2.75×, a 350 lb lifter squatting 300 lb = 0.86×), so people of different sizes compete fairly. Uses only body weight from users who share it; others show "—" and can't rank on this column.
  - Users can sort the board by either column.
- **Time ranges** on every board: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time. **The main leaderboard opens on the last 90 days.** Each range shows an **overall weight score** (total weight moved in that range) alongside the strength ratio.
- **Pick an exercise to compare on.** The leaderboard has a "Compare on" picker: All exercises (the default), the user's starred exercises as quick picks, and "Pick an exercise", which searches the whole library. With an exercise picked, the board ranks that one exercise (each row shows the lifter's best set, total weight moved and best set divided by body weight) for the chosen time range, and the Friends / World switch shows the same exercise against friends or against everyone who opted in.
- **The exercise picker.** "Pick an exercise" opens a sheet from the bottom on phones and a centered pop-up on tablet and desktop: a search box over the whole library, body-area chips to narrow it, then the user's starred exercises, their recent ones, and the full list from A to Z, with the current pick check-marked. Choosing one closes the picker and re-ranks the board, keeping the Friends / World choice, the time range and the weight class.
- **Weight classes.** Below the ranking, a "Weight class" drop-down lists classes from 100 lb to 500 lb in 10 lb steps, named by their top weight like wrestling (the 300 lb class is 291 to 300 lb; the 100 lb class is 100 lb and under; the 500 lb class is 491 lb and over), plus "All weight classes". It opens on the user's own class (from their latest weigh-in). The user can tick one class or several, for example the classes just above and below their own. In the open drop-down each class has a star; starred classes are listed first and also show as on/off buttons under the leaderboard. A "Clear weight class" button, in the open drop-down and beside the control, removes the filter and shows everyone, whatever they weigh. The class applies to both Friends and World, so a 300 lb lifter can see how they rank against every 300 lb lifter in the world.
- **Time range is a slider** with ten stops: 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time. It opens on 90 days.
- **Leaderboard layout, top to bottom:** Friends / World switch, the "Compare on" exercise picker, the time range slider, the ranking, then the weight class control (out of the way but still visible).
- Badges on the profile for wins and streaks.
- **No cheating.** Only logged sets count, and suspicious numbers never reach a leaderboard until they're checked:
  - **The 20 lb rule:** if a lift is more than 20 lb (9 kg) above that user's previous best for the exercise in one session, it's held from every leaderboard and the strength ratio until reviewed. It still saves to the user's own log and stats.
  - Also held: reps or weights beyond sensible limits for the exercise (e.g. a 60-rep max squat at bodyweight × 3), sets logged faster than they could be done, and body-weight changes of more than 10 lb in a week (which would skew the strength ratio).
  - A held entry shows "Pending review" to its owner. They can clear it faster by attaching a short video of the lift; Ryan or the app team approves or rejects it.
  - Anyone can report any entry in the top 100. Repeated rejected entries remove the user from leaderboards (their own stats stay).
**Acceptance**
- [ ] Friend leaderboards include only friends who turned on "Join leaderboards."
- [ ] Scores match the logged sets for the period.
- [ ] A challenge can be created, joined, shows live standings, and names a winner when it ends.
- [ ] Total weight moved matches weight × reps × sets summed over the logged sets (100 lb × 10 × 5 = 5,000 lb).
- [ ] Strength-to-body-weight ratio = best lift ÷ latest body weight, to two decimals; users not sharing body weight show "—" and aren't ranked on it.
- [ ] The board sorts by either column.
- [ ] The weight class drop-down lists 100 lb to 500 lb in 10 lb steps plus "All weight classes"; it opens on the user's own class; ticking several classes shows lifters from all of them together, for Friends and for World; starring a class keeps it at the top of the drop-down and as a button under the leaderboard; "Clear weight class" shows everyone.
- [ ] The time range slider has the ten stops from 1 day to all time, opens on 90 days, and the leaderboard controls appear in this order: Friends / World, exercise picker, time range, ranking, weight class.
- [ ] Picking an exercise on the leaderboard re-ranks the board for that exercise only; switching Friends / World and the time range keeps the picked exercise; "All exercises" returns to the overall board. Any exercise in the library can be picked.
- [ ] Every board offers 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time, opens on 90 days, and the overall weight score for each range matches the logged sets.
- [ ] A lift more than 20 lb over the user's previous best is held from all leaderboards until reviewed, but still appears in their own stats.
- [ ] Out-of-range reps or weights, too-fast sets and body-weight jumps over 10 lb a week are held too; a held entry shows "Pending review", and attaching a video lets the team clear it.
- [ ] Suspicious entries are flagged and left out of standings until reviewed.
- [ ] The world ranking shows only users who opted in, by profile name#tag, with weight-class and age filters; turning it off removes the user from every world board immediately.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-21.1 `skill:postgres` Leaderboard views and challenge tables, including total weight moved (weight × reps × sets), strength-to-body-weight ratio (best lift ÷ body weight) and an overall weight score for 1 day, 7 days, 30 days, 90 days, 180 days, 275 days, 1 year, 2 years, 5 years and all time
- [ ] GYM-21.2 `skill:expo-app` Leaderboard and challenge screens per the mockup, with Total weight moved and Strength ratio columns and sorting
- [ ] GYM-21.3 `skill:postgres` No-cheating checks: the 20 lb rule (lift more than 20 lb over previous best), out-of-range reps and weights, too-fast sets, body-weight jumps over 10 lb a week; hold flagged entries from leaderboards until reviewed
- [ ] GYM-21.6 `skill:expo-app` "Pending review" label on held entries, optional video proof upload, and an admin review queue (approve or reject)
- [ ] GYM-21.4 `skill:postgres` World ranking: opt-in setting (off by default, so only you see your own row) plus a separate weight-class setting (off by default; users who leave it off never appear inside a class) and a separate ratio-sharing setting (off by default; a hidden ratio is never sent to other users and shows as a dash), per-exercise and overall boards for every time range (30 days to all time, default 90 days), weight-class and age filters, materialised views refreshed on a schedule
- [ ] GYM-21.5 `skill:expo-app` Friends / World switch on the leaderboard, with filters and a Report button on top-100 entries; under the ranking, three switches, mirrored in Profile: Show me to the whole world, Show me in weight class rankings, and Show my lift divided by body weight
- [ ] GYM-21.7 `skill:qa` Follow-up validation: check every function in this ticket (Competitions with friends) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-19 AI coach
**Layer:** 4 (Social and AI)
**Skills:** `skill:ai`, `skill:device`, `skill:expo-app`
**Storyboard step:** ☰ menu → AI coach (also a "Ask the coach" button in the player)
**Build**
- Decided 2026-12-08: the AI coach uses Claude Sonnet 5.5 (claude-sonnet-5-5) for everything, capped at 30 messages a day per Pro user.
- Changed by Ryan on 2026-12-05, see GYM-179: For now the AI coach's replies are text only. Nothing is read out loud, even when you ask with Talk. Where this ticket says something different, GYM-179 wins.
- Changed by Ryan on 2026-12-05, see GYM-195: There is one goal only. You pick it in Workout settings, and Home shows it as the focus tag. No separate weekly focus. Where this ticket says something different, GYM-195 wins.
- Changed by Ryan on 2026-12-05, see GYM-196: The AI coach has one button, Add to today's workout. There is no separate Apply to workout button. Where this ticket says something different, GYM-196 wins.
- Talk and video (2026-11-30): a Talk button lets the user speak to the coach out loud and hear the answer. Add a video lets the user send a clip of a lift; the coach analyses the form and answers with what looks good, what to fix and at which moments in the clip, and can compare with the next video. The not-medical-advice line stays under every answer. Needs a decision on where videos are stored, for how long, and consent before upload.
- A chat screen where you can type or talk (hold-to-talk microphone; replies can be read aloud).
- The coach answers using the user's own data, read server-side: goal, weekly focus and style (GYM-38), recent sessions and set logs, favorites, body weight trend, and the exercise library. It only suggests exercises that exist in the library.
- What it can do:
  - **Workout suggestions:** "What should I do today?" gives a list of exercises that fit the routine (e.g. push-pull alternation) and avoids muscle groups trained in the last 48 hours. Each exercise is a tappable card that opens the player.
  - **Sets and reps:** suggests sets, reps and weight per exercise based on last session (e.g. "You hit 8 × 135 three times; try 140 for 6–8"). An "Apply to workout" button fills those numbers into the player's picker.
  - **Improve training:** weekly summary on request: volume per muscle group, stalls (same weight 3+ sessions), neglected groups, and one or two concrete changes.
- Answers are short and specific, with numbers. Conversation history is saved in `CoachMessage` so it remembers earlier chats.
- Safety: it doesn't diagnose injuries. If a user mentions pain or a medical condition, it suggests stopping that exercise and seeing a professional. A one-line note says it isn't medical advice.
- Needs a connection; when offline, the screen says so and keeps a draft.
- The AI call runs on your server (an edge function), so the API key is never in the app. Per-user daily message limit to control cost.
**Acceptance**
- [ ] Asking "what should I do today?" returns only library exercises that fit the routine and skip groups trained in the last 48 hours.
- [ ] Set and rep suggestions use the user's real last-session numbers, and "Apply to workout" fills the player correctly.
- [ ] Voice input transcribes and sends; read-aloud plays the reply.
- [ ] Mentioning pain triggers the safety response.
- [ ] The API key isn't in the app bundle, and the daily limit is enforced.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-19.1 `skill:ai` Coach edge function that reads the user's routine, logs, favorites and body weight, with a daily limit
- [ ] GYM-19.2 `skill:ai` Coach prompts: library-only exercises, 48-hour muscle rest rule, safety response
- [ ] GYM-19.3 `skill:expo-app` Chat screen per the mockup with exercise cards
- [ ] GYM-19.4 `skill:device` Hold-to-talk voice input and read-aloud replies
- [ ] GYM-19.5 `skill:expo-app` Apply to workout fills the player's sets and reps
- [ ] GYM-19.6 `skill:qa` Follow-up validation: check every function in this ticket (AI coach) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-25 Share workouts, routines and rep schemes
**Layer:** 4 (Social and AI)
**Skills:** `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** player, Saved workouts, Social
**Build**
- Share any saved workout, routine (e.g. a push-pull day) or rep scheme (e.g. 5 × 5, pyramid 10-8-6-4-2) as a link or QR code, or post it to friends' activity.
- Opening a shared link shows a preview (exercises, sets, reps, who shared it) and a "Save to my workouts" button. Saving makes a copy the user can edit.
- Shared items show how many people saved them. The sharer can stop sharing at any time; existing copies stay with whoever saved them.
- Respects privacy settings: sharing an item never shares the sharer's weights or stats unless they choose to include them.
**Acceptance**
- [ ] A shared link opens on iPhone, Android and the web, previews correctly and saves a copy.
- [ ] Editing a saved copy doesn't change the original.
- [ ] Stopping sharing disables the link.
- [ ] Weights and stats are left out unless the sharer ticks "Include my numbers".
**Skill tasks** (each becomes its own issue)
- [ ] GYM-25.1 `skill:postgres` `shared_items` table (workout, routine, rep scheme), share links, save counts and copies
- [ ] GYM-25.2 `skill:expo-app` Share and Save to my workouts screens, including the preview
- [ ] GYM-25.3 `skill:device` Share sheet, QR code and deep links that open the app or the web version
- [ ] GYM-25.4 `skill:qa` Follow-up validation: check every function in this ticket (Share workouts, routines and rep schemes) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-26 User form videos and YouTube links on each exercise
**Layer:** 4 (Social and AI)
**Skills:** `skill:device`, `skill:expo-app`, `skill:postgres`
**Storyboard step:** 5 (player, a "Videos" section under the comments)
**Build**
- On each exercise, users can add a YouTube link or upload a short video of themselves doing it (up to 60 seconds, compressed on the phone).
- Videos show as a row of thumbnails; YouTube links play in an embedded player.
- Each video has likes and Report, like comments (GYM-15). Reports notify the admin; nothing is hidden automatically.
- Uploaders can delete their own videos. Uploaded videos are public on that exercise, and the upload screen says so before posting.
**Acceptance**
- [ ] A YouTube link and an uploaded video both appear and play on iPhone, Android and the web.
- [ ] Uploads over 60 seconds are blocked with a message; uploads are compressed before sending.
- [ ] Report notifies the admin, and delete removes the file from storage.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-26.1 `skill:postgres` `exercise_videos` table, storage bucket, likes and reports
- [ ] GYM-26.2 `skill:device` Record or pick a video, trim to 60 seconds and compress on the phone
- [ ] GYM-26.3 `skill:expo-app` Videos row in the player with YouTube embed, upload flow and the public notice
- [ ] GYM-26.4 `skill:qa` Follow-up validation: check every function in this ticket (User form videos and YouTube links on each exercise) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

---

## GYM-46 Leaderboard privacy switches
**Layer:** 4 (Social and AI)
**Skills:** `skill:postgres`, `skill:expo-app`, `skill:qa`
**Storyboard step:** Social
**Build**
- Decided 2026-12-07: the Leaderboard opens on Friends, with all three privacy switches off.
- By default only the user sees their own row on any leaderboard.
- Three separate switches, all off by default, under the ranking and again in Profile under privacy: "Show me to the whole world" (name, tag and how much was lifted), "Show me in weight class rankings" (off means the user only appears in the everyone ranking, because a class reveals body weight to within 10 lb), and "Show my lift divided by body weight" (off means others see how much was lifted and a dash in the ratio column).
- Hidden values are never sent to other users' devices; the server leaves them out.
**Acceptance**
- [ ] A new account is invisible to everyone else on every leaderboard until a switch is turned on.
- [ ] With the ratio switch off, other users see a dash and the ratio is not in the data sent to them.
- [ ] With the weight class switch off, the user never appears inside any class for other users.
- [ ] The switches under the leaderboard and in Profile always show the same state.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-46.1 `skill:postgres` Three sharing settings per user, off by default, enforced in the leaderboard views and row-level rules so hidden rows and ratios never leave the server
- [ ] GYM-46.2 `skill:expo-app` The three switches under the ranking and in Profile, the "only you see this row" label, and the dash for hidden ratios
- [ ] GYM-46.3 `skill:qa` Follow-up validation: with two test accounts, check every combination of the three switches from the other account's view, and inspect the data sent to confirm nothing hidden is included

---

## GYM-47 AI coach: talk and video form check
**Layer:** 4 (Social and AI)
**Skills:** `skill:research`, `skill:ai`, `skill:expo-app`, `skill:qa`
**Storyboard step:** Coach
**Build**
- Decided 2026-12-08: video form check is out of the first release.
- Changed by Ryan on 2026-12-05, see GYM-179: For now the AI coach's replies are text only. Nothing is read out loud, even when you ask with Talk. Where this ticket says something different, GYM-179 wins.
- Coach is a button in the bottom bar (GYM-02), so it is always one tap away.
- Talk: a microphone button lets the user speak to the coach and hear the answer, as well as typing.
- Add a video: the user sends a clip of a lift. The coach analyses the form and answers with what looks good, what to fix and at which moments in the clip, and compares with the next video of the same exercise.
- Consent before the first upload, with a plain statement of where the video is kept and for how long, and a way to delete it. The not-medical-advice line stays under every answer.
- Research first: which speech and video analysis services work in an Expo app, what they cost per use, how accurate form feedback is, and the privacy rules for storing workout videos.
**Acceptance**
- [ ] A spoken question gets a spoken and written answer on iPhone, Android and web.
- [ ] A video of a lift gets feedback tied to moments in the clip, and the user can delete the video afterwards.
- [ ] No video is uploaded before consent is given.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-47.1 `skill:research` Compare speech and video form-analysis options for Expo: accuracy, cost per use, video length limits, storage and privacy rules; recommend one of each
- [ ] GYM-47.2 `skill:ai` Coach video analysis: send the clip, return feedback with timestamps, compare with the previous video of the same exercise, and keep the safety rules
- [ ] GYM-47.3 `skill:expo-app` Talk button, Add a video (record or choose), the consent screen, the video message and the form check reply per the mockup
- [ ] GYM-47.4 `skill:qa` Follow-up validation: test talk and video on iPhone, Android and web with good-form and bad-form clips, check the feedback is sensible, consent is asked first, and deleted videos are really gone

## GYM-78 Leaderboard after a workout: Finish or Ask AI for a critique, and a back button
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:ai`, `skill:qa`
**Storyboard step:** 7 Leaderboard (after 6 Stats), leading to 3 Home or 10 AI coach
**Build**
- Changed by Ryan on 2026-12-05, see GYM-177: A coach workout you accept shows at the top of Saved workouts inside Pick exercises, and Home stays exactly as it is. Where this ticket says something different, GYM-177 wins.
- Asked for by Ryan on 2026-12-02: when you get to the Leaderboard there should not be a Resume button. It should say Finish, which brings you back Home, or let you ask the AI for a critique that reviews your workout and sets up your next workout. There should also be a back button in the upper left. Mockup boards: "7 Leaderboard" and "10 AI coach".
- When the Leaderboard is reached at the end of a workout (Finish, then Stats, then Done, GYM-72, GYM-76, GYM-73), the "workout in progress, Resume" bar is not shown.
- In its place a bar floats above the bottom bar (bottom right on tablet and web) with two buttons: "Finish" and "Ask AI for a critique".
- Finish closes out the workout and goes Home.
- Ask AI for a critique opens the AI coach with the workout just done already loaded. The coach opens with a critique of that workout in plain words (what went well, what to change, anything that looks off against earlier sessions) and a proposed next workout (exercises, sets, reps and weights) for the next time.
- The user can accept the proposed workout as it is, change it by talking to the coach, or leave it. An accepted workout is saved and offered on Home and on the Workout tab the next time.
- The critique is advice, not medical advice, and says so. It follows the references rule (physical therapist recommended sources) for any claim about exercise technique.
- A back button sits in the upper left of the Leaderboard and returns to Stats for that workout.
- When the Leaderboard is opened from the bottom bar with no workout just finished, the floating bar is not shown and the top bar is the normal one. (The mockup always shows the bar and the back button, because it cannot tell how the screen was opened.)
**Acceptance**
- [ ] After a finished workout the Leaderboard shows no Resume bar.
- [ ] Finish goes Home and the workout is closed.
- [ ] Ask AI for a critique opens the coach with a critique of the workout just done and a proposed next workout.
- [ ] Accepting the proposed workout saves it and it is offered the next time.
- [ ] The back button returns to Stats for that workout.
- [ ] Opened from the bottom bar with no workout just done, the Leaderboard shows no floating bar.
- [ ] It works on phone, tablet and web.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-78.1 `skill:expo-app` Leaderboard after a workout: no Resume bar, floating Finish and Ask AI for a critique, back button to Stats, shown only when arriving from a finished workout
- [ ] GYM-78.2 `skill:ai` Critique of the workout just done and a proposed next workout, with accept, change and save
- [ ] GYM-78.3 `skill:expo-app` AI coach screen opened from the Leaderboard shows the critique and the proposed workout, and an accepted workout is offered on Home and the Workout tab
- [ ] GYM-78.4 `skill:qa` Follow-up validation: on phone, tablet and web, finish a workout, reach the Leaderboard, check there is no Resume, check Finish goes Home, check the critique matches the workout done and the proposed workout can be accepted and shows up next time, and check the back button

## GYM-79 AI coach: the name everywhere, and every button on the page works
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:ai`, `skill:device`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Decided 2026-12-07: Finish and go Home just goes Home; the "About (exercise name): " text goes in front of a typed draft (GYM-133); one short chat line after Change it; video limits 60 seconds and 100 MB stay as placeholders (GYM-47); Your next workout shows for every Pro person, the critique only when opened with Ask AI for a critique (GYM-78) (docs/changes/GYM-78-coach.md).
- Asked for by Ryan on 2026-12-02 while using the AI coach page on his phone: call it AI coach, and make sure all the buttons work. It builds on the earlier AI coach tickets and on GYM-78 (critique and next workout). Mockup board: "10 AI coach".
- The name is "AI coach" everywhere: the bottom bar tab (it said "Coach"), the side navigation on tablet and web, the page title, the message box ("Message the AI coach") and any button that leads there ("Ask the AI coach" on the Leaderboard).
- Quick questions: "Plan my week", "Swap an exercise" and "How many sets?" each send that question and the AI coach answers it from the user's logs, routine and favorites.
- Message box and Send: typing a message and pressing Send, or Enter, sends it. The message shows in the chat, the answer follows, and the box clears. An empty message is not sent.
- Talk: tapping it starts listening and shows that it is listening. Tapping again stops, and what was said is put in the message box so the user can check it before sending. Microphone permission is asked the first time, and a refusal shows a clear message.
- Add a video: opens the device's video picker or camera. The chosen video shows in the chat, and the AI coach replies with a form check that names what looks good and what to fix, with the time of each point. Size and length limits are stated before upload.
- Add to today's workout: on an answer that suggests exercises, adds them to today's workout and can be undone.
- Use this next time, Change it, Undo, and Finish and go Home on the next-workout card work as described in GYM-78.
- Every answer carries the "not medical advice" line where it gives training advice.
- Function review: before this ticket is closed, every control on the AI coach page is listed and checked (it does what its label says, it shows a clear message when it cannot, and it works on a slow connection), and the list with the result of each check is written in `docs/reviews/`.
**Acceptance**
- [ ] No screen says "Coach" alone; the tab, navigation, title and buttons all say "AI coach".
- [ ] Each of the three quick questions gets an answer based on the user's own data.
- [ ] Send and Enter both send; an empty message does not.
- [ ] Talk listens, shows that it is listening, and puts the words in the message box.
- [ ] Add a video uploads a chosen video and returns a form check.
- [ ] Add to today's workout adds the suggested exercises and can be undone.
- [ ] The function review is written, lists every control on the page, and every control passed.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-79.1 `skill:expo-app` Rename to "AI coach" in the bottom bar, side navigation, titles, message box and buttons
- [ ] GYM-79.2 `skill:ai` Quick questions and typed messages answered from the user's logs, routine and favorites
- [ ] GYM-79.3 `skill:device` Talk: microphone permission, listening state, and speech to text into the message box
- [ ] GYM-79.4 `skill:device` Add a video: picker or camera, limits, upload, and the form-check reply
- [ ] GYM-79.5 `skill:expo-app` Add to today's workout from an answer, with undo
- [ ] GYM-79.6 `skill:qa` Function review and follow-up validation: list every control on the AI coach page, check each one on phone, tablet and web, and write the result in `docs/reviews/`

---

## GYM-147 Leaderboard: no Report button in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): "No Report button on the Leaderboard in the first build."
- This ticket records Ryan's final answer to open question 48 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the ranked rows, Friends and World. No row has a Report button, link or menu item. The rows match the mockup.
- No table, field or service call for reporting a Leaderboard entry is built in the first build.
- The no-cheating holds in GYM-21 stay (the 20 lb rule and the other checks, with review by the app team). Only reporting by users is left out.
- Report on comments (GYM-15) and on videos (GYM-26) is not changed by this.
- Ticket text to change: GYM-21, remove "and the top 100 of each board can be reported by any user". Line 2589, remove "Anyone can report any entry in the top 100." and mark it as later, not in the first build. Line 2611 (GYM-21.5), remove "and a Report button on top-100 entries". GYM-98 Leaderboard file, move the question into a build line.
- Open point: also says "Repeated rejected entries remove the user from leaderboards". With no user reports, this would rest on the app team's review of held lifts only. Ryan has not said whether that line stays.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check done 10 times: open the Leaderboard on Friends and on World, with All exercises and with one exercise, and confirm no row in the top 100 or below has a Report control.
- Edge cases: the user's own row; a row in the top 3; row 100 and row 101; a long press or right click on a row shows no Report; each of the eleven time ranges; with a weight class picked; a held "Pending review" row seen by its owner.
- Check that Report still works on a comment, so nothing else was removed by mistake.
- Layout checked 10 times at phone, tablet and computer sizes: rows show the lifter, best set, weight moved and ratio with no empty gap where a button would be.
**Function review** (each is checked before release, per GYM-80)
- No Leaderboard row offers Report in the first build, and held-lift review by the app team still works.
**Acceptance**
- [ ] There is no Report button on Leaderboard rows in the first build.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-147.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-147.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that no Leaderboard row has a Report control and that GYM-21 no longer asks for one.
- [ ] GYM-147.2 Function review: go through each function review line above and record the result.
---

## GYM-149 Leaderboard: no video proof on held lifts in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "No video proof in the first build."
- This ticket records Ryan's final answer to open question 50 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the user's own row. A held lift shows the "Pending review" label to its owner only. There is no "Add a video" button and no upload anywhere on the row.
- The 20 lb rule and the other hold checks in GYM-21 stay as they are. A held lift stays out of the ranks and the ratio, and still shows in the owner's own log and stats.
- The app team approves or rejects a held lift from the admin review queue, using the logged numbers only.
- Data: the hold status on the logged set stays (for example a review_status field with held, approved, rejected). No video file, no storage bucket and no video field are made for this.
- Change GYM-21 to: "A held entry shows "Pending review" to its owner. Ryan or the app team approves or rejects it. Video proof is not in the first build (Ryan, 2026-12-04)."
- Change GYM-21 to end at "a held entry shows "Pending review"." Change GYM-21.6 to drop "optional video proof upload".
- Open point: Ryan has not said where the app team sees the review queue (the Developer panel or somewhere else).
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the row layout is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Log a lift 21 lb over the previous best: the owner's row shows "Pending review" and no video control. Log a lift exactly 20 lb over: it is not held. A second account never sees the label or the held lift. Approve the held lift: it joins the ranks and the label goes. Reject it: it stays out of the ranks and stays in the owner's own log. Search the built app for any video upload on the Leaderboard and find none. Edge cases: two held lifts on the same exercise, a held lift on a very small phone where the label must not push the numbers off the row, a held lift while offline.
**Function review** (each is checked before release, per GYM-80)
- A held lift shows the label to its owner, offers no video upload, and is approved or rejected by the team without a video.
**Acceptance**
- [ ] Held lifts get no video upload in the first build. The app team reviews them without a video.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-149.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-149.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a held lift shows "Pending review" to its owner only, has no video control, and clears only by team approval.
- [ ] GYM-149.2 Function review: go through each function review line above and record the result.
---

## GYM-150 Leaderboard on Free: locked card only, no numbers
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Decided 2026-12-07: 7a Weight class on the Free plan shows the locked card.
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): the locked card heading is "Unlock with Pro to see the Leaderboard", not "Leaderboards are part of Pro". The sample card on 2a Go Pro uses the same words. After paying from this card the full Leaderboard opens (GYM-75). Where this ticket gives the older heading, this line wins.
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "A Free user sees only the locked card on the Leaderboard, with no numbers."
- This ticket records Ryan's final answer to open question 51 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard for a Free account, from the bottom bar, the tablet rail, the desktop side menu, and from Done on the Free finish summary (his answer to Q46).
- The page shows one locked card: the heading "Leaderboards are part of Pro", the line "Go Pro to see how you rank against friends and the world", and a Go Pro button that opens 2a Go Pro.
- Nothing else shows: no ranks, no own row, no own best set, no Compare on buttons, no time range, no weight class area, no switches. Screen 7a Weight class cannot be opened on Free.
- Changed by Ryan on 2026-12-05, see GYM-145: the locked card also has a Done button that goes to Home, so a Free user can leave the locked Leaderboard after a workout. Where this ticket says nothing else shows, GYM-145 wins for the Done button. (Found by the GYM-100.5 check.)
- The server checks the plan. For a Free account the ranking call returns no rows at all, so no number reaches the device.
- The sentence "You can still see your own best set" is removed from the sample locked card on 2a Go Pro and from the mockup, so the sample matches the real card.
- No ticket text has to change its meaning. Add a note to GYM-94: "On the Leaderboard this means no numbers at all, not even the user's own best set (Ryan, 2026-12-04, Q51)."
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the locked card layout is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Open the Leaderboard on a Free account from each way in: only the locked card shows. Look at the data sent to the device and confirm it holds no ranks and no best set. Go Pro opens 2a Go Pro. After a test purchase the full Leaderboard opens. Go back to Free and the card is back. The words "your own best set" appear nowhere in the app. Edge cases: a Free account with lifts logged, a Free account with none, a lapsed Pro account, a direct web link to the Leaderboard or to 7a on Free, a slow connection (no numbers flash before the card shows).
**Function review** (each is checked before release, per GYM-80)
- A Free account gets the locked card and Go Pro on the Leaderboard and never receives or sees a number.
**Acceptance**
- [ ] On Free, the Leaderboard shows only the locked card and Go Pro. No numbers, not even your own best set.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-150.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-150.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a Free account sees only the locked card on the Leaderboard and that no leaderboard numbers are sent to the device.
- [ ] GYM-150.2 Function review: go through each function review line above and record the result.
---

## GYM-151 Leaderboard: lifts logged on Pro stay after cancelling, lifts logged on Free show only once Pro is paid again
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): if the person cancels a second time, the lifts from Free time go out of view again. Nothing is deleted, and they come back whenever the person is on Pro.
- Decided by Ryan on 2026-12-05 (open points walk): the privacy switches on Profile (hide my ratio, hide my weight class, hide my age group) still work on Free.
- Asked for by Ryan: 2026-12-05, by voice, his own answer, confirmed on the read back: rows a person earned while Pro stay on the Leaderboard after they cancel, because they paid for Pro when they set them. Lifts done on Free do not show. When the person pays for Pro again, the lifts from their Free time show up: "the free time now shows up".
- This ticket records Ryan's final answer to open question 52 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7 Leaderboard, the ranked list as other people see it. This is a server rule, with no new control on screen.
- Data: each logged set (SetLog, or its WorkoutSession) stores whether the account was on Pro when it was logged, for example logged_on_pro true or false. The server sets it from the plan table. The device cannot set it.
- Ranking query (GYM-68.1, GYM-21.1): a set counts for other people when it was logged on Pro, or when the owner is on Pro now. A set logged on Free by a user who is on Free now is left out and is not sent to anyone else.
- Paying for Pro again: from the moment Pro is active, the lifts logged during the Free time count on the Leaderboard too, with their real dates, so they fall into the right time range. Nothing has to be logged again.
- Pro lasts to the end of the paid period (his answer to Q17). Sets logged after cancelling but before the period ends count as logged on Pro.
- The three privacy switches in GYM-46 still apply. A row shows only to the people those switches allow. The held lift rule in GYM-21 also still applies to lifts from the Free time when they start to show.
- The user who went back to Free still sees only the locked card on their own Leaderboard (Q51). Other people can still see that user's Pro rows.
- Change GYM-94 to: "Going back to Free never deletes data. Leaderboard rows from lifts logged while on Pro stay visible to others. Lifts logged on Free are kept but do not show on any leaderboard until the user pays for Pro again, and then they show too (Ryan, 2026-12-05, Q52)."
- Answered on 2026-12-05, see the decision lines under Build. Was: if the user pays for Pro again and later cancels a second time, do the lifts from the earlier Free time stay in view or go out of view again? Ryan has not said. Until he does, build the rule above as written (they go out of view again, and nothing is deleted).
- Answered on 2026-12-05, see the decision lines under Build. Was: a user on Free cannot open the Leaderboard or the switches under it. GYM-98 (file 07-leaderboard.md) already says the same three switches stay usable in Profile on Free, so a lapsed user can still hide their old rows. Ryan has not spoken to this himself. Confirm with him.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the list layout is checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). With two accounts: A on Pro logs a lift with sharing on, and B sees the row. A cancels and the paid period ends: B still sees the same row with the same numbers. A logs a bigger lift on Free: B still sees the old row and the old numbers, and the new lift is not in the data sent to B. A pays for Pro again: B now sees the bigger lift from the Free time, with its real date, and the totals for "weight moved" go up to match. Totals count only the sets that are allowed to show at each step. A's own log and stats history hold every lift at every step. Edge cases: a lift logged on the last paid day and on the first Free day, a lift logged offline on Pro that syncs after Pro has ended (it goes by the time it was logged), a lift logged offline on Free that syncs after Pro is paid again (it shows), a user who was never Pro (no row at all, then all their lifts show once they pay), a Free-time lift that is over the 20 lb rule (it is held for review when it starts to show, not ranked), a held lift from the Pro time, a Free-time lift that is older than the chosen time range when Pro is paid again (it shows only in the longer ranges), a Pro row that ages out of the chosen time range, a failed or refunded payment (the Free-time lifts do not show), the user turning "Show me to the whole world" off after cancelling (the row goes at once), paying again with the switches off (nothing shows to others), Friends and World, and weight class rankings.
**Function review** (each is checked before release, per GYM-80)
- Other people see a lapsed user's Pro lifts and never their Free lifts, the Free-time lifts show once Pro is paid again, the privacy switches still win, and nothing is deleted.
**Acceptance**
- [ ] Lifts logged on Pro stay on the Leaderboard after you cancel. Lifts logged on Free stay hidden, then show once you pay for Pro again.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-151.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-151.1 skill:qa: Follow-up validation: with two test accounts on phone, tablet and web, check 10 times that rows logged on Pro stay visible after cancelling, rows logged on Free do not show, and the Free-time rows show once Pro is paid again, and inspect the data sent at each step.
- [ ] GYM-151.2 Function review: go through each function review line above and record the result.
---

## GYM-152 Weight class stars: a saved marker on the 7a list only, nothing on the Leaderboard
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7a Weight class
**Build**
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "A starred weight class does nothing on the Leaderboard; the star is only a saved marker on the weight class list."
- This ticket records Ryan's final answer to open question 53 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 7a Weight class: each of the 41 classes (100 lb to 500 lb) has a star. A tap turns it on (filled orange) or off (grey outline), and it is saved at once to the user's account.
- A star does not tick or untick the class, does not move the class in the list, and is not changed by Select all, Clear weight class, Close or Confirm.
- Screen 7 Leaderboard: no star and no starred class buttons. The weight class area has only Clear weight class, the weight class box and "Open the full weight class list". A star never changes who is ranked.
- Data: one row per user and class, for example a StarredWeightClass table (user, class_top_lb, starred_at) with row-level security so only the owner reads and writes it (GYM-71.1).
- Change GYM-21: remove "starred classes are listed first and also show as on/off buttons under the leaderboard" and write "a star is only a saved marker on the weight class list (Ryan, 2026-12-04, Q53)".
- Change GYM-21: remove "starring a class keeps it at the top of the drop-down and as a button under the leaderboard" and write "a star is saved and changes nothing on the leaderboard".
- Change GYM-49.3: "several starred weight classes" becomes "several ticked weight classes".
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the 7a list and the Leaderboard weight class area are checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Tap a star on and off on the first class, the last class and the user's own class. Star three classes: the list order is still 100 lb to 500 lb. Star a class without ticking it and press Confirm: the Leaderboard ranking and the plain-words sentence are the same as before. Tick a starred class: the star stays. Select all, then Clear weight class: the same stars are on. Star, press Close, reopen: the star is on. Sign out and sign in on another device: the star is on. A second account never sees the first account's stars. Edge cases: all 41 classes starred, no class starred, a star tapped while offline, fast double taps on one star, and a search of the Leaderboard page for any star or starred button (there must be none).
**Function review** (each is checked before release, per GYM-80)
- A weight class star turns on and off, is remembered for the user, and has no effect on the Leaderboard.
**Acceptance**
- [ ] A star on a weight class is only a saved marker on the weight class list. It changes nothing on the Leaderboard.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-152.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-152.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that weight class stars save on 7a and that the Leaderboard shows no star control and never changes because of a star.
- [ ] GYM-152.2 Function review: go through each function review line above and record the result.
---

## GYM-157 Social: From Facebook shows for everyone and connects their Facebook account
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a Facebook account already tied to a different gymbro account cannot be connected; a message says so and nothing is merged (default, told to Ryan).
- Asked for by Ryan: 2026-12-04 or 2026-12-05, by voice: "Everyone sees From Facebook, and it lets them connect their Facebook account."
- This ticket records Ryan's final answer to open question 60 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Find friends card: the From Facebook button shows for every signed-in user, whichever way they signed in (Apple, Google, Facebook, email with password, or the emailed link), on phone, tablet and web.
- A tap opens the "Find friends from Facebook" consent screen with the exact text in GYM-20 and two same-size buttons, Connect Facebook and Not now. Nothing is read from Facebook before Connect Facebook is pressed.
- Connect Facebook, for a user with no Facebook link: runs Facebook's own sign-in and permission prompt (public_profile, email, user_friends) and links that Facebook account to the gymbro account the user is in. Service call: Supabase Auth link identity with the Facebook provider. No second gymbro account is made.
- For a user already linked to Facebook, it skips the linking and only asks for the friends permission if it is missing.
- After that the user is back on Social. Facebook friends who use the app show under "People you may know", each with a friend request button. Nobody is added by itself. If Facebook returns none, a short message says so and points to Copy an invite link.
- Data: the link is kept by Supabase Auth as a Facebook identity on the user. The friend matches are stored as suggestions only, and are removed by Disconnect Facebook (his answers to Q70 and Q71 cover disconnecting).
- Change GYM-20: "for users who signed in with Facebook (GYM-03)" becomes "for any user who connects Facebook, from sign in or from the From Facebook button on Social". Change GYM-20 to: "Everyone sees From Facebook. A user who connects Facebook sees their Facebook friends who use the app as suggestions."
- Answered on 2026-12-05, see the decision lines under Build. Was: if the Facebook account is already linked to a different gymbro account, what does the app do? Ryan has not said. Nothing is merged until he does.
- Open point: confirm that after connecting, Facebook also works as a way to sign in for that account, and that Profile then shows Disconnect Facebook.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each check is run 10 times, and the Find friends card and the consent screen are checked 10 times at phone, tablet and desktop sizes (GYM-100 rule). Sign in each of the five ways and confirm From Facebook shows every time. As an email user: tap From Facebook, press Connect Facebook, finish Facebook's prompt, and confirm the same account now has a Facebook link, no second account exists, and Facebook friends who use the app are listed. Not now leaves Facebook not connected and does not ask again in that session. Backing out of Facebook's own prompt returns to Social with nothing linked. Edge cases: a Facebook account already linked to another gymbro account (per the open point, and never a silent merge), a Facebook email that differs from the gymbro email, the friends permission refused while sign-in is allowed, Facebook returning no friends, no connection, a user already signed in with Facebook (no second link), connect then Disconnect Facebook then connect again, and the web browser on a computer (his answer to Q65).
**Function review** (each is checked before release, per GYM-80)
- From Facebook shows for every user, asks first, links Facebook to the current account, and lists only Facebook friends who use the app.
**Acceptance**
- [ ] Everyone sees From Facebook on Social, and tapping it lets them connect their Facebook account.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-157.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-157.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that every kind of account sees From Facebook, can connect Facebook without a second account being made, and gets friend suggestions only after consent.
- [ ] GYM-157.2 Function review: go through each function review line above and record the result.
---

## GYM-158 Social page: friend search box, Friend requests list and My friends list
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided 2026-12-07: Add friends sits above My friends; long lists show 5 rows, then Show more; the empty list wording stays.
- Decided 2026-12-08: search by exact name#tag finds only people who turned on "Let people find me" (off by default); kept as is.
- Confirmed by Ryan on the mockup walk of 2026-12-05: each row in My friends keeps both buttons, Remove and Block. His words: "we want remove and blocked buttons." Words in quotation marks come from the notes of what he said aloud and may not be word for word.
- Changed by Ryan on 2026-12-05: the menu line reads "Friends", not "Friends and challenges" (see GYM-188). Where this ticket names the menu line "Friends and challenges", read "Friends".
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): friend search, Friend requests and My friends live on the Social page. A search box sits at the top of the Find friends card, then the two lists sit below.
- This ticket records Ryan's final answer to open question 61 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Find friends card. Order inside the card, top to bottom: the friend search box, the Friend requests list, the My friends list. There is no separate Friends screen.
- Search box: behaves as written in docs/tickets/GYM-98/08-social.md (profile name, exact name#tag, name or email; results show profile name and tag, each with a send request button). Results show under the box, inside the card.
- Friend requests list: incoming requests, each with the buttons decided in Q62. My friends list: friends by profile name and tag, each with Remove and Block (GYM-20, 08-social.md).
- Data: the friendships data from GYM-20.1 in Postgres, with a state for each pair (requested, friends, blocked). No new table is needed for placement alone.
- Service calls: search people, list my incoming requests, list my friends. Each is guarded by row-level security (GYM-20).
- Ticket text to change: GYM-20 storyboard step should read "8 Social (Find friends card), and Profile". GYM-20.2 should say the friend search, Friend requests and My friends are parts of the Social page, not separate screens. 08-social.md should each say where the control sits. GYM-98.18 should draw all three at phone, tablet and desktop.
- Open point: where the buttons From your contacts, From Facebook and Copy an invite link sit in the card relative to the two lists (above them or below them). Ryan only fixed the search box at the top and the lists below it.
- Open point: what each list shows when it is empty (no requests, no friends yet), and how many rows show before a "show more".
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: search by profile name, by exact name#tag, by name and by email; the Friend requests list loads; the My friends list loads; a new request appears in the list; an accepted friend moves into My friends.
- Layout checked 10 times at phone, tablet and desktop: search box is the first thing in the Find friends card, Friend requests is under it, My friends is under that, nothing is cut off and nothing scrolls sideways.
- Edge cases: no requests and no friends; one very long profile name; 200 friends; a search with no match; a search for a person who turned off being found; a search for yourself; a blocked person; search while offline; the menu line Friends and challenges still lands on Social.
**Function review** (each is checked before release, per GYM-80)
- The search box, the Friend requests list and the My friends list are all on the Social page in the stated order, each loads the right people, and no separate Friends screen exists.
**Acceptance**
- [ ] Friend search, Friend requests and My friends all sit on the Social page, with the search box at the top of the Find friends card.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-158.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-158.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm the search box, Friend requests and My friends sit in the Find friends card in that order, test each function 10 times and the layout 10 times at all three sizes.
- [ ] GYM-158.2 Function review: go through each function review line above and record the result.
---

## GYM-159 Friend requests: add a Decline button next to Accept
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): a declined request: the sender is not told; they can send a new request after 30 days; the declined request is not kept as a record.
- Decided by Ryan on 2026-12-05 (open points walk): right after Decline, a bar shows "Request declined. Undo" for about 10 seconds, and the person who declined can always send their own request later. This is its own ticket, GYM-204.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): a friend request has Accept and Decline.
- This ticket records Ryan's final answer to open question 62 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Friend requests list (placed by Q61). Each incoming request row shows the sender's profile name and tag, then two buttons: Accept and Decline.
- Accept: unchanged from GYM-20. The two people become friends and the sender is told.
- Decline: the request leaves the list straight away, the two people are not friends, and a short message says the request was declined, so the button is never silent (GYM-87 rule).
- Data: the request row in the GYM-20.1 friendships data gets a declined state (or is removed, see the open point). Enforced by row-level security so only the person who received the request can accept or decline it.
- Service call: one call to answer a request, taking accept or decline.
- Ticket text to change: GYM-20 should read that the other person can accept or decline. docs/tickets/GYM-98/08-social.md should read "listed with an Accept button and a Decline button", and its function review should add a decline check.
- Answered on 2026-12-05, see the decision lines under Build. Was: is the sender told when a request is declined? GYM-20 only has notifications for a new request and an accepted one. Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: after a decline, can the same person send a new request, and is there any wait first? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: is a declined request kept as a record or deleted? This depends on the answer to the point above.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: Accept makes both people friends; Decline removes the request and makes nobody friends; the list count is right after each.
- Layout checked 10 times at phone, tablet and desktop: both buttons show on every row, are easy to tap (at least 44 px), and a long profile name does not push them off the row.
- Edge cases: tap Decline twice fast; tap Accept and Decline at nearly the same time; decline while offline; the sender cancels or blocks while the row is on screen; the same request open on two devices, declined on one and accepted on the other; a person who is not the receiver tries to answer the request through the API and is refused; decline the only request so the list becomes empty.
**Function review** (each is checked before release, per GYM-80)
- Every incoming request shows Accept and Decline, Accept makes the pair friends, Decline removes the request without making them friends, and neither button is ever silent.
**Acceptance**
- [ ] Every incoming friend request shows two buttons, Accept and Decline.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-159.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-159.1 skill:qa: Follow-up validation: on phone, tablet and web, test Accept and Decline 10 times each, check the layout 10 times at all three sizes, and confirm through the API that only the receiver can answer a request.
- [ ] GYM-159.2 Function review: go through each function review line above and record the result.
---

## GYM-160 "Show my QR code" button for adding friends, on Social and on Profile
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): the app has a "Scan a code" button next to Show my QR code, which opens the camera. The phone's own camera works too. The code never expires; it changes only with "Make a new code", which stops the old one. Needs a mockup addition (second pass).
- Asked for by Ryan: On 2026-12-04 (spoken), choosing this over the recommendation to leave QR codes out: "let's add that as a to do item. Make sure that's ticketed everywhere to test it and we got to find a good place to put it." On 2026-12-05 (spoken, read back) he confirmed it and decided the place: "Both places." That means in the Find friends card right under Copy an invite link, and on Profile next to the name and picture.
- This ticket records Ryan's final answer to open question 63 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Place 1: screen 8 Social, Find friends card. A button labelled "Show my QR code" sits right under Copy an invite link.
- Place 2: screen 9 Profile. The same button sits next to the profile name and picture.
- Both buttons do the same thing. Tapping either one opens the same sheet with the user's own QR code, their profile name and tag, and a Close button. Close returns to the page the user came from.
- The QR code holds the same invite link that "Copy an invite link" copies (GYM-20 treats the link and the QR code as two ways to share the same invite). Scanning it with a phone camera opens the app, or the web version, at that invite.
- Following the invite still needs a request and an accept. Nobody becomes a friend from a scan alone (GYM-20).
- Data: no new table. It uses whatever stores the invite link for GYM-20. The code is drawn on the device from the link, so no extra service call is needed beyond the one that gets the invite link.
- Ticket text to change: GYM-20 gets a new skill task for the QR button in both places. docs/tickets/GYM-98/08-social.md gets a build line and a function review line for the button under Copy an invite link. docs/tickets/GYM-98/09-profile.md gets a build line and a function review line for the button next to the name and picture. GYM-11 gets a line for the button on Profile. GYM-98.18 adds both buttons and the sheet to the designs at all three sizes. GYM-100.4 puts both buttons on the wire diagram with this ticket's number.
- Answered on 2026-12-05, see the decision lines under Build. Was: does the app get its own "Scan a code" camera button, or is scanning left to the phone's camera? Ryan has not said.
- Answered on 2026-12-05, see the decision lines under Build. Was: does the QR code ever change or expire, for example if the user changes their name or tag, or wants to cancel an old code? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times, from the Social button and again from the Profile button: the button opens the sheet; both buttons show the same code; the code scans with an iPhone camera and an Android camera; the scan opens the right person's invite; the request then needs an accept; Close closes the sheet and returns to the page it was opened from.
- Layout checked 10 times at phone, tablet and desktop: on Social the button sits right under Copy an invite link and is not cut off; on Profile it sits next to the name and picture and does not cover the name, the tag or Change photo; the code is square, sharp, fully on screen with a clear border, and readable in both portrait and landscape.
- Edge cases: scan from a computer screen and from a phone screen at low brightness; scan by a person without the app (opens the web version or the store); scan by a person not signed in; scan your own code; scan by a person who is already a friend; scan by a person you blocked; open the sheet while offline; a very long profile name next to the Profile button and under the code; a Free user whose picture shows the initial; change the profile name or tag, then open the code from both places and confirm both show the new name and tag.
- Ryan asked for this to be "ticketed everywhere to test it", so both QR buttons also go in the device test matrix (GYM-22.5) and the daily walkthrough (GYM-28).
**Function review** (each is checked before release, per GYM-80)
- "Show my QR code" shows in the Find friends card under Copy an invite link and on Profile next to the name and picture, both open the user's own code, a scan leads to that user's invite and nowhere else, and no one becomes a friend without a request and an accept.
**Acceptance**
- [ ] "Show my QR code" goes in both places: under Copy an invite link in Find friends, and on Profile next to the name and picture.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-160.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-160.1 skill:qa: Follow-up validation: on phone, tablet and web, open "Show my QR code" 10 times from Social and 10 times from Profile, scan it 10 times with an iPhone and an Android phone, confirm each scan leads to the right person and still needs an accept, and check the layout of both buttons 10 times at all three sizes.
- [ ] GYM-160.2 Function review: go through each function review line above and record the result.
---

## GYM-161 Friends' activity: a friend's name opens their profile
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Decided 2026-12-07: a friend's round picture on their post also opens their profile.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (spoken): tapping a friend's name in Friends' activity opens their profile.
- This ticket records Ryan's final answer to open question 64 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Friends' activity list. The name and tag on each post (for example Jordan#0412) is a link.
- Tapping it opens that friend's profile page, the same page that opens from the My friends list (08-social.md). Back returns to Social at the same scroll position.
- The page shows only what the friend turned on, and "Private" for the rest (GYM-20). Nothing new is shown because the page was opened from the activity list.
- Data: no new table or field. It reads the friend's profile through the same row-level security as GYM-20, so the API returns only the switched-on parts.
- Ticket text to change: docs/tickets/GYM-98/08-social.md should read "opening a friend from the friends list or by tapping their name in Friends' activity". Add a function review line for the name link. GYM-100.4 adds the link to the wire diagram.
- Open point: does tapping the round picture or initial next to the name do the same? Ryan only spoke about the name.
- Open point: do names in other places on Social, such as the challenge standings, open the profile too? The question only covered Friends' activity.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times: tapping the name on a personal record post, a finished workout post, a streak post and a shared workout post each opens the right friend's profile; Back returns to the same place in the list.
- Layout checked 10 times at phone, tablet and desktop: the name looks tappable, the tap area is at least 44 px high, and tapping kudos next to it never opens the profile by mistake.
- Edge cases: a friend with every sharing switch off (page shows Private everywhere); a friend who removed or blocked you after the post loaded (a plain message, no private data); a friend who deleted their account; a friend who changed their name or tag since the post; tapping the name twice fast opens one page only; tapping while offline; a very long name wrapping to two lines; keyboard Enter on the name on desktop.
**Function review** (each is checked before release, per GYM-80)
- Every friend name in Friends' activity opens that friend's profile page, the page shows only what the friend turned on, and Back returns to Social where the user was.
**Acceptance**
- [ ] Tapping a friend's name in Friends' activity opens that friend's profile page.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-161.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-161.1 skill:qa: Follow-up validation: on phone, tablet and web, tap a friend's name on each kind of activity post 10 times, confirm the right profile opens with only the switched-on parts, and check the layout 10 times at all three sizes.
- [ ] GYM-161.2 Function review: go through each function review line above and record the result.
---

## GYM-162 Find friends in a web browser: keep From your contacts with a short note, and From Google and From Facebook
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8a Consent
**Build**
- Decided 2026-12-07: the web contacts note reads "Contacts can only be found in the phone app."
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): in a web browser on a computer, Find friends shows From Google and From Facebook, each with a short note that it only finds people who already use gymbro. No From Apple button. Ryan chose this after the platform check.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): platform check, 2026-12-05: Facebook's friends permission works from a browser but returns only friends who also use gymbro and granted the same permission, and Facebook reviews the app before it can use it. Google Contacts can be read from a browser with the person's consent; contacts are a sensitive scope and need Google's verification (about 3 to 5 business days). Apple gives a website no contacts access; Sign in with Apple shares only a name and email. Apple users use From your contacts in the phone app.
- Asked for by Ryan: On 2026-12-04 (spoken, his own answer and not one of the two listed choices), confirmed as recorded when read back on 2026-12-05: in a web browser on a PC, friends and people already matched from phone contacts show the same as on the phone. From Google and From Facebook buttons work there. From your contacts stays, and opens a short note saying phone contacts are read in the phone or tablet app, with Copy an invite link. He also said people should be able to pull Facebook, Apple or Google friends lists from a PC.
- This ticket records Ryan's final answer to open question 65 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Find friends card, in a web browser on a PC. The My friends list and "People you may know" show the same people as on the phone, including people matched earlier from phone contacts in the app. This means contact matches are kept on the server against the account (as suggestions, never the raw contact list, per GYM-20) and are returned by the same service call on every device.
- From your contacts stays visible in the browser. Tapping it does not open the Allow contacts consent screen. It opens a short note that says phone contacts are read in the phone or tablet app, with a Copy an invite link button and a Close button. The browser never asks for contacts.
- From Facebook: shown in the browser. It opens the Facebook consent screen first (GYM-20), then lists people under "People you may know". Each still needs a request and an accept.
- From Google: a new button, shown in the browser. It follows the same pattern: a consent screen first, then suggestions, each needing a request and an accept.
- "Delete my contact matches" (GYM-20) must also remove the matches shown in the browser.
- Ticket text to change: GYM-22 should read that on desktop browsers the button stays and opens the short note with Copy an invite link. docs/tickets/GYM-98/08-social.md should be rewritten the same way. docs/tickets/GYM-98/08a-consent.md needs a new line for the short note in a browser. GYM-20 needs a new part and skill task for From Google. GYM-98.18 draws the note and the From Google button at all three sizes, and the desktop consent board is redrawn as the note.
- Answered on 2026-12-05, see the decision lines under Build. Was: the platform rules must be checked before this ticket is final. Ryan confirmed the answer on 2026-12-05 with this check still owed. It is not yet confirmed what Google, Facebook and Apple each allow an app to read about a person's friends or contacts, from a web browser or from an app, or what review or approval each one needs. No behaviour for From Google or From Facebook is fixed until that check is done and Ryan has seen the result. If a platform does not allow it, that button cannot work as described and Ryan must choose what it does instead.
- Answered on 2026-12-05, see the decision lines under Build. Was: Apple. Ryan's remark names Facebook, Apple or Google, but his answer lists only From Google and From Facebook buttons. Does he want a From Apple button too? This also depends on the platform check.
- Answered on 2026-12-05, see the decision lines under Build. Was: "From Google" is not on any mockup board and not in any ticket. Does it also show in the phone and tablet apps, or only in the browser? And does a person have to have signed in with Google to use it, the way GYM-20 limits Facebook to people who signed in with Facebook?
- Answered on 2026-12-05, see the decision lines under Build. Was: a web browser on a phone or tablet. Ryan's answer speaks about a PC. 08-social.md hides the button in phone and tablet browsers too. Does the short note apply there as well?
- Open point: the exact words of the short note. Ryan gave the meaning, not the wording.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Each function tested 10 times in Chrome and Edge on Windows and Mac: From your contacts opens the note and never a contacts prompt; Copy an invite link in the note copies the link; Close closes the note; From Facebook opens its consent screen first; From Google opens its consent screen first; People you may know and My friends match the phone for the same account.
- Layout checked 10 times at phone, tablet and desktop: all buttons in the Find friends card fit without being cut off, the note fits without scrolling, and the app versions still open the real contacts consent screen.
- Edge cases: an account that never allowed contacts in the app (the browser shows no contact matches and the note still opens); contacts allowed on the phone one minute ago (matches appear in the browser after a refresh); "Delete my contact matches" used on the phone (matches vanish in the browser); the contacts switch turned off; the browser blocks pop-ups during the Facebook or Google step; the person cancels at the Facebook or Google prompt (a clear message, nothing connected); Facebook or Google returns nobody (a clear message pointing to Copy an invite link); clipboard permission refused when copying the link; a narrow browser window at phone width on a PC; confirm in the network log that the browser sends no contact data.
- The Facebook, Google and Apple cases are tested only after the platform check in the open point is done, and against what that check found.
**Function review** (each is checked before release, per GYM-80)
- In a PC browser the same friends and contact matches show as on the phone, From your contacts opens the short note with Copy an invite link, and From Google and From Facebook behave only as the platform rules check allows.
**Acceptance**
- [ ] In a PC browser, From your contacts stays and opens a note with Copy an invite link, and From Google and From Facebook work there.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-162.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-162.1 skill:qa: Follow-up validation: in Chrome and Edge on a PC, plus phone and tablet, test each Find friends button 10 times, confirm the contacts note shows and no contacts prompt ever appears in a browser, confirm matches equal the phone's, check the layout 10 times at all three sizes, and confirm the platform rules check was done first.
- [ ] GYM-162.2 Function review: go through each function review line above and record the result.
---

## GYM-163 Consent screens: mockup wording with headings and the Profile line
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 8a Consent
**Build**
- Decided 2026-12-07: the Facebook consent gets a fourth line, "You can turn this off any time in Profile."; the Google consent keeps the stand-in wording; Share with friends is built with simple headings, "What friends see" and "You can change this".
- Decided by Ryan on 2026-12-06 (by tap): on a phone the consent screens (contacts, Facebook, Google) fill the screen with no bottom bar. The only ways forward are the two buttons, for example Allow contacts and Not now. On tablet and computer they are pop-ups and everything behind them is covered (GYM-130). The phone mockup of 8a is redrawn without the bar.
- Asked for by Ryan: On 2026-12-04 Ryan said the contacts consent screen uses the mockup wording with headings and the Profile line, and the Facebook and Share screens get headings too.
- This ticket records Ryan's final answer to open question 66 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8a Consent, "Find friends from your contacts". Three blocks, each a small heading with one line under it: "Only matches" with "We check which of your contacts already use gymbro."; "Nothing uploaded" with "Your contacts are scrambled on your phone first. We never upload or keep your contact list."; "You stay in control" with "Nobody is added or messaged unless you tap."
- Two equal buttons, Allow contacts and Not now. Under the buttons, the fourth line: "Change this anytime in Profile, under Privacy."
- The "Find friends from Facebook" and "Share with friends" consent screens use the same layout: a small heading above each of their three lines, two equal buttons.
- The wording is fixed text in the app. No new data is stored and no new service call is needed.
- GYM-20 must change: drop "three lines at most" and the old exact copy, point to this wording, change "Settings → Privacy" to "Profile, under Privacy", and update acceptance and task.
- docs/tickets/GYM-98/08a-consent.md must change: add a line for the contacts headings and the fourth line, and add headings to the Facebook and Share lines.
- Open point: Ryan has not given the heading words for the Facebook and Share screens. The mockup has no board for them. The headings need his approval before they are built.
- Open point: on the Facebook and Share screens the third line already says where to change it. Ryan has not said whether they also get a fourth Profile line under the buttons.
- Open point: Q67 puts the contacts switch in a new Profile card called "Contacts". The fourth line says "in Profile, under Privacy". Ryan should confirm the line still reads right, or that the Contacts card sits in the Privacy part of Profile.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Function, 10 times each: From your contacts opens the screen with all three headings, all three lines and the fourth line. Allow contacts shows the phone prompt only after the tap. Not now closes the screen and touches nothing. The same 10 runs for the Facebook screen and the Share screen.
- Formatting, 10 times each at phone, tablet and desktop: every heading sits above its own line, the two buttons are the same size, the fourth line is under the buttons, and nothing is cut off or hidden behind the bottom bar.
- Edge cases: the smallest phone size (does it still fit on one screen without scrolling, as GYM-20 asks, now that there are more lines), the largest text size setting, the tablet pop-up over Social, the web browser, and a search of the app text that finds no "Settings, Privacy" wording on any consent screen.
**Function review** (each is checked before release, per GYM-80)
- Each of the three consent screens shows its headings, its lines and its two equal buttons exactly as written, and the contacts screen shows the Profile line under the buttons.
**Acceptance**
- [ ] The contacts consent screen ships with the mockup wording, three headings plus the Profile line, and the Facebook and Share screens get headings too.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-163.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-163.1 skill:qa: Follow-up validation: check all three consent screens word for word against this ticket, 10 times each at phone, tablet and desktop, and confirm GYM-20 and the GYM-98 consent file no longer show the old copy.
- [ ] GYM-163.2 Function review: go through each function review line above and record the result.
---

## GYM-171 Posted photo comparison shows friends just the two photos; the What changed text stays private
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): a posted comparison is taken down with a Remove button on the person's own post, in Friends' activity on Social and on the Progress photos page next to that pose. This is its own ticket, GYM-205. Deleting either photo still takes the post down. The switch still turns itself off after posting. Where this ticket says turning the switch off removes the post, this line wins.
- Decided by Ryan on 2026-12-05 (open points walk): friends see the two photos with their dates, for example Oct 30 and Nov 30. Each post is one pose, and the switch turns off again after posting so nothing is posted by accident.
- Decided by Ryan on 2026-12-05 (open points walk): posts already made stay up for friends after the poster goes back to Free. Only new comparisons need Pro.
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures: "it should be just the photo, I think" and "What changed is really kind of individual to the user." A posted comparison shows friends the two photos only. This replaces what he said on 2026-12-04.
- This ticket records Ryan's final answer to open question 74 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos, the "Post this comparison to friends" switch. Pro only, since Free has no comparison (GYM-94).
- Turning it on posts one comparison for the selected pose: the Last time photo and the Today photo, side by side. Nothing else.
- The What changed text, its estimate line and the body weight numbers are never part of the post. Only the owner sees them, on 9a.
- Store it in a new Postgres table, for example `photo_comparison_post` (user, pose, last_photo_id, today_photo_id, posted_at, removed_at). The table has no column for the What changed text, so the text cannot leak through the post.
- Friends see it in Friends' activity on Social (8). Only accepted friends can load it. The service hands out the two photos through short-lived signed links from the private bucket (GYM-12.2), and never to a non-friend. The call that returns a friend's post never returns the What changed text. A Free friend can see the post too (see the block NEW-free-friend-sees-post).
- Turning the switch off removes the post from friends' view. Deleting either photo also removes the post.
- Ticket text to change: GYM-12 should say that posting shares the two photos only and the What changed text stays private. GYM-12.5 gets a check that the text is never shown to a friend. The switch line in docs/tickets/GYM-98/09a-progress-photos.md should drop "waits on the first two questions" and state this answer. decisions.md should be corrected.
- Answered on 2026-12-05, see the decision lines under Build. Was: do the two photos carry their dates or the "Last time" and "Today" labels when friends see them? Ryan said just the photos.
- Answered on 2026-12-05, see the decision lines under Build. Was: is a post for one pose only, and does a new comparison the next time need the switch turned on again?
- Answered on 2026-12-05, see the decision lines under Build. Was: if the poster goes back to Free after posting, does the post stay in friends' view?
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: switch on, the friend account sees both photos and no What changed text; switch off, the friend sees nothing; a non-friend and a signed-out caller never get the photos; the owner still sees the What changed text on 9a while the post is live.
- Edge cases: the service reply for a friend holds no What changed text and no body weight (checked on the service side, not only on screen); switch off by default for a new user; delete today's photo after posting; only one photo exists, so no comparison to post; a friend is removed after posting; each of the four poses; the choice survives closing and reopening the app.
- Formatting checked 10 times at phone, tablet and desktop, for the switch on 9a and for the post as friends see it on Social.
**Function review** (each is checked before release, per GYM-80)
- With the switch on, a friend sees the two photos for that one comparison and never the What changed text; with it off, no one but the owner sees anything.
**Acceptance**
- [ ] When you post a photo comparison, friends see just the two photos. The What changed text stays private to you. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-171.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-171.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a posted comparison shows friends the two photos only, that the What changed text never reaches a friend, and that nothing is visible while the switch is off.
- [ ] GYM-171.2 Function review: go through each function review line above and record the result.
---

## GYM-172 Post this comparison and the Profile Progress photos switch are two separate settings
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Posting one comparison and sharing the photo list are separate." Confirmed on 2026-12-05 when read back.
- This ticket records Ryan's final answer to open question 75 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Two controls, two stored values. Screen 9a: "Post this comparison to friends". Profile (9), What friends can see: "Progress photos".
- The Profile switch stays as `SharingSettings.share_progress_photos` (GYM-01) and shares the photo list on the friend's view of the profile.
- The 9a switch is stored on the comparison post itself (see the Q74 ticket), not in `SharingSettings`.
- Turning one on or off never changes the other. All four combinations are allowed.
- The service checks each on its own: the photo list call reads `share_progress_photos`; the comparison post call reads the post row.
- Ticket text to change: GYM-66 and the same sentence on the Profile mockup should read, in plain words, that photos stay private unless the user turns on Progress photos under What friends can see, or posts one comparison on Progress photos. GYM-12 should name both switches. GYM-01 needs the new table.
- Open point: the 9a line under the switch says "Off: your photos stay just for you". If the Profile switch is on, that line is not true. Ryan has not chosen new wording.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: each of the four on and off combinations, checked from a friend's account for what is visible (photo list, posted comparison, both, neither).
- Edge cases: turn the Profile switch off while a comparison is posted, the post stays; turn the 9a switch off while the Profile switch is on, the list stays and the post goes; a Free user sees no 9a switch and the Profile switch still works; values survive a restart and match on a second device.
- Formatting checked 10 times at phone, tablet and desktop, on 9a and on the What friends can see card.
**Function review** (each is checked before release, per GYM-80)
- Changing either switch never changes the other, and a friend sees the photo list only from the Profile switch and one comparison only from the 9a switch.
**Acceptance**
- [ ] Posting one comparison shares only that comparison. The Progress photos switch on Profile shares the photo list. The two are separate. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-172.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-172.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that each switch changes only its own share and that all four combinations show friends exactly what they should.
- [ ] GYM-172.2 Function review: go through each function review line above and record the result.
---

## GYM-173 Progress photos: last time against today only, no pick-any-two in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 76: no pick-any-two photo compare in the first build.
- This ticket records Ryan's final answer to open question 76 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos and the "See all my photos" list.
- The only comparison is the one on screen 9a: the Last time photo against the Today photo for the selected pose, with the What changed card (Pro, GYM-94).
- The "See all my photos" list is a plain list, newest first, with date and body weight. It has no select boxes, no Compare button and no way to pick two photos.
- No new table or field. The `ProgressPhoto` table (GYM-01) is unchanged, so pick-any-two can be added later without a data change.
- Ticket text to change in GYM-12: mark as "not in the first build (Ryan, question 76)"; change acceptance to check last time against today; change task GYM-12.3 to "Timeline list, and the last time against today view".
- Keep a note in GYM-12 that pick-any-two is a later idea, so it is not lost.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and screen 9a and the all photos list are checked 10 times at phone, tablet and desktop sizes.
- On screen 9a the Last time and Today photos show for each of the four poses, 10 times each.
- In "See all my photos", tapping, long pressing or (on desktop) right clicking a photo never starts a compare, and no Compare control exists anywhere in the app.
- The What changed card always uses the newest earlier photo in the same pose, not any other.
- Edge cases: only one photo in a pose (no comparison, a clear message); no photos at all; many photos in one pose (still last against today); today's photo deleted (the comparison clears); a Free user sees the locked card and no compare (GYM-94).
**Function review** (each is checked before release, per GYM-80)
- Progress photos compares last time with today for the chosen pose and offers no way to pick two photos from the list.
**Acceptance**
- [ ] The first build compares last time with today only. Picking any two photos to compare is left out for now.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-173.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-173.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that the only photo comparison is last time against today and that no pick-any-two control exists.
- [ ] GYM-173.2 Function review: go through each function review line above and record the result.
---

## GYM-174 Progress photo date is fixed to the day it was added
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:device`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04 or 2026-12-05 (the notes of 2026-12-04 does not say which day), for question 77: a photo's date cannot be changed. The option he took reads "No, the date is always the day the photo was added".
- This ticket records Ryan's final answer to open question 77 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos (Last time and Today dates) and the "See all my photos" list.
- The date under each photo is plain text. Tapping it does nothing. There is no date picker anywhere for photos.
- When a photo is added, the server sets `ProgressPhoto.date` to the day of the upload. The app does not send a date.
- A photo picked from the library gets the day it was added to gymbro, not the day the picture was taken.
- In Postgres the date column cannot be updated by the user: the access rules for `ProgressPhoto` allow insert and delete by the owner, and no update of date.
- Ticket text to change: GYM-12, remove "(editable)" so it reads "It is saved with today's date, which cannot be changed, and the latest body weight from GYM-11."
- Open point: which clock decides "today" near midnight, the phone's local time or the server's. Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: each function below is tested 10 times, and screen 9a and the all photos list are checked 10 times at phone, tablet and desktop sizes.
- Add a photo from the camera and from the library: each shows today's date, 10 times each.
- Tap and long press the date on screen 9a and in the all photos list: nothing opens and nothing changes.
- A direct update of the date sent to the database as the owner is refused.
- Edge cases: an old picture from the library taken months ago still gets today's date; a photo added offline and synced the next day (test the date that the build gives and record it under the open point); a photo added just before and just after midnight; the phone's clock set wrong (the server date is used); after a restart the date is the same; deleting and adding again gives the new day.
**Function review** (each is checked before release, per GYM-80)
- Every progress photo carries the date it was added, shown as plain text, and nothing in the app or the database lets the user change it.
**Acceptance**
- [ ] A progress photo always keeps the date it was added. The date can never be edited.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-174.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-174.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a new photo gets the day it was added and that no screen or direct database call can change that date.
- [ ] GYM-174.2 Function review: go through each function review line above and record the result.
---

## GYM-175 Ask permission before the first photo comparison
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-05 (night, by tap, questions raised by the wire diagram sweeps): there is a "Delete all my photos" button at the bottom of the All my photos list. It asks first and cannot be undone. This is its own ticket, GYM-207.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): the rule for the AI service that compares photos: it may keep photos for up to 30 days only to check for abuse, never for training, and never longer. Ryan relaxed the earlier "keep nothing" rule after the check. Ryan: "allow 30 days for abuse checks." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Decided by Ryan on 2026-12-05 (evening, mockup pass 2 and the two checks): check, 2026-12-05: on paid plans OpenAI, Anthropic and Google say they do not train on API data. OpenAI and Anthropic keep API data up to 30 days by default; Google keeps Gemini API prompts and outputs 55 days for abuse checks, which is over the limit; Amazon Bedrock can be set to keep nothing. OpenAI keeps images flagged as possible child abuse material even under zero retention. Prices were not compared. The consent screen must say the 30 day rule plainly.
- Decided by Ryan on 2026-12-05 (open points walk): progress photos are kept until the person deletes them: one photo, all photos, or the account, which deletes every photo. Nothing removes them on a timer.
- Decided by Ryan on 2026-12-05 (open points walk): the AI service that compares photos is chosen by a rule: it may not keep the photos after the comparison and may not use them to train its AI. Claude owes Ryan a short comparison of services, with current terms and prices, and a recommendation. The consent wording waits on that choice.
- Decided by Ryan on 2026-12-05 (open points walk): posting a comparison to friends needs the same photo consent as the comparison itself.
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Ask permission before the first photo comparison." Confirmed on 2026-12-05 when read back: "you have to ask".
- This ticket records Ryan's final answer to open question 78 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos, Pro user. Saving a photo never shows a consent screen.
- The first time a comparison would run (today's photo is saved and a last photo exists in that pose), show one consent screen before any photo is sent to be analysed. Same layout as the consent screens in GYM-20: short plain lines and two equal buttons.
- Allow: store the consent and run the comparison. Not now: the photo stays saved, no photo is sent, and the What changed card shows a short line with a button to allow later.
- Store in Postgres, for example `photo_analysis_consent` (user, agreed_at, wording_version). The comparison service refuses to run with no consent row, so the app cannot skip it.
- The consent can be withdrawn in Profile under Privacy; after that no comparison runs until it is given again.
- Free users never see it, because they have no comparison (GYM-94).
- Ticket text to change: GYM-12 Build gets a line for this consent step and GYM-12.5 gets a check for it. The question is removed from docs/tickets/GYM-98/09a-progress-photos.md and the line is added there.
- Open point: the exact words on the consent screen. They depend on where photos are analysed and how long they are kept, which is still open (GYM-47, GYM-50).
- Answered on 2026-12-05, see the decision lines under Build. Was: does a posted comparison (Q74) need this consent first? It should, since there is no comparison without it, but Ryan has not said so.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: first comparison shows the consent screen; Allow runs the comparison; Not now sends nothing (checked on the service side, not only on screen); the screen is not shown again after Allow, also after a restart and on a second device.
- Edge cases: first photo ever, no last photo, so no consent screen yet; consent given on front pose is not asked again on side, back or flexed; consent withdrawn then asked again; Free user never sees it; Free user who goes Pro sees it at their first comparison; a call to the comparison service with no consent row is refused; offline at the moment of the first comparison.
- Formatting checked 10 times at phone, tablet and desktop for the consent screen and the "allow later" line.
**Function review** (each is checked before release, per GYM-80)
- No progress photo is analysed until the user has allowed it once, and saving a photo alone never shows the consent screen.
**Acceptance**
- [ ] The app asks permission once, before your first photo comparison, and not when you just save a photo. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-175.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-175.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that no photo is sent for analysis before consent, that saving a photo never asks, and that the consent is asked once.
- [ ] GYM-175.2 Function review: go through each function review line above and record the result.
---

## GYM-176 Free plan: the side by side photo view is locked, not only the What changed card
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos
**Build**
- Asked for by Ryan: On 2026-12-04, by voice while driving: "Side by side photos are locked on the Free plan." Confirmed on 2026-12-05 when read back.
- This ticket records Ryan's final answer to open question 79 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 9a Progress photos, Free user: show the four pose buttons, Take today's photo, the Today photo, Delete today's photo and See all my photos.
- Do not show the Last time frame next to Today. In place of the side by side view and the What changed card, show one locked card that says what Pro adds, with a Go Pro button that opens 2a Go Pro (GYM-94).
- "Post this comparison to friends" stays hidden on Free.
- The plan check uses the entitlement from GYM-94.2. The service does not run or return a comparison for a Free user.
- Pro to Free: all photos are kept, the side by side view locks. Back to Pro: it returns with no new photos needed.
- Ticket text to change: the Free user line and its review line in docs/tickets/GYM-98/09a-progress-photos.md must say the side by side view is locked too. GYM-12 and must say the compare view needs Pro.
- Open point: does a Free user still see the outline of their last photo to line up while taking today's photo? Ryan's answer covers the side by side view only.
- Open point: a Free user can still see old photos one at a time in the all photos list. Confirm that is fine.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: Free account sees today's photo and the locked card, no Last time frame, no What changed text; Go Pro on the card opens 2a; Pro account sees the full side by side view.
- Edge cases: Free user with no photos; Free user with photos in all four poses; Pro to Free in the middle of a session; Free back to Pro, the comparison returns; arriving from Profile with "Compare with my last photo" on Free; take, delete and See all my photos still work on Free with no lock.
- Formatting checked 10 times at phone, tablet and desktop, with the locked card in place of the two frames.
**Function review** (each is checked before release, per GYM-80)
- On Free the side by side view and the What changed card are replaced by one locked card with Go Pro, and photo taking, deleting and the all photos list still work.
**Acceptance**
- [ ] On Free, the side by side photos are locked too. Free sees only today's photo and the all photos list. Is that right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-176.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-176.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a Free user never sees the side by side view or the What changed text, and that a Pro user sees both.
- [ ] GYM-176.2 Function review: go through each function review line above and record the result.
---

## GYM-177 Accepted AI coach workout shows at the top of Saved workouts in Pick exercises
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:ai`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Decided 2026-12-07: the coach row in Saved workouts is labelled "From your AI coach" and shows whenever a coach workout exists.
- Decided by Ryan on 2026-12-05 (open points walk): there is only ever one coach row in Saved workouts. It stays until the person removes it. Accepting a new coach workout replaces it.
- Asked for by Ryan: On 2026-12-04 or 2026-12-05, by voice: an accepted coach workout is offered at the top of the Saved workouts list inside Pick exercises. Home is unchanged.
- This ticket records Ryan's final answer to open question 80 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach, "Your next workout" card, Use this next time: saves the proposed workout (exercises, sets, reps, weights) for this user in Postgres, in the same table the Saved workouts list reads (GYM-81.4), with a field that marks it as coming from the AI coach and the time it was accepted.
- Screen 4 Pick exercises, Saved workouts list: the accepted coach workout is the first row, above the user's own saved workouts. Tapping it loads its exercises and numbers the same way as any saved workout.
- The "Saved for next time" notice on the coach card names the place: Saved workouts in Pick exercises.
- Undo on the coach card removes that row. After Undo it is not offered anywhere.
- Home gets no new card, tag or button. Start workout on Home still opens Pick exercises, where the row is seen.
- Text to change: GYM-78 becomes "An accepted workout is saved and offered at the top of the Saved workouts list inside Pick exercises. Home is unchanged." GYM-78.3 gets the same wording. In docs/tickets/GYM-98/10-ai-coach.md the function review line "in the place Ryan picks (see QUESTIONS)" becomes "at the top of the Saved workouts list inside Pick exercises".
- Answered on 2026-12-05, see the decision lines under Build. Was: Ryan has not said what happens to the row after the workout is done, or when a second coach workout is accepted while one is already there (replace it, or keep both).
- Open point: Ryan has not said how the row is labelled so it stands apart from the user's own saved workouts.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times each: accept a coach workout, open Pick exercises, confirm it is the first row of Saved workouts and loads the right exercises, sets, reps and weights.
- 10 times each: accept, then Undo, and confirm the row is gone; accept again after Undo and confirm it is back.
- 10 times: compare Home before and after accepting, at phone, tablet and desktop, and confirm nothing on Home changed.
- Layout of Pick exercises with the coach row checked 10 times at phone, tablet and desktop sizes.
- Edge cases: no other saved workouts, many saved workouts (coach row still first), accepted on one device and seen on a second, accepted with no signal, a user who goes from Pro to Free (GYM-94) with a coach workout already saved, opening Saved workouts from the menu and from Save as a workout on Stats.
**Function review** (each is checked before release, per GYM-80)
- Use this next time, Undo, the Saved workouts row and its load are each checked to do what the label says, with a clear message when they cannot.
**Acceptance**
- [ ] A coach workout you accept shows at the top of Saved workouts inside Pick exercises, and Home stays exactly as it is.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-177.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-177.1 skill:qa: Follow-up validation: on phone, tablet and web, accept a coach workout 10 times, confirm it is first in Saved workouts inside Pick exercises, loads correctly, goes away on Undo, and that Home is unchanged.
- [ ] GYM-177.2 Function review: go through each function review line above and record the result.
---

## GYM-179 AI coach replies are text only in the first build
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:ai`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Asked for by Ryan: On 2026-12-05, by voice, he confirmed the recorded answer: "text only for right now". Replies are not read aloud in the first build.
- This ticket records Ryan's final answer to open question 82 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 10 AI coach shows every coach reply as text only. No reply is played as sound, and there is no speaker button on a reply.
- Talk stays as GYM-79 says: it listens, and puts the spoken words in the message box for the user to check and send. The reply to a spoken question is text, the same as for a typed one.
- No text to speech service is called, and no reply audio is stored. Nothing new in Postgres.
- Text to change: GYM-19 drops "and hear the answer"; drops "replies can be read aloud"; drops "read-aloud plays the reply"; GYM-19.4 becomes voice input only. GYM-47 drops "and hear the answer"; becomes "A spoken question gets a written answer on iPhone, Android and web." GYM-47.1 research no longer needs to cover reading replies aloud for the first build.
- Open point: he said "for right now". Ryan has not said whether read aloud comes back in a later build, or when.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- 10 times each: send a typed question, a Talk question, a quick question and a video, with the device volume up, and confirm the reply is text and no sound plays.
- 10 times: confirm no speaker or play control shows on any reply.
- Layout of the chat checked 10 times at phone, tablet and desktop sizes.
- Edge cases: the phone's own screen reader turned on (it must still be able to read the reply text, that is the device and not the app), headphones connected, Talk used right after a reply arrives, a critique opened from the Leaderboard.
**Function review** (each is checked before release, per GYM-80)
- Every reply type (typed question, Talk, quick question, video form check, critique) is checked to arrive as text with no audio.
**Acceptance**
- [ ] For now the AI coach's replies are text only. Nothing is read out loud, even when you ask with Talk.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-179.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-179.1 skill:qa: Follow-up validation: on iPhone, Android and web, ask the coach 10 times by typing and 10 times with Talk, and confirm every reply is text only with no sound and no speaker button.
- [ ] GYM-179.2 Function review: go through each function review line above and record the result.
---

## GYM-198 A Free friend can see a Pro friend's posted photo comparison
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social, 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-05 (open points walk): posts stay up after the poster goes back to Free (see GYM-171).
- Asked for by Ryan: On 2026-12-05, reading his answers back with pictures, he picked the first choice: "number one is the correct". A Free friend sees a Pro user's posted comparison, the two photos, the same as a Pro friend. Posting is the Pro feature. Seeing a friend's post is free.
- This ticket records Ryan's final answer to a point Ryan raised during the read back (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Screen 8 Social, Friends' activity. A posted comparison (see the Q74 ticket) shows the two photos to every accepted friend, Free or Pro. No locked card and no Go Pro button on a friend's post.
- The service call that returns a friend's post checks only that the caller is an accepted friend and that the post is live. It does not check the caller's plan.
- Posting stays Pro only: the "Post this comparison to friends" switch on 9a is not shown to a Free user (GYM-94).
- A Free user's own screen 9a does not change: their own side by side view and What changed card stay locked (Q79).
- The post is the two photos only. The What changed text is never shown to any friend, Free or Pro (Q74).
- No new table. It uses the comparison post table from the Q74 ticket and the photo links from the private bucket (GYM-12.2).
- Ticket text to change: GYM-94 gets a line after: seeing a friend's posted comparison is free; posting one needs Pro. GYM-12 says the same. docs/tickets/GYM-98/09a-progress-photos.md gets the line too.
- Answered on 2026-12-05, see the decision lines under Build. Was: if the poster goes back to Free after posting, does the post stay in friends' view? Ryan has not said.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times, per GYM-100: a Pro user posts; a Free friend account sees both photos; a Pro friend account sees the same two photos; the two views match.
- Edge cases: the Free friend sees no locked card and no Go Pro button on the post; the Free friend's own 9a still shows the locked card; the Free friend never gets the What changed text (checked on the service side); a Free user who is not a friend gets nothing; the poster turns the switch off and the Free friend no longer sees it; the viewer goes from Pro to Free and still sees the post; the viewer is removed as a friend and no longer sees it.
- Formatting checked 10 times at phone, tablet and desktop for the post in Friends' activity on a Free account and on a Pro account.
**Function review** (each is checked before release, per GYM-80)
- Any accepted friend, Free or Pro, sees the two photos of a posted comparison, and only a Pro user can post one.
**Acceptance**
- [ ] A Free friend sees a Pro friend's posted comparison, the two photos, same as a Pro friend. Posting is Pro, seeing is free. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-198.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-198.1 skill:qa: Follow-up validation: on phone, tablet and web, check 10 times that a Free friend and a Pro friend both see the two photos of a posted comparison, and that a Free user still cannot post one.
- [ ] GYM-198.2 Function review: go through each function review line above and record the result.
---
## GYM-204 Declined friend request: 10 second Undo and the 30 day rule
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social, Friend requests
**Build**
- Asked for by Ryan on 2026-12-05 (open points walk, GYM-159). He asked what happens if someone declines by mistake because they did not notice the name. He kept the rule and asked for the fix as a ticket: "Make that a ticket. And make sure we test that." Words in quotation marks come from the notes of what Ryan said aloud and may not be word for word.
- Right after Decline, a bar shows "Request declined. Undo" for about 10 seconds. Undo puts the request back as if Decline was never pressed.
- The sender is not told the request was declined. On their side it stays as sent for a while, then goes away.
- The declined sender can send a new request after 30 days. The person who declined can send their own request to the sender at any time.
- The declined request is not kept as a record.
- Data: a short lived declined time on the request so the 30 day rule and Undo work; removed after 30 days.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: Decline then Undo within 10 seconds puts the request back; after 10 seconds the bar is gone; the person who declined sends their own request later and the other accepts.
- The declined sender cannot send again before 30 days and can after (a date that can be moved). The declined sender is never told, on screen or in notifications.
- Formatting checked 10 times at phone, tablet and desktop for the Undo bar: nothing cut off and no button covered.
**Function review** (each is checked before release, per GYM-80)
- A mistaken Decline can be undone within 10 seconds, and the person who declined can always send their own request later.
**Acceptance**
- [ ] Decline shows a 10 second Undo, the sender is never told, and they can ask again after 30 days. Right?
- [ ] The person who declined can send their own request at any time.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-204.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-204.1 skill:qa: on phone, tablet and web, decline and undo 10 times, check the 30 day rule with a moved date, confirm the sender is never told, and check the Undo bar layout at all three sizes.
- [ ] GYM-204.2 Function review: go through each function review line above and record the result.
---
## GYM-205 Remove button takes down a posted photo comparison
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social, Friends' activity; 9a Progress photos
**Build**
- Decided by Ryan on 2026-12-06 (by tap): Remove does not ask first. It takes the post down right away and shows a short message, "Post removed".
- Asked for by Ryan on 2026-12-05 (night, by tap): he was told the tickets gave no clear way to take a posted comparison down, and chose "Remove button": a Remove button on your own post, in Friends' activity on Social, plus the same Remove on the Progress photos page next to that pose. Words in quotation marks are the words on the card Ryan tapped.
- Screen 8 Social, Friends' activity: the person's own posted comparison shows a Remove button. Nobody else sees that button.
- Screen 9a Progress photos: while a comparison for the pose on screen is posted, a line says it is posted to friends, with a Remove button beside it.
- Remove takes the post out of every friend's view at once. The two photos are not deleted and stay private.
- Deleting either photo still takes the post down (GYM-171). The "Post this comparison to friends" switch still turns itself off after posting (GYM-171).
- Data: the post row is removed or marked removed on the server; a friend's device can no longer load the photos through the post.
- Answered on 2026-12-06, see the decision lines under Build. Was: whether Remove asks first. This draft does not ask, because the photos are kept and the comparison can be posted again.
- Wire diagram: Remove on Social and on Progress photos carry this ticket's number. Mockup: add both (third mockup pass).
- Mockup pass 3, 2026-12-06: drawn on the mockup and shown to Ryan with a picture. He confirmed it by tap: "Yes, that's right". On Social the Remove button sits at the top right of the person's own post; on Progress photos the posted line with Remove sits under the switch.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: post a comparison, tap Remove on Social, and the post is gone for a friend account at once; the same from Progress photos; both photos are still in All my photos.
- A friend never sees a Remove button on someone else's post. After Remove, the old post cannot be opened from a friend's device.
- Formatting checked 10 times at phone, tablet and desktop: the Remove button does not cover the photos or the dates, and nothing is cut off.
**Function review** (each is checked before release, per GYM-80)
- A person can take down their own posted comparison with Remove, from Social and from Progress photos, and the photos are kept.
**Acceptance**
- [ ] Remove on your own post takes it down for every friend and keeps the photos. Right?
- [ ] Remove shows on Social and on Progress photos, and only to the person who posted.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-205.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-205.1 skill:qa: on phone, tablet and web, post and remove a comparison 10 times from each place with a friend account watching, and check the layout at all three sizes.
- [ ] GYM-205.2 Function review: go through each function review line above and record the result.

---

## GYM-207 Delete all my photos button on the All my photos list
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 9a Progress photos, All my photos
**Build**
- Asked for by Ryan on 2026-12-05 (night, by tap): GYM-175 keeps photos until the person deletes one photo, all photos or the account, but no screen had a way to delete all photos at once. He chose "Add Delete all my photos": at the bottom of the All my photos list, it asks first, and it takes down any posted comparisons. Words in quotation marks are the words on the card Ryan tapped.
- Screen 9a Progress photos, the All my photos list: a "Delete all my photos" button at the bottom of the list.
- Tapping it asks first, with a message that says every progress photo will be deleted and that this cannot be undone, and two buttons: Delete all and Keep them.
- Delete all removes every progress photo of the person from storage, takes down every posted comparison (GYM-171, GYM-205), and leaves the account and everything else as it was.
- It works on Free and on Pro, like deleting one photo (GYM-176).
- Data: the server deletes the files and the rows; nothing is kept for later.
- Wire diagram: the button carries this ticket's number. Mockup: add it to the All my photos list (third mockup pass).
- Mockup pass 3, 2026-12-06: drawn on the mockup and shown to Ryan with a picture. He confirmed it by tap: "Yes, that's right". The All my photos list is drawn for the first time: date, pose and body weight on each row with Delete, and Delete all my photos in red at the bottom.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: with several photos and a posted comparison, Delete all then Keep them changes nothing; Delete all then Delete all empties the list, removes the files from storage and takes the post down for a friend account.
- The account, workouts and stats are untouched. A new photo can be taken right after.
- Formatting checked 10 times at phone, tablet and desktop: the button sits at the bottom of a long list, the question fits with no text cut off.
**Function review** (each is checked before release, per GYM-80)
- A person can delete every progress photo at once from the All my photos list, after being asked, and posted comparisons come down.
**Acceptance**
- [ ] Delete all my photos sits at the bottom of the All my photos list, asks first, and cannot be undone. Right?
- [ ] It takes down posted comparisons and leaves the account as it was.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-207.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-207.1 skill:qa: on phone, tablet and web, run Delete all my photos 10 times with a friend account watching a posted comparison, confirm storage is empty, and check the layout at all three sizes.
- [ ] GYM-207.2 Function review: go through each function review line above and record the result.

---

## GYM-224 AI coach: suggestions can come from the whole exercise library, not only the first 400
**Layer:** 4 (Social and AI)
**Skills:** `skill:ai`, `skill:rust-service`, `skill:qa`
**Storyboard step:** 10 AI coach
**Build**
- Found by server wave 2 (stream s4 and the integration note, 2026-12-08): the coach prompt lists only the first 400 library ids, so the coach can never suggest most of the 2,871 exercises. Wave 3 work, ticket number given by the ticket audit (GYM-211). Builds on GYM-19.1 (`docs/changes/GYM-19.1-server2-coach-api.md`), which says the coach suggests library exercises only.
- The coach route chooses which library exercises go into the prompt from what fits the question and the person: today's muscle groups, their equipment, their starred and recent exercises, then other exercises for the same muscles, within a fixed size so cost stays near 0.9 cents a message.
- A suggested exercise that is not in the library is still refused, as now.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: questions about muscle groups whose exercises sit past the first 400 ids get suggestions from those groups; the prompt size stays within its limit.
- Edge cases: a person with no history, no equipment set, a question about cardio or stretching ("Coming soon" groups).
**Function review** (each is checked before release, per GYM-80)
- The coach can suggest any library exercise that fits, and never one outside the library.
**Acceptance**
- [ ] The coach suggests exercises from the whole library. Right?
- [ ] Nothing in this ticket ships to production until GYM-224.1 has passed.
**Skill tasks**
- [ ] GYM-224.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-224.2 Function review: go through each function review line and record the result.

---

## GYM-225 Leaderboard weight class from the person's logged body weight
**Layer:** 4 (Social and AI)
**Skills:** `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 7 Leaderboard, 7a Weight class
**Build**
- Found by server wave 2 (stream s10 and the integration note, 2026-12-08): with the server on, the Leaderboard weight class still uses the stand-in body weight. Wave 3 work, ticket number given by the ticket audit (GYM-211). Builds on GYM-71, GYM-191 and GYM-68 (`docs/changes/GYM-20-server2-social-app.md`).
- With the server on, the person's weight class and the weight ratio come from their newest weigh-in in `body_weight_logs` (migration 9120), the same number the ranks job copies.
- With no weigh-in, the open question from the wave 2 note applies (0.00 ratio, or a prompt to log one): ask Ryan, do not guess.
- With the switch off, the stand-in stays.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: weigh-ins in lb and kg, a new weigh-in that moves the person to another class, the ratio after each.
- Edge cases: no weigh-in, a weigh-in hidden from friends by the Body weight switch, offline.
- Formatting checked 10 times at phone, tablet and desktop.
**Function review** (each is checked before release, per GYM-80)
- The weight class and ratio on the Leaderboard match the person's newest weigh-in.
**Acceptance**
- [ ] The weight class follows the logged body weight with the server on. Right?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-225.1 has passed.
**Skill tasks**
- [ ] GYM-225.1 skill:qa: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-225.2 Function review: go through each function review line and record the result.

---

# Layer 5: Future

## GYM-50 Bring your own AI account for photos and videos (future idea)
**Layer:** 5 (Future)
**Skills:** `skill:research`, `skill:auth`, `skill:ai`, `skill:qa`
**Storyboard step:** Coach and Progress photos
**Build**
- Far down the line, an idea only: let a user connect their own Claude, ChatGPT or Grok account, so their progress photos (GYM-12) and coach videos (GYM-47) are sent to and handled by their own AI account with a prompt from the app, and not kept on our servers.
- This links back to the open decision on GYM-47 and GYM-19: where coach videos and photos are stored, for how long, and with what consent.
- Known snags to research before anything is built: these accounts are not storage (a clip can be analysed there but not pulled back later); a normal subscription cannot be plugged into another app, so users would need a developer key; and each provider has its own rules on images of people.
- An alternative with the same privacy benefit to compare against: keep the media on the user's phone or in their own iCloud or Google Drive, and only send a clip out when they ask for a check.
**Acceptance**
- [ ] A written recommendation: go ahead, use the on-device or own-cloud alternative, or drop the idea, with the reasons.
- [ ] Nothing is built until Ryan approves the recommendation.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-50.1 `skill:research` What each provider (Claude, ChatGPT, Grok) allows: connecting a user's own account or key from a third-party app, image and video limits, cost to the user, and privacy rules
- [ ] GYM-50.2 `skill:auth` Design sketch for connecting a user's own AI key safely, compared with on-device and own-cloud storage
- [ ] GYM-50.3 `skill:ai` Prompt design for photo comparison and video form checks that works across the providers
- [ ] GYM-50.4 `skill:qa` Follow-up validation, if built: a connected account receives the media, our servers keep none of it, and disconnecting removes access

---

## GYM-27 360° walkaround video turns into a new exercise (future)
**Layer:** 5 (Future)
**Skills:** `skill:3d-player`, `skill:ai`, `skill:research`
**Storyboard step:** suggestion box, new "Submit a new exercise" option
**Build (exploration first)**
- A user records a 360° walkaround video of someone doing an exercise on a machine and submits it as a new-exercise suggestion.
- AI checks whether the exercise is already in the library. If it's new, a pipeline estimates the body pose from the video, retargets it onto the Studio clay rig, and drafts an animation with a name and muscle map.
- Every draft goes to you for review in the admin view; nothing is added to the library automatically.
**Acceptance (for the exploration)**
- [ ] A written feasibility report: which pose-estimation and video-to-3D tools fit, accuracy on 5 test videos, cost per submission.
- [ ] A prototype that turns one test video into a draft Studio clay animation you can review.
**Skill tasks** (each becomes its own issue)
- [ ] GYM-27.1 `skill:research` Feasibility: compare pose-estimation and video-to-3D tools on 5 test walkaround videos, with accuracy and cost per submission
- [ ] GYM-27.2 `skill:ai` Pipeline prototype: video → pose → duplicate check against the library → draft name and muscle map
- [ ] GYM-27.3 `skill:3d-player` Retarget an estimated pose onto the Studio clay rig as a draft animation for admin review
- [ ] GYM-27.4 `skill:qa` Follow-up validation: check every function in this ticket (360° walkaround video turns into a new exercise (future)) works on phone, tablet and web before it goes to production, and write the result in `docs/validation/`

## GYM-153 Challenges move to a future layer, and the challenge card and button are hidden in the first build
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." On 2026-12-05 he confirmed this and added, about the challenge card and the Create a challenge button in the first build: "This should be hidden completely".
- This ticket records Ryan's final answer to open question 56 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- First build, Social (screen 8), all sizes: the challenge card and the Create a challenge button are not shown at all. No "Coming soon" note, no greyed out button, no empty heading. The parts above and below close up with the normal spacing.
- First build, Leaderboard (screen 7), tablet and desktop: the Create a challenge button is not shown at all.
- The phone jump link called Challenges is not shown either. It only scrolls to the challenge card, and the card is gone, so it would lead nowhere. The Activity jump link stays.
- No challenge table, service call or screen exists in the first build. GYM-01: take `Challenge` and `ChallengeEntry` out of and `challenges`, `challenge_entries` out of GYM-01.4. The tables are made by the future ticket.
- Write one new ticket in Layer 5 (Future) called "Challenges with friends". Move into it, word for word, GYM-21, the challenge half of GYM-21.1 and GYM-21.2, and build and review of the GYM-98 Social file. It carries Q56 to Q59 as open questions. Nothing in it is built until Ryan says so after the app is published. When it is built, the card, the button and the jump link come back.
- GYM-21: take out and acceptance. Change GYM-21.1 to "Leaderboard views" and GYM-21.2 to "Leaderboard screens per the mockup". Add a dated note: challenges moved to the future ticket, Ryan 2026-12-04, confirmed 2026-12-05. Line 2584 keeps badges for streaks only; badges for challenge wins move too.
- GYM-87: take "Create a challenge creates one" out of, delete, take "challenge" out of and "create a challenge" out of GYM-87.2. GYM-68: add a line that the Create a challenge button is hidden on the Leaderboard in the first build. GYM-98 Social file: move build and review to the future ticket, add one build line "the challenge card, the Create a challenge button and the Challenges jump link are hidden completely in the first build (Ryan, 2026-12-05)", mark questions 46 to 49 as put off, and correct the line count in GYM-98.10.
- GYM-02 and GYM-67: take out the word "challenges". Fix the NEW text of the GYM-99 clean-up item for GYM-02 the same way. GYM-11: take out "challenges" so the line can be tested.
- Open point: the menu line is called "Friends and challenges" (GYM-02, GYM-95, the storyboard steps, every desktop side menu). On 2026-12-05 Claude told Ryan it assumed the line reads "Friends" until challenges exist. That was Claude's assumption, not Ryan's words. Ryan must say yes or no before the name is changed. Until then the tickets keep the name as written.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule: every function tested 10 times, and the layout of Social and Leaderboard checked 10 times at phone, tablet and desktop sizes. Checks: (1) on Social, 10 times at each size, there is no challenge card, no Create a challenge button, no Challenges jump link and no "Coming soon" text about challenges; (2) on Leaderboard, 10 times at tablet and desktop, there is no Create a challenge button; (3) search frontend-tickets.md and the GYM-98 files for "challenge"; every hit outside the future ticket is a menu name, a dated note or the hidden line, none builds a challenge; (4) the database has no challenges or challenge_entries table after the first migrations run; (5) the menu line still opens Social every time. Edge cases: the Social page has no gap, empty heading or leftover divider where the card was, at any size; the phone jump row still looks right with one link fewer; the Leaderboard header at tablet and desktop has no hole where the button was; a Free user and a Pro user both see nothing about challenges; a screen reader finds no hidden challenge control; a deep link or old route to a challenge opens Social, not an error; GYM-87's rule that no button is silent still holds because the button is not there.
**Function review** (each is checked before release, per GYM-80)
- No challenge function and no challenge control exists in the first build; the card and button are hidden completely, and every challenge build line, test line and table lives only in the Layer 5 ticket, with Q56 to Q59 still open there.
- ---
**Acceptance**
- [ ] Challenges are not in the first build. The challenge card and the Create a challenge button are hidden completely until challenges are built.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-153.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-153.1 skill:qa: Follow-up validation: on phone, tablet and web, confirm 10 times each that the challenge card, the Create a challenge button and the Challenges jump link are not shown anywhere, that no challenge can be created, joined or seen, that Social and Leaderboard lay out cleanly without them, and that every older ticket line listed above was changed.
- [ ] GYM-153.2 Function review: go through each function review line above and record the result.
---

## GYM-154 What a challenge measures: put off with challenges, question kept open
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." Confirmed on 2026-12-05, with the card and button in the first build: "This should be hidden completely". He gave no answer on what a challenge measures.
- This ticket records Ryan's final answer to open question 57 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Nothing is built for this in the first build. This is part of the Q56 ticket, not separate work.
- The challenge card and the Create a challenge button are hidden completely in the first build, so no metric picker and no ready-made example such as "most weight moved this week" is shown anywhere.
- In the new Layer 5 challenge ticket, add the question as it was asked, with both options: total weight moved only (all exercises or one chosen exercise), or the same four as the friends leaderboard (total weight moved, workout streak, most improved, personal records set).
- GYM-21: the words "choose a metric and a date range" move to the future ticket with the rest of the line.
- GYM-01: the `Challenge` table with its `metric` field moves to the future ticket. Its final shape depends on this answer.
- GYM-98 Social file review (totals match logged sets, held sets do not count) moves to the future ticket.
- Open point: what a challenge can measure. Ryan must choose before the future ticket is built.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule (every function 10 times; layout 10 times at phone, tablet and desktop). In the first build the check is that nothing exists: 10 times at each size, no metric picker and no challenge example text anywhere on Social or Leaderboard; no `metric` field or `challenges` table in the database. Edge cases: the friends leaderboard still shows its own four measures and is not changed by this move; the search for "metric" in the first build tickets finds no challenge line.
**Function review** (each is checked before release, per GYM-80)
- No challenge metric is built, shown or stored in the first build; the question stays open in the future ticket.
- ---
**Acceptance**
- [ ] What a challenge measures is not decided. Challenges are not in the first build, and the card and button are hidden.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-154.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-154.1 skill:qa: Follow-up validation: confirm the question on what a challenge measures is listed as open in the Layer 5 challenge ticket, and that no first build screen, ticket or table mentions a challenge metric.
- [ ] GYM-154.2 Function review: go through each function review line above and record the result.
---

## GYM-155 Joining a challenge: put off with challenges, question kept open
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." Confirmed on 2026-12-05, with the card and button in the first build: "This should be hidden completely". He gave no answer on how an invited friend joins.
- This ticket records Ryan's final answer to open question 58 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Nothing is built for this in the first build. This is part of the Q56 ticket, not separate work.
- In the new Layer 5 challenge ticket, add the question as it was asked, with both options: an invite card in the Challenges part of Social with Join and Not now plus a notification, or a notification only that opens the challenge with a Join button.
- Move GYM-98 Social file build and review to the future ticket. The rule "nobody is added to a challenge without choosing it" goes with them and stays as written.
- GYM-21: the words "invite friends" and "joined" move to the future ticket.
- GYM-01 and GYM-01.4: `ChallengeEntry` and `challenge_entries` move to the future ticket.
- First build: the challenge card and the Create a challenge button are hidden completely, so there is no challenge invite card, no Join or Not now button for a challenge, and no challenge type of notification. Friend requests in GYM-20 are not touched.
- Open point: how an invited friend joins. Ryan must choose before the future ticket is built.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule (every function 10 times; layout 10 times at phone, tablet and desktop). In the first build the check is that nothing exists: 10 times at each size, Social shows no challenge card, no challenge invite card and no challenge Join button; no notification of a challenge type can be sent; no `challenge_entries` table exists. Edge cases: friend requests and their notifications (GYM-20) still work after the challenge lines are taken out; the Friends' activity list shows no challenge posts; the notification list has no empty or broken row where a challenge invite would be.
**Function review** (each is checked before release, per GYM-80)
- No one can be invited to or join a challenge in the first build, and nothing about challenges is shown; the joining rule and its question live in the future ticket.
- ---
**Acceptance**
- [ ] How a friend joins a challenge is not decided. Challenges are not in the first build, and the card and button are hidden.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-155.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-155.1 skill:qa: Follow-up validation: confirm the question on how a friend joins is listed as open in the Layer 5 challenge ticket, and that the first build has no challenge card, invite, Join button, challenge notification or challenge_entries table.
- [ ] GYM-155.2 Function review: go through each function review line above and record the result.
---

## GYM-156 Challenges on Free or Pro: put off with challenges, question kept open
**Layer:** 5 (Future)
**Skills:** `skill:design`, `skill:expo-app`, `skill:postgres`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan: On 2026-12-04, by voice: "Challenges are going to be a future thing after we see progress. Push that way far out, after the app is even built and published." Confirmed on 2026-12-05, with the card and button in the first build: "This should be hidden completely". He gave no answer on whether challenges are Free or Pro.
- This ticket records Ryan's final answer to open question 59 (docs/reviews/open-questions-2026-12-04.md), read back to him with pictures on 2026-12-05. Words in quotation marks come from the notes of what he said aloud and may not be word for word. Where an older ticket says something different, this ticket wins.
- Nothing is built for this in the first build. This is part of the Q56 ticket, not separate work.
- In the new Layer 5 challenge ticket, add the question as it was asked, with the three options: free for everyone; Pro, with a locked card and Go Pro for a Free user; or anyone can join but only Pro can create.
- GYM-94 is not changed: the Pro list stays at six features and no challenge entitlement is added to the plan tables in GYM-94.2.
- GYM-42: take "challenges" out of the example list, with a dated note that challenges moved to the future ticket (Ryan, 2026-12-04, confirmed 2026-12-05).
- GYM-21: "any user can create one" moves to the future ticket and is marked as waiting on this question.
- First build: the challenge card and the Create a challenge button are hidden completely for every user. A Free user sees no locked challenge card and no Go Pro prompt about challenges. Go Pro screen (2a): the Pro list shows only the six GYM-94 features, with no line about challenges.
- Open point: are challenges Free, Pro, or free to join and Pro to create. Ryan must choose before the future ticket is built.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Follow the GYM-100 rule (every function 10 times; layout 10 times at phone, tablet and desktop). Checks: 10 times at each size, the Go Pro screen lists the six Pro features and no challenge line, for a Free user and for a Pro user; Social shows no challenge card, locked or open, to a Free user or a Pro user; the plan and entitlement tables hold no challenge entry. Edge cases: a user who goes from Pro to Free and back sees no challenge item at any step; the bracket placeholder text from the mockup ("decide which") never shows in the built app.
**Function review** (each is checked before release, per GYM-80)
- The first build has six Pro features, no challenge entitlement and no challenge card for any plan; Free or Pro for challenges is decided later in the future ticket.
**Acceptance**
- [ ] Whether challenges are Free or Pro is not decided. Challenges are not in the first build, and nothing about them is shown.
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-156.1 has passed.
**Skill tasks** (kept inside this ticket: on 2026-12-05 Ryan chose one GitHub issue per ticket for these)
- [ ] GYM-156.1 skill:qa: Follow-up validation: confirm the Free or Pro question for challenges is listed as open in the Layer 5 challenge ticket, and that the Go Pro screen, the locked cards and the plan tables say nothing about challenges.
- [ ] GYM-156.2 Function review: go through each function review line above and record the result.

# The 2026-12-14 app flow (GYM-302 to GYM-311)

## GYM-310 Social: Coaches (backlog)
**Status:** Backlog. Ryan, by voice, 2026-12-21: "So the coach should be just taken out of the project right now. And backlogged." The Coming soon card was removed from Social (`docs/changes/GYM-310-remove.md`). Everything below is kept for when he picks it up again; nothing is built from it until then.
**Layer:** 4 (Social and AI)
**Skills:** `skill:design`, `skill:expo-app`, `skill:qa`
**Storyboard step:** 8 Social
**Build**
- Asked for by Ryan on 2026-12-14 (voice): Social gets Coaches, real people: "where people online can become a real life coach, where you can hire somebody." For now: "the coaches menu will be shown as coming soon." Words in quotation marks come from the notes of what he said aloud and may not be word for word. GitHub issue #1031.
- How to build it: a Coaches entry inside Social, marked Coming soon. It opens nothing yet.
- These are real people, not the AI coach (GYM-19, GYM-79). The wording must keep the two apart.
- No tables, payments or messages are built in this ticket.
- Open point: Not settled yet, so none of these is built as a guess:
  - Everything about hiring coaches: who can become a coach, how they are checked, what a person pays and how, what the app takes, messages between coach and person, reviews, and the rules for a paid service in the app stores.
  - Where the Coaches entry sits inside Social.
**Testing** (per GYM-100: every function is tested 10 times, and the formatting is checked 10 times at phone, tablet and desktop)
- Every function tested 10 times: the Coaches entry shows inside Social; it reads Coming soon; tapping it opens nothing and breaks nothing.
- Edge cases: a person with no friends, offline, Free and Pro, a screen reader (the entry says it is coming soon).
- Formatting checked 10 times at phone (390x844), tablet (820x1180) and desktop (1440x900): nothing cut off, nothing overlapping a button, no text bleeding over.
**Function review** (each is checked before release, per GYM-80)
- Coaches entry: shown in Social with the words Coming soon.
- Tap: nothing opens.
**Acceptance**
- [ ] Does Social show Coaches marked Coming soon?
- [ ] Does tapping it open nothing?
- [ ] It holds on phone, tablet and web.
- [ ] Nothing in this ticket ships to production until GYM-310.1 has passed.
**Skill tasks**
- [ ] GYM-310.1 `skill:qa`: Follow-up validation, run separately with fresh context, against the testing list above.
- [ ] GYM-310.2 Function review: go through each function review line and record the result.
- [ ] GYM-310.3 `skill:design`: the mockup at phone, tablet and desktop for Ryan's OK, with the open points answered first.
- [ ] GYM-310.4 `skill:expo-app`: the build, with its check script and the wire diagram inputs updated.

---

