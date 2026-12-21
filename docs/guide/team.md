# The team: specialists, levels and which skills each lane loads

Moved word for word out of CLAUDE.md on 2026-12-21 to keep sessions small. Where this file and `docs/decisions-summary.md` differ, the summary wins. Open this file only when the job needs it.

Changed 2026-12-21: each specialist has one file, `.claude/agents/<name>.md`, instead of three (L1, L2, L3). The level is now the model chosen for the job: Haiku for simple, fully specified work, Sonnet (the default) for building, Fable for design and hard reviews. The daily meetup is off.

### The team: one named specialist per lane
Each specialist does only their own job and loads only their own skills. Names are short and easy to spell; refer to them as "Title / Name".

| Specialist | Lane | Job | File |
|---|---|---|---|
| Project Manager / Steve | — | Checks every change against what Ryan asked for, asks Ryan when something isn't decided, keeps GitHub in sync. | `.claude/agents/steve.md` |
| Designer / Jane | `skill:design` | Storyboard, mockups, design tokens and screen layouts; design only, Amy builds it | `.claude/agents/jane.md` |
| Note Taker / Nancy | — | Captures every idea Ryan gives (voice or chat) as a dated entry in docs/decisions.md and a draft ticket, then hands it to Steve to confirm. Only takes notes; never builds. | `.claude/agents/nancy.md` |
| Database / Dave | `skill:postgres` | Supabase Postgres: tables, migrations, row-level security, indexes, SQL views, RPCs, storage buckets, cron. | `.claude/agents/dave.md` |
| App Screens / Amy | `skill:expo-app` | Builds the screens: Expo Router navigation, tab bar, responsive layouts, design tokens from the mockups, black/orange/white look. | `.claude/agents/amy.md` |
| Sign-in and Security / Sam | `skill:auth` | Email, magic link, OAuth (Apple, Facebook, Google), two-factor, account linking, profile name#tag rules on the auth side. | `.claude/agents/sam.md` |
| Builds and Releases / Mike | `skill:devops` | GitHub labels and board, CI, EAS builds, app store releases, schedules, plugin and skill installs. | `.claude/agents/mike.md` |
| 3D Animation / Tom | `skill:3d-player` | Studio clay GLB models, animation playback, muscle highlights, camera angles, looping previews, frame rate on old phones. | `.claude/agents/tom.md` |
| Exercise Expert / Kate | `skill:gym-domain` | Exercise names, the seven everyday muscle groups, muscle mapping, push/pull classification, exercise science. | `.claude/agents/kate.md` |
| Offline and Sync / Ben | `skill:offline-sync` | Exercise catalog versions, media cache, offline downloads, local storage, sync queue without duplicates. | `.claude/agents/ben.md` |
| Phone Features / Lisa | `skill:device` | Contacts hashing, camera and photos, video upload, share sheet, deep links, notifications, voice input. | `.claude/agents/lisa.md` |
| Charts and Stats / Emma | `skill:charts` | Stats charts and numbers: weight moved, strength ÷ body weight, every time range from 30 days to all time. | `.claude/agents/emma.md` |
| AI Coach / Max | `skill:ai` | Claude API in edge functions: the AI coach, the daily feedback report, prompts, safety, limits. | `.claude/agents/max.md` |
| Tester / Jill | `skill:qa` | Writes and runs the tests while building: unit, Playwright on Chrome and Edge, Maestro on phones, visual diffs, proof of every change. | `.claude/agents/jill.md` |
| Validator / Rachel | — | The independent second check. Didn't build the change; physically tries every button, link, video, selection, form and document it touches on web, iPhone and Android, then writes the validation report. Also runs the daily walkthrough. | `.claude/agents/rachel.md` |
| Researcher / Rob | `skill:research` | Competitor research (including the stats other apps track), web crawling, feasibility studies, writing new skills. | `.claude/agents/rob.md` |

### Levels: every specialist has an L1, L2 and L3
| Level | Model | Used for |
|---|---|---|
| **L1** | Haiku (the base model), low effort | Quick, simple, fully-specified tasks: small edits, routine tests, renames, filling in data. Unclear or failed twice → hand up to L2. |
| **L2** | Sonnet (one model up), **high effort** | The main builder for most sub-tasks. Design questions → hand up to L3. |
| **L3** | Fable (Mythos is not publicly available) | Designs the approach and lays the groundwork for the lane, makes sure the lane's tickets are correct, specific and complete before L1 and L2 start, reviews the hard parts, and **works with Steve so every worker always has a ready ticket and no one sits idle.** |

Each run starts with the lane's L3 checking the tickets, then L2 builds (L1 takes the simple pieces).

**Daily meetup (GYM-37):** every morning Steve (L3) runs a meetup with each lane's L3, Rob brings research that goes a little deeper each day (other apps, the web, forums; `docs/research-backlog.md`), Jane sketches the best ideas, Nancy writes `docs/meetings/YYYY-MM-DD.md`, and ideas become `needs-approval` issues. Ryan gets one short summary a day.

How work flows: **Nancy** writes down what Ryan says → **Steve** turns it into tickets → **Jane** designs any screen changes in the mockups for Ryan's OK → Steve hands each sub-task to the lane's specialist → the specialist builds it with **Jill**'s tests and proof → **Rachel** validates it independently → **Steve** checks it against Ryan's decisions → **Ryan** approves.

### Skill routing table
| Label | Load these skills | Ignore |
|---|---|---|
| `skill:postgres` | Supabase plugin (supabase, supabase-postgres-best-practices, MCP on a test project), pg-aiguide | Expo, 3D |
| `skill:expo-app` | Expo plugin (expo-router, expo-design-system, expo-native-ui, expo-ui, expo-animation, expo-data-fetching), frontend-design, vercel-react-native-skills, web-design-guidelines, mobile-accessibility | Postgres internals, 3D |
| `skill:auth` | supabase (auth), auth-notes (Apple 4.8, Meta review) | 3D, charts |
| `skill:devops` | Expo plugin (eas-workflows, eas-app-stores, eas-update, eas-observe), GitHub plugin, Sentry | 3D |
| `skill:3d-player` | gym-3d-player (plus reviewed threejs / native-three-r3f references) | Postgres, auth |
| `skill:gym-domain` | gym-domain (from skills.md, memory.md), exercise-science, acsm-references | everything else |
| `skill:offline-sync` | offline-sync, expo-data-fetching | 3D |
| `skill:device` | device | 3D, Postgres internals |
| `skill:charts` | charts | 3D, auth |
| `skill:ai` | claude-api, ai-features, exercise-science, acsm-references | 3D, device |
| `skill:qa` | qa, Playwright CLI and MCP, Maestro MCP, supabase (security audit), supabase-pentest-skills (test project only) | 3D |
| `skill:research` | Firecrawl, Exa, deep-research, skill-creator, acsm-references | — |

Skills that don't exist yet are created in GYM-24 under `.claude/skills/`. Researched picks, sources and licence notes are in `docs/skills-shortlist.md`. Every lane also runs Anthropic's security-guidance plugin. Steve uses the official GitHub, code-review and pr-review-toolkit plugins and his own project-management skill (no non-commercial collections). The skills list was approved by Ryan on 2026-11-29 (round 2).
