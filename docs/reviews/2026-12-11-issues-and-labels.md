# Issues to add and tickets to label (for Ryan's Approve)

Checked 2026-12-11 against GitHub issues, `main` and every branch. Nothing here has been written to GitHub yet.

Core means it serves browsing workouts for ideas or tracking what you did. Cost: free, small (inside free tiers), or adds cost (a paid service or usage bill).

## 1. New GitHub issues to create (56)

Each gets the ticket's own text as its body. The 17 marked Built also get the new label.

| Ticket | Title | Status | Where | Core | Cost |
|---|---|---|---|---|---|
| GYM-208 | Delete account: a button in Profile that asks twice, removes everything and signs out | Built | main |  | free |
| GYM-211 | Ticket audit: every merged pull request and commit is attached to a ticket | Process, done | main |  | free |
| GYM-212 | Parallel build process: twelve app screens built side by side, one tap approves the batch | Process, done | main |  | free |
| GYM-213 | Joining pass: the wave 1 screens talk to each other, and the final validation fixes | Built | main | yes | free |
| GYM-214 | Server base and the wave 1 database join, pushed to gymbro-dev | Built | main |  | small |
| GYM-215 | Rust api core: token checks, database access as the user, /health, /v1/me, Delete account route | Built | main |  | adds cost |
| GYM-216 | Rust worker and outside clients: scheduled jobs, Claude, GitHub, RevenueCat, Resend, Expo push | Built | main |  | adds cost |
| GYM-217 | Server wave 1 full join: one Rust workspace, secrets kept out of git, server CI on main | Process, done | main |  | free |
| GYM-218 | Server wave 2 Phase 0: the contracts every stream builds against | Built | main |  | free |
| GYM-219 | Deploy prep for the Rust services (no deploy): two-step developer check, images, worker config, key check | Built | main |  | adds cost |
| GYM-220 | push.sh: migrations pushed in the right order, each with its version record | Process, done | main |  | free |
| GYM-221 | Server wave 2 integration and validator fixes | Built | main |  | free |
| GYM-222 | Local switch-on end to end: the app, the Rust api and Postgres running together on one machine | Process, done | main |  | free |
| GYM-223 | Developer panel: creating a ticket is safe to send twice and never holds the database while GitHub works | Built | main |  | free |
| GYM-224 | AI coach: suggestions can come from the whole exercise library, not only the first 400 | Built | main | yes | adds cost |
| GYM-225 | Leaderboard weight class from the person's logged body weight | Built | main |  | free |
| GYM-226 | Records and the comparison with last time show on screen when the server is on | Partly built | main | yes | small |
| GYM-227 | Create account opens its own screen | Built | main |  | small |
| GYM-228 | Forgot password opens its own screen | Built | main |  | small |
| GYM-235 | The top 50 exercises go into the app first | Built | main | yes | free |
| GYM-236 | Muscle group pictures on the group tiles | Built | main | yes | free |
| GYM-237 | A still picture of each top 50 exercise | Built | main | yes | free |
| GYM-238 | The 3D model player in the app | Built | main | yes | free |
| GYM-239 | Research and test each of the top 50 | Process, done | main | yes | free |
| GYM-240 | The next 200 exercises (the top 250) | Partly built | main | yes | free |
| GYM-241 | Exercise models from Supabase Storage, downloaded and saved for offline use | Partly built | main | yes | small |
| GYM-242 | Research and test each of the next 200 | Process, done | main | yes | free |
| GYM-243 | Thumbs and fists close fully on held bars, dumbbells and handles (after the MVP) | Not started | main | yes | free |
| GYM-244 | Push notifications: device token, register at sign in, and the sends for GYM-200 and GYM-136 | Only on a branch | mvp7-push |  | small |
| GYM-245 | Store builds: EAS profiles, app ids, permission wording, dev client | Only on a branch | mvp8-store-builds |  | adds cost |
| GYM-246 | Production go-live: Rust api and worker on Fly, paid Supabase production project, Resend for sign-in email, server switch on in release builds | Only on a branch | mvp9-go-live |  | adds cost |
| GYM-247 | Store listing and compliance: privacy policy, terms, account deletion page, privacy labels, age rating, store text and screenshots | Only on a branch | mvp10-store-listing |  | free |
| GYM-248 | Back goes where you came from, everywhere | Only on a branch | flow-back | yes | free |
| GYM-249 | Saved workout detail screen: Start, Edit and Share | Only on a branch | flow-saved | yes | free |
| GYM-250 | Set logger stays in view, and section chips under the exercise name | Only on a branch | flow-logger | yes | free |
| GYM-251 | Coach and Stats open as a sheet over your workout | Only on a branch | flow-sheets | yes | free |
| GYM-252 | Menu: the same menu on phone, tablet and computer | Only on a branch | flow-menu |  | free |
| GYM-253 | Workout finish, summary, then Save or Share, as one smooth path | Only on a branch | flow-finish | yes | free |
| GYM-254 | Home hierarchy: one main action, then the tiles, then your workouts, then a small stats glance | Only on a branch | flow-home | yes | free |
| GYM-255 | Readability and tap targets on every screen | Only on a branch | flow-a11y |  | free |
| GYM-256 | Signing in brings back everything you did before | Partly built | handoff-2026-12-09 | yes | adds cost |
| GYM-257 | Everything you do is saved on the phone | Partly built | handoff-2026-12-09 | yes | free |
| GYM-258 | Coming back to an unfinished workout | Partly built | handoff-2026-12-09 | yes | free |
| GYM-259 | Research: how other apps handle an unfinished workout | Process, open | handoff-2026-12-09 | yes | free |
| GYM-260 | Developer and admin roles on the back end, and a Developer panel that really works | Partly built | handoff-2026-12-09 |  | small |
| GYM-261 | Back end and sessions group: research first, Ryan signs off, then build | Process, open | handoff-2026-12-09 |  | free |
| GYM-262 | Paying on a computer, with plan and payment history on the profile | Not started | handoff-2026-12-09 |  | small |
| GYM-263 | Testing everything from the 2026-12-09 session | Process, open | handoff-2026-12-09 |  | free |
| GYM-264 | Production database, separate from the test one | Not started | handoff-2026-12-09 |  | adds cost |
| GYM-265 | Email service for sign-up, reset and notice emails | Partly built | handoff-2026-12-09 |  | small |
| GYM-266 | 3D model storage and upload | Partly built | handoff-2026-12-09 | yes | small |
| GYM-267 | Sign in with Apple, Google and Facebook | Partly built | handoff-2026-12-09 |  | small |
| GYM-268 | Push notification keys and sending | Partly built | handoff-2026-12-09 |  | free |
| GYM-269 | Backups, error tracking and monitoring | Not started | handoff-2026-12-09 |  | small |
| GYM-270 | Abuse limits and photo checks | Partly built | handoff-2026-12-09 |  | small |
| GYM-271 | Rework the wire diagram to include the back end and everything from 2026-12-09 | Process, open | handoff-2026-12-09 |  | free |

## 2. Existing issues to label "built, needs verification" (112)

Open issues whose work is built on `main`. The label does not close them; you check each one and close it yourself.

| Ticket | Title | Status | Where | Core | Cost |
|---|---|---|---|---|---|
| GYM-01 | Postgres data model (Supabase) | Built | main | yes | small |
| GYM-02 | App shell: the bottom bar, the tablet rail, the computer side menu, the Menu and the routes | Built | main | yes | free |
| GYM-05 | Home endless scroll | Built | main | yes | small |
| GYM-08 | Set logging | Built | main | yes | small |
| GYM-10 | Stats and progress | Built | main | yes | small |
| GYM-13 | Search bar on Home | Built | main | yes | free |
| GYM-14 | Favorites (stars) | Built | main | yes | free |
| GYM-38 | Workout settings and weekly focus switch | Built | main | yes | free |
| GYM-43 | Developer panel (hidden, developer status) | Built | main |  | small |
| GYM-44 | Group for the day and Picked for today | Built | main | yes | free |
| GYM-46 | Leaderboard privacy switches | Built | main |  | small |
| GYM-51 | Workout pick flow improvements (2026-12-01 walkthrough) | Built | main | yes | free |
| GYM-57 | How to do it, collapsed, under the exercise tiles | Built | main | yes | free |
| GYM-60 | Exercise page order: why it works under sets and reps, comments at the very bottom | Built | main |  | free |
| GYM-67 | Bottom bar: Leaderboard replaces Exercises | Built | main | yes | free |
| GYM-68 | Leaderboard page: every control works, with a function review | Built | main |  | small |
| GYM-70 | Pick exercises: a "Search all exercises" button that opens the whole library | Built | main | yes | free |
| GYM-71 | Weight class screen (6a): tick any class, Select all, and a clear Confirm | Built | main |  | small |
| GYM-72 | Workout screen: a big floating "Finish workout" button that is always ready | Built | main | yes | free |
| GYM-73 | Workout done: a floating Done button that opens the Leaderboard | Built | main |  | free |
| GYM-74 | Free plan ad is step 2: right after sign-in, once a day, gone when you pay | Built | main |  | free |
| GYM-76 | Workout done is merged into Stats (6): Finish lands on Stats | Built | main | yes | free |
| GYM-78 | Leaderboard after a workout: Finish or Ask AI for a critique, and a back button | Built | main |  | adds cost |
| GYM-81 | Fewer screens: Workout tab, separate muscle group page and Repeat a recent workout removed | Built | main | yes | free |
| GYM-82 | Free plan ad: 12 second countdown placeholder and a test-only Skip button | Built | main |  | free |
| GYM-83 | Picks and numbers are remembered, back button says Exercises, every muscle group lists its exercises | Built | main | yes | small |
| GYM-86 | Home: tapping a muscle group selects it, and Next opens Pick exercises | Built | main | yes | free |
| GYM-88 | Workout: every set starts unchecked when you first start | Built | main | yes | free |
| GYM-89 | Standard sets and reps (gear on "Your workout"), up to 10 sets, and per-set weights remembered | Built | main | yes | small |
| GYM-90 | Edit every set on "Your workout", and the same standard settings gear on the Workout screen | Built | main | yes | free |
| GYM-91 | Workout: add or remove a set, and a removed set comes back with its lift | Built | main | yes | free |
| GYM-92 | Home with a workout in progress: Resume, Stop workout, groups already selected | Built | main | yes | small |
| GYM-95 | Navigation on every screen: the gymbro name, the profile button, the account chip, and where Settings, Privacy and Sign out lead | Built | main | yes | free |
| GYM-96 | Search on every screen: the top search box on tablet and computer, and where each result opens | Built | main | yes | free |
| GYM-97 | Sign in: every button on the screen, new accounts, the email link, and what happens when sign-in fails | Built | main |  | small |
| GYM-102 | New accounts must confirm their email before using the app | Built | main |  | small |
| GYM-104 | Emailed sign-in link for an email with no account makes the account when opened | Built | main |  | small |
| GYM-109 | Sign-in problems: short plain messages, and no message when the person backs out | Built | main |  | free |
| GYM-110 | Add a "Forgot password?" link to Sign in | Built | main |  | small |
| GYM-111 | New Free user: profile name, then Home, no ad on the very first sign-in | Built | main |  | free |
| GYM-112 | Go Pro from the ad, then leave without paying: Home, and today's ad counts as shown | Built | main |  | free |
| GYM-113 | Go Pro page: Stay on Free and Back open Home, and the ad does not return that day | Built | main |  | free |
| GYM-118 | Home: Start workout uses the exercises picked today, or the card's plan if nothing is picked | Built | main | yes | free |
| GYM-119 | Home: Start workout asks first when muscle group tiles are selected | Built | main | yes | free |
| GYM-120 | Home search: a muscle group result opens Pick exercises with that group selected | Built | main | yes | free |
| GYM-121 | Home: the Last session card is a locked card with Go Pro on the Free plan | Built | main |  | free |
| GYM-122 | Phone search box on Pick exercises works like the main search | Built | main | yes | free |
| GYM-123 | Pick exercises: Cardio and Stretching show Coming soon until their lists are built | Built | main | yes | free |
| GYM-125 | Loading a saved workout asks first, then replaces today's picks | Built | main | yes | small |
| GYM-126 | Loading a saved workout opens Your workout | Built | main | yes | small |
| GYM-127 | Remove button on each saved workout, with a question first | Built | main | yes | small |
| GYM-128 | Saved workouts list: show how to save one when it is empty | Built | main | yes | free |
| GYM-129 | Search all exercises: Recent is every exercise done in the last 30 days, newest first | Built | main | yes | small |
| GYM-130 | Sheets cover the navigation until they are closed | Built | main |  | free |
| GYM-131 | Search all exercises: a star on every row that never covers the name | Built | main | yes | free |
| GYM-132 | Leaderboard "Pick an exercise": search box and list only | Built | main |  | small |
| GYM-133 | Ask the coach opens with "About (exercise name): " in the message box | Built | main |  | free |
| GYM-134 | All exercises link opens Pick exercises on this exercise's muscle group | Built | main | yes | free |
| GYM-137 | Set limits: reps up to 999, weight up to 9,999 lb | Built | main | yes | free |
| GYM-138 | New ticket: typed decimals on weight, reps and the count of sets, with a "half set" last row | Built | main | yes | free |
| GYM-140 | The workout note on Stats is private and never shown to friends | Built | main | yes | free |
| GYM-141 | Stats: Save as a workout saves and stays on Stats | Built | main | yes | free |
| GYM-142 | "Where you left off" on Stats shows only while sets are unchecked | Built | main | yes | free |
| GYM-143 | Favorites row shows "Not done in N days" when the exercise was not done in the last 7 days | Built | main | yes | free |
| GYM-144 | Stats from the menu shows the last finished workout when there is no workout today | Built | main | yes | free |
| GYM-145 | Free summary: Done opens the Leaderboard with its locked card | Built | main |  | free |
| GYM-146 | Free summary: add Back to the workout | Built | main | yes | free |
| GYM-147 | Leaderboard: no Report button in the first build | Built | main |  | free |
| GYM-148 | World ranking: age group picker with ten groups by decade, and year of birth in Profile | Built | main |  | small |
| GYM-149 | Leaderboard: no video proof on held lifts in the first build | Built | main |  | free |
| GYM-150 | Leaderboard on Free: locked card only, no numbers | Built | main |  | free |
| GYM-151 | Leaderboard: lifts logged on Pro stay after cancelling, lifts logged on Free show only once Pro is paid again | Built | main |  | adds cost |
| GYM-152 | Weight class stars: a saved marker on the 7a list only, nothing on the Leaderboard | Built | main |  | free |
| GYM-158 | Social page: friend search box, Friend requests list and My friends list | Built | main |  | small |
| GYM-159 | Friend requests: add a Decline button next to Accept | Built | main |  | small |
| GYM-161 | Friends' activity: a friend's name opens their profile | Built | main |  | small |
| GYM-163 | Consent screens: mockup wording with headings and the Profile line | Built | main |  | free |
| GYM-165 | Profile, Body section: height saves with a Save button and also on leaving | Built | main |  | small |
| GYM-168 | Disconnect Facebook keeps friends already added | Built | main |  | free |
| GYM-169 | Free user renames into a taken name and number: the app gives a new number | Built | main |  | small |
| GYM-170 | Name or number can change once every 30 days | Built | main |  | free |
| GYM-171 | Posted photo comparison shows friends just the two photos; the What changed text stays private | Built | main |  | small |
| GYM-173 | Progress photos: last time against today only, no pick-any-two in the first build | Built | main |  | free |
| GYM-175 | Ask permission before the first photo comparison | Built | main |  | adds cost |
| GYM-176 | Free plan: the side by side photo view is locked, not only the What changed card | Built | main |  | free |
| GYM-177 | Accepted AI coach workout shows at the top of Saved workouts in Pick exercises | Built | main |  | adds cost |
| GYM-178 | Change it updates the "Your next workout" card at the top | Built | main |  | adds cost |
| GYM-179 | AI coach replies are text only in the first build | Built | main |  | free |
| GYM-181 | Workout settings: Save button, and leaving with Back also saves | Built | main | yes | free |
| GYM-182 | Workout settings: Save goes back to where the user came from | Built | main | yes | free |
| GYM-183 | The picked style sets the gear's standard sets and reps, with a line on the gear that says so | Built | main | yes | free |
| GYM-184 | Developer panel: Edit first fills "What should happen?" with Claude's draft | Built | main |  | free |
| GYM-185 | Developer panel: other developers see the list of names, with no Remove and no Give | Built | main |  | free |
| GYM-187 | Menu: a Pro user sees their plan on the full line where Free users see Go Pro | Built | main |  | free |
| GYM-188 | Menu: Go Pro is a full line, the first line under the header | Built | main |  | free |
| GYM-189 | Menu: Saved workouts line shows no number until a workout is saved | Built | main | yes | free |
| GYM-190 | Menu: Exercises is the first line on phone and tablet, above Profile | Built | main | yes | free |
| GYM-191 | Leaderboard: sort by either column, opens on weight moved, opening sort is a setting | Built | main |  | small |
| GYM-192 | Saved workouts: a finished workout is saved only when the user taps Save as a workout | Built | main | yes | small |
| GYM-194 | Screen 11 is one screen called Workout settings | Built | main | yes | free |
| GYM-195 | One goal only, shown as the focus tag on Home | Built | main | yes | free |
| GYM-196 | AI coach: one button, Add to today's workout | Built | main | yes | adds cost |
| GYM-197 | A number chosen on Pro is held for good, and others with the same name are told it is taken (add to GYM-94) | Built | main |  | free |
| GYM-198 | A Free friend can see a Pro friend's posted photo comparison | Built | main |  | small |
| GYM-199 | Home: a "Pro ends" card in the last 14 days of a cancelled Pro | Built | main |  | free |
| GYM-200 | Email and phone notification 30, 14 and 3 days before a cancelled Pro ends | Built | main |  | adds cost |
| GYM-201 | Recently removed workouts: a removed saved workout can be restored for 30 days | Built | main |  | free |
| GYM-202 | Switching lb and kg converts past workouts, stats and the Leaderboard | Built | main | yes | free |
| GYM-204 | Declined friend request: 10 second Undo and the 30 day rule | Built | main |  | small |
| GYM-205 | Remove button takes down a posted photo comparison | Built | main |  | small |
| GYM-206 | Pick exercises: a Starred only switch on phone, tablet and computer | Built | main | yes | free |
| GYM-207 | Delete all my photos button on the All my photos list | Built | main |  | free |

## 3. Also missing

- GYM-153: the Layer 5 Challenges ticket it points to was never written. Not added here; say if you want a ticket drafted.
