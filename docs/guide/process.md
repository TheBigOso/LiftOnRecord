# How work is done: tickets, order of work, proof, validation

Moved word for word out of CLAUDE.md on 2026-12-21 to keep sessions small. Where this file and `docs/decisions-summary.md` differ, the summary wins. Open this file only when the job needs it.

The "Cost and pace" rules at the end win over everything above them.

## How work is done
**Ticket rules (GYM-100):** every ticket has three parts: what Ryan said, how to build it, and how it is tested. Use `docs/tickets/TEMPLATE.md`; a ticket missing a part is sent back. While building, every function and every screen's layout is checked once per size (phone, tablet, computer). The full 10 runs per function and per size are done once, right before the Approve that merges the work, and the counts go in the change note (see "Cost and pace" below). Nothing ships until its check task passes.

**Wire diagram approved:** Ryan approved the wire diagram on 2026-12-05 (GYM-100), so building has started. The start sequence below is done.

**Start sequence (in this order, before any building):** 1. GYM-30 update Claude and all Claude plugins → 2. GYM-00 create the GitHub issues → 3. GYM-31 update the tickets → 4. GYM-38 design: Workout settings and the weekly focus switch, and every mockup screen at phone, tablet and desktop sizes → 5. GYM-32 Ryan reviews and approves the storyboard flow and mockups. Building starts only after Ryan's sign-off is in `docs/decisions.md`.

1. **Layers, most important first.** 0 Foundation → 1 Browse and play → 2 Train and track → 3 Quality loop → 4 Social and AI → 5 Future. Finish and ship a layer before starting the next.
2. **One skill lane per run.** Every sub-task (GYM-xx.n) has one `skill:` label. Pick sub-tasks with one label, load only that lane's skills (table below), finish them, then move to the next lane.
3. **Granular and specific.** Each sub-task is small enough for one run and has a clear done condition. Check the parent ticket's acceptance boxes when done.
4. **New ideas** become issues from the "Gym app ticket" template with the `needs-approval` label.
5. **Dispatch:** every ticket has a ready-to-paste prompt in `dispatch-prompts.md`, so Ryan can start work from his phone.
6. **Big batch jobs** (e.g. exercise animation batches): at most three helper agents at a time (see "Cost and pace" below). Render videos on Ryan's PC, not the sandbox.

### Proof of every change
Every edit, however small, ships with evidence Ryan can look at without running anything.
- **Screenshots** of every screen the change touches, always at all three sizes: phone (390 px), tablet (1024 px) and desktop (1440 px). Show before and after side by side when something existing changed.
- **Visual diff:** for changed screens, a third image with the changed areas highlighted (Playwright screenshot comparison), plus a plain-words summary of the code diff.
- **A short screen recording** (10 to 30 seconds, MP4 or GIF) for anything that moves or flows: animations, navigation, forms, offline/sync behaviour. Web: Playwright `recordVideo`; phones: Maestro `startRecording`.
- **Backend-only changes** (database, edge functions, scripts): a screenshot or pasted output of the tests passing and of a sample query or API response.
- **A change document** at `docs/changes/<sub-task id>.md` (e.g. `docs/changes/GYM-07.2.md`) using `docs/changes/TEMPLATE.md`: what changed and why, files touched, how it was tested, the screenshots and recording embedded, anything left undone, and how to undo it.
- Save screenshots and recordings under `docs/changes/media/<sub-task id>/`, link them in the change document, and embed them in the pull request description (which uses `.github/pull_request_template.md`).
- A pull request without its proof isn't ready for review.

### Independent validation (before Ryan sees anything)
- Builders test their own work, but nothing reaches Ryan until a **separate validation run** has checked it. The validator starts fresh (it didn't write the code), loads only the `qa` skill, and physically goes through the changed parts of the app on web, iPhone and Android: every button, link, video, selection, form and document the change touches, plus obvious wrong inputs.
- It writes `docs/validation/<sub-task id>.md` and adds the `validated` label only when everything passes. Failures go back to the builder, not to Ryan.
- **Release gate (GYM-80):** nothing goes to production until the check task of its ticket (the `skill:qa` sub-task, normally the last one) is closed and `validated`. Every new ticket must end with a check task. Each release writes `docs/reviews/release-<date>.md` and is rechecked in production afterwards.
- **Daily full-app walkthrough** (GYM-28): every morning the whole app is checked on web, iPhone and Android: all screens, buttons and links; every video (full library weekly); the AI coach chat; comments; the suggestion box; every selection; search; offline; sign-in; docs links. Ryan gets a daily report, and each new failure becomes a `bug` issue.

### Steve, the project manager
- Steve (`.claude/agents/steve.md`) represents Ryan's intent. His source of truth is `docs/decisions.md` (everything Ryan has said, dated; newest wins), then this file, the tickets and the mockups.
- **Review order for every pull request:** builder → independent validation (`validated`) → Steve (`steve-approved`) → Ryan approves → merge. Only Ryan merges.
- Builders ask Steve "does Ryan want X?" instead of guessing. If the sources don't answer it, Steve asks Ryan with a `Steve asks:` GitHub issue (push notification via a mention, one-tap checkboxes), logs Ryan's answer in `docs/decisions.md`, and tells the builder.
- When Ryan adds or changes a want anywhere, it goes into `docs/decisions.md` the same day.

## Guardrails
- **Privacy first.** Nothing is shared with friends until the user turns it on. Consent screens use the exact short copy in GYM-20: three lines at most, two equal-sized buttons. Contacts are hashed on the phone and never uploaded. Enforce privacy in the database, not just the UI.
- **Honest pricing (before launch).** Plain free-tier limits, a reminder before any trial charges, one-tap cancel. Surprise charges are the top complaint about competitors.
- **Secure logins.** Social sign-in only through OAuth (PKCE); never store social passwords. Admin accounts must use two-factor authentication.
- **AI calls only from server-side edge functions.** No API keys in the app. Per-user daily limits.
- **Nothing joins the library or a layer without Ryan's approval** (AI drafts, research ideas labelled `needs-approval`).
- **Design before build.** Changes to screens are made in the mockups first, then built.

## How Ryan likes to work
- Never use the section symbol; write "section".
- When Ryan's approval is needed (e.g. a diff preview), end with a clickable Approve button instead of asking him to type "approve".
- Tickets must be very specific so a build run can follow them exactly.
- Wants to see every edit: screenshots and/or a video, a visual diff of what changed, and a document describing each change.
- Calls the project manager agent **Steve**; Steve checks every push against what Ryan said and asks him via push notification when something isn't decided.
- Wants an independent validation layer on every change and a daily walkthrough of the whole app, so what he sees is already proven solid.
- He often adds ideas mid-conversation by voice; capture each one as a ticket or sub-task and update the storyboard.
- Watches usage closely: he would rather wait for a smaller, finished batch than have ten things running at once. See "Cost and pace".

## Cost and pace (Ryan, 2026-12-19)
Usage ran out twice in December because too much ran at once and the same runs were paid for twice after restarts. These five rules come first when they clash with anything above.

1. **An approval covers one task only.** Ryan's yes applies to the thing in front of him, not to later work that looks like it. It carries forward only when he says "from now on" or "always". Anything written down as a standing rule is checked with him before it is used again, and a rule meant for one night is deleted when that night is over.
2. **Size it before starting.** Anything bigger than a single small change gets a plain estimate first (roughly how many hours, how many helpers, how many test runs). Nothing starts until Ryan says go.
3. **No open-ended work while Ryan is away.** "Do as much as you can" is not a plan. Agree a short named list of jobs, and stop at the end of it rather than finding more.
4. **Test light while building, heavy before the merge.** Ryan chose this on 2026-12-20, knowing it lets more reach him unchecked, because the checking was most of a batch's cost. While building: ONE run per check, at phone size only, and proof screenshots at phone size only. Only when a batch is about to be merged: the other two sizes, the full 10 runs, and proof at all three. Rebuild the web export as few times as possible and run several checks against one build. Runs that are owed are named in the change note, never skipped quietly, and a check is never deleted or weakened to make a batch pass.
5. **Small batches.** Three or four tickets at a time, built, checked and merged, then the next batch. Do not open a new batch while an earlier one is waiting for Ryan's Approve.

Also: keep a batch small enough that a surprise shows up within the hour, since batch A spent two hours before anyone learned that eight check scripts were already broken. At most three helper agents at a time; they share one slow test machine, so more helpers means queueing, timeouts and paying twice. A helper that stops is resumed, not restarted from the beginning.

## Other places the plan lives
- `docs/project-report.md`: the overview for people and new chats.
- `research/`: competitor matrix, ideas, what users hate, 12 idea tickets waiting for approval.
- `create-issues.sh`: turns `frontend-tickets.md` into GitHub issues.
