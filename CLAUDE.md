# CLAUDE.md: Lift On Record (gym app)

This file loads into every session, so it holds only what every session needs. Keep it under 80 lines; put detail in `docs/guide/`. If a request conflicts with this file, ask Ryan (TheBigOso, the owner) before acting.

## What this is
**Lift On Record** (liftonrecord.com): a workout logging app built around Ryan's own library of 2,871+ 3D exercise animations on the light-gray Studio clay character, with the working muscles highlighted.

**Direction (Ryan, 2026-12-21): simplify the app, then build up from there.** On now: sign in, Home, muscle groups, picking exercises, the Exercise page with sets, reps and weight, Finish and its summary, recent and saved workouts, Stats, Profile, Workout settings. Hidden in `liftonrecord/src/slim/slim-loop.ts` and in the backlog: Social, Leaderboard, AI coach, Pro and ads, progress photos, the Developer panel. Don't propose or start backlog work, and don't delete it.

## Save tokens: what to open, and what not to
- **Read when needed, not by default:**
  - What Ryan has decided, one page: `docs/decisions-summary.md`. Read it before changing how the app looks or works.
  - Features, flow, navigation: `docs/guide/product.md`
  - Tickets, proof, validation, order of work: `docs/guide/process.md`
  - Specialists and the skills each lane loads: `docs/guide/team.md`
  - Authoring exercise animations: `skills.md`, then `memory.md`
- **Search, never read whole:** `frontend-tickets.md` (roughly 180,000 to 265,000 tokens; `grep -n "^## GYM-xx"`, then read that section), `backlog-tickets.md` (backlog tickets, split out in PR 1058; open only if Ryan asks about one), `docs/decisions.md` (about 26,000; grep the GYM number), `dispatch-prompts.md`.
- **Skip:** `docs/changes/`, `docs/validation/`, `docs/reviews/`, `docs/batches/` are dated records. Open one only for the ticket you are on.
- **Blocked in `.claude/settings.json`:** big data and generated files. Use a script that prints only the rows you need. If a job must edit one, ask Ryan before lifting the block.
- **GitHub issues:** leave out the backlog (`-label:backlog`). Open issues may already be built, so check the comments and the code first.
- **Searching code:** limit it to a folder (`liftonrecord/src`, `services`, `supabase`), not the whole repo.

## Where things are
- `liftonrecord/` the Expo app (screens in `src/app/`; its own rules are in `liftonrecord/AGENTS.md`), `services/` Rust, `supabase/` database, `src/` + `build/` + `exports/` the exercise animations.
- Storyboard and ticket table: https://claude.ai/artifact/Twsrp2JE8y8xZVzdYgzkHC. Mockups of every screen: https://claude.ai/artifact/Ch5f4PkAY4xZsDX1di8zpT

## Settled (don't reopen without asking)
- **Name:** Lift On Record for people, LiftOnRecord where one word is needed, liftonrecord only in addresses and schemes. The player screen is the **Exercise** page, never "RepRig".
- **Stack:** React Native + Expo Router in TypeScript, exported to the web; Rust services; Postgres on Supabase with row-level security on every table.
- **Look:** black #0A0A0A background, white lettering, bright orange #FF7A1A behind buttons and selections with **black bold** lettering on it. Barlow Condensed headings, Barlow body.
- **Exercises:** never rename library exercises (Ryan's three exceptions, ids unchanged: "Lever ..." became "Machine ...", GYM-367, 28 misspelled names were corrected, GYM-399, and the second Frog Crunch became Frog Tuck Crunch, issue 993). Models come from Supabase Storage, not the app bundle. GymVisual and Lyfta are references only: never their media.
- **References:** ACSM first, then peer-reviewed studies. Never invent a study. Rules in `.claude/skills/acsm-references/SKILL.md`.

## Guardrails
- **Privacy first:** nothing is shared until the user turns it on. Enforce it in the database, not just the screen. Consent screens use the exact copy in GYM-20. Contacts are hashed on the phone, never uploaded.
- **Secure logins:** social sign-in only through OAuth (PKCE). Admin accounts must use two-factor.
- **No keys in the app or the repo** (the repo is public). AI calls only from the server, with per-user daily limits.
- **Honest pricing** if paid plans return: plain limits, a reminder before a trial charges, one-tap cancel.
- Nothing joins the library or a layer without Ryan's approval. Screen changes are made in the mockups first, then built.
- Only Ryan merges. Never push to main.

## Cost and pace (Ryan, 2026-12-19; these win over other process rules)
1. **An approval covers one task only**, unless he says "from now on" or "always".
2. **Size it before starting.** Anything bigger than one small change gets a plain estimate first (hours, helpers, test runs), and waits for his go.
3. **No open-ended work while he is away.** Agree a short named list and stop at the end of it.
4. **Test light while building, heavy before the merge.** Building: one run per check, phone size, phone screenshots. Before a merge: the other two sizes, the full 10 runs, proof at all three. Name any runs still owed; never delete or weaken a check.
5. **Small batches:** three or four tickets, built, checked and merged before the next. At most three helper agents at a time. Resume a stopped helper, don't restart it.

## How work reaches Ryan
- Every ticket says what Ryan said, how to build it and how it is tested (`docs/tickets/TEMPLATE.md`). Commits start with the ticket id.
- Every change has proof he can look at: before and after screenshots, a short recording for anything that moves, and a change note in `docs/changes/`. Details are in `docs/guide/process.md`.
- Review order: builder, then an independent check (Rachel, `validated`), then Steve (`steve-approved`), then Ryan.
- If something isn't decided, don't guess: ask Steve, who asks Ryan. New wants go into `docs/decisions.md` the same day, and into `docs/decisions-summary.md` if they change what stands today.

## Working with Ryan
- Plain words. Never use the section symbol; write "section".
- When his approval is needed, end with a clickable Approve button instead of asking him to type "approve".
- He often adds ideas by voice mid-conversation: capture each one as a ticket.
