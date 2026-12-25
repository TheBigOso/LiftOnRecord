# Local switch-on end to end stack (GYM-222)

A local stand-in of Supabase (Auth, PostgREST and a small Storage stand-in behind one gateway port) plus the Rust api, so the app can be tested
with the server switch ON without touching a real project. Local tests only. No keys are committed: the signing key,
the publishable (anon) key, the service key and every password are made at run time and kept only in the run folder.

## What it runs

| Port (base 8240) | What |
| --- | --- |
| 8240 | gateway (`proxy.mjs`, Node standard library): `/auth/v1` to Auth, `/rest/v1` to PostgREST, `/storage/v1` to the Storage stand-in, CORS like Supabase |
| 8241 | Supabase Auth (`auth serve`), ES256 signing key from `keys.mjs`, email autoconfirm on |
| 8242 | PostgREST, verifying tokens with the same key set (JWKS), max rows 1000 like Supabase |
| 8243 | gymbro-api (`services/`), logged in as `gym_e2e_service` (a member of `gymbro_service`, no row level security bypass) |
| 8244 | the web export (you serve it) |
| 8245 | PostgREST admin (`/ready`) |
| 8246 | Storage stand-in (`storage.mjs`, Node standard library and psql) |

Other ports: set `E2E_PORT_BASE` (for example 8280); `check-e2e.py` reads the same variable for the gateway.

Everything binds 127.0.0.1 except the api (0.0.0.0, its own code).

Storage: Supabase publishes Storage as a Docker image, not as a release binary, so `storage.mjs` answers the few
calls the app and the api make (upload, remove, signed links, the file behind a link). Each database step runs as
the caller's role with their token's claims (through the `authenticator` login, `set role`), so the repo's
`storage.objects` rules decide; `service_role` bypasses them as on Supabase. The bucket's size limit and allowed
types are checked. The Storage tables come from the repo's test stand-in (`supabase/tests/auth-stub.sql`); files
are kept under `$E2E_RUN/storage`. Not covered: upsert, public buckets, image transforms, resumable uploads.

## Binaries

Put the Linux releases in their own folder (default `/home/claude/e2e-bin`, override with `E2E_BIN`) and treat them
as untrusted:

```
mkdir -p /home/claude/e2e-bin && cd /home/claude/e2e-bin
curl -fsSLO https://github.com/PostgREST/postgrest/releases/download/v14.5/postgrest-v14.5-linux-static-x86-64.tar.xz
curl -fsSLO https://github.com/supabase/auth/releases/download/v2.195.0/auth-v2.195.0-x86.tar.gz
sha256sum *     # neither project publishes a checksum file for these assets; compare with a second download
mkdir postgrest auth && tar -xJf postgrest-*.tar.xz -C postgrest && tar -xzf auth-*.tar.gz -C auth && rm *.tar.*
```

Seen on 2026-12-08: postgrest v14.5 `ab5cc7e9...69470`, auth v2.195.0 `26256174...c8d5` (archives, sha256).

## Run

From the repo root, with local Postgres 16 (role claude/claude) and Node:

```
CARGO_TARGET_DIR=/home/claude/cargo-target-e2e flock -o /tmp/gym-heavy.lock cargo build --manifest-path services/Cargo.toml -p gymbro-api
scripts/e2e/stack.sh db          # fresh gym_e2e: roles, Auth's own migrations, repo migrations (push.sh), catalog seed
scripts/e2e/stack.sh up          # starts Auth, PostgREST, gateway, api
cd liftonrecord
set -a; eval "$(../scripts/e2e/stack.sh env)"; set +a
EXPO_PUBLIC_TEST_BUILD=1 flock -o /tmp/gym-heavy.lock npx expo export -p web --clear
nohup node node_modules/expo/bin/cli serve --port 8244 > /tmp/serve-8244.log 2>&1 &
cd ..
GYM_BASE=http://127.0.0.1:8244 python3 scripts/e2e/check-e2e.py phone     # also tablet, desktop
pkill -f "serve --port 8244"; scripts/e2e/stack.sh down --forget; rm -rf liftonrecord/dist
```

`stack.sh down` keeps the run folder (`/tmp/gym-e2e-run`: keys, passwords, logs `auth.log`, `rest.log`,
`proxy.log`, `api.log`), so an export made for that key keeps working after `up` again; `down --forget` deletes it
and clears the e2e role's password. Ports, database and folders: see the top of `stack.sh`.

## What check-e2e.py covers

Create account and profile name; pick exercises, start, log sets; offline (the browser's requests to the gateway
are cut, a set is logged, unblocked, it syncs with no duplicate); Finish, Home history, Stats, Save as a workout;
sign out, sign in, the data is back; a second person sees none of the first person's private rows (browser, and
REST with their own token on 10 tables); friend request and accept; the coach on Free shows Go Pro; Delete account
removes the login, the profile and the friendship. Storage: a progress photo (stored, shown through its signed
link), a profile picture once Pro (Free is locked and sends nothing), the first person can neither link, delete nor
add files in the second person's folder, and Delete account removes the files. From a fresh browser: Create account
with an email that already has a login shows the "already exists" message with its two links; Forgot password
sends a reset request; a second request at once, and the email link right after it, read the email limit message
(Auth's one email a minute per address, 429 `over_email_send_rate_limit`); the browser's back button closes the
step. Every step is also checked in the database.

## Not covered

Real Supabase Storage (the stand-in above instead), the coach's answers (no Claude key), billing (RevenueCat),
following email links (no mail is sent: Auth has no mail server here), OAuth, two-step sign in (TOTP enrol works in Auth but is not driven),
the worker jobs, phones (web only).
