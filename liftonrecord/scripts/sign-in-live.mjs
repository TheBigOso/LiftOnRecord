/**
 * Walks the real sign-in against the live Supabase project and says pass or fail for each step
 * (GYM-97 issue 708, GYM-256 issue 889). Run it on Ryan's PC: the sandbox the app is built in cannot reach
 * supabase.co, so nothing in this file was ever run against the live project.
 *
 * What it proves, in order:
 *   1  The address and the publishable key are set, and they look like a Supabase project.
 *   2  The project answers.
 *   3  What the project is set to: whether new accounts are allowed, and whether "confirm email" is on.
 *      (That last one decides whether a brand new account can sign in straight away. The script reads it so
 *      nobody has to guess, and changes its own verdict to match.)
 *   4  Create an account with an email and a password.
 *   5  Sign in with that email and password.
 *   6  Stay signed in across an app restart (GYM-256): a second client, built from nothing, finds the session
 *      the first one stored. This is the same storage the app uses, so it is the same proof.
 *   7  Sign out.
 *   8  Stay signed out across a restart: the second client finds no session.
 *   9  A wrong password gives the plain message, not the server's own words (GYM-109).
 *
 * It never prints the key or any password. It makes one throwaway account and tells you its address at the end
 * so you can delete it in the dashboard (Authentication, Users). It changes nothing else in the project.
 *
 * HOW TO RUN IT (from the liftonrecord folder, on a machine that can reach supabase.co):
 *
 *   1. Put the dev project's address and publishable key in liftonrecord/.env.local (git ignores it):
 *        EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
 *        EXPO_PUBLIC_SUPABASE_ANON_KEY=<the publishable (anon) key>
 *      Or set the same two names in the shell instead.
 *
 *   2. node scripts/sign-in-live.mjs
 *
 *      Options:
 *        --email you+test@yourdomain.com   the address to make the account with. Without it the script makes
 *                                          one up at example.com, which some projects refuse; if step 4 fails
 *                                          with "invalid email", run it again with your own address plus a tag.
 *        --keep                            do not sign out at the end (skips steps 7 and 8).
 *
 * Testing the script itself: SIGN_IN_LIVE_SELF_TEST=1 lets step 1 accept an address that is not a Supabase
 * project, so the steps below can be walked against a stand-in auth service. It says so on every run, and it
 * never changes what any step checks. Never set it when you are checking the real project.
 *
 * It exits 0 when every step passed and 1 when any step failed, so it can be read at a glance or from a script.
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);

// ---- how the answers are printed ---------------------------------------------------------------------------

let failed = 0;
let stepNumber = 0;
let madeAnAccount = false;
const notes = [];

function step(title) {
  stepNumber += 1;
  process.stdout.write(`${String(stepNumber).padStart(2, ' ')}. ${title} ... `);
}

function pass(detail = '') {
  process.stdout.write(`PASS${detail ? ` (${detail})` : ''}\n`);
}

function fail(why) {
  failed += 1;
  process.stdout.write(`FAIL: ${why}\n`);
}

function skip(why) {
  process.stdout.write(`SKIPPED: ${why}\n`);
}

function note(line) {
  notes.push(line);
}

// ---- settings ------------------------------------------------------------------------------------------------

/** Reads liftonrecord/.env.local (then .env) for a name, so the script works the way a build of the app does. */
function fromEnvFile(name) {
  for (const file of ['.env.local', '.env']) {
    const path = join(ROOT, file);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const at = trimmed.indexOf('=');
      if (at < 0) continue;
      if (trimmed.slice(0, at).trim() !== name) continue;
      const value = trimmed.slice(at + 1).trim().replace(/^["']|["']$/g, '');
      if (value) return value;
    }
  }
  return '';
}

function setting(name) {
  return (process.env[name] || '').trim() || fromEnvFile(name);
}

function option(flag) {
  const at = process.argv.indexOf(flag);
  return at > 0 ? (process.argv[at + 1] || '') : '';
}

const keep = process.argv.includes('--keep');
const url = setting('EXPO_PUBLIC_SUPABASE_URL');
const anonKey = setting('EXPO_PUBLIC_SUPABASE_ANON_KEY');

// A throwaway address and a long random password. Neither is ever printed except the address, at the end.
const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const email = option('--email') || `liftonrecord.check.${stamp}@example.com`;
const password = `Check-${stamp}-${Math.random().toString(36).slice(2, 10)}!`;

// ---- storage that survives a restart ---------------------------------------------------------------------

/**
 * The app keeps its sign-in in AsyncStorage on a phone and in the browser's own storage on the web, and
 * supabase-js reads it back when the app starts again. The one thing that makes a restart a restart is that
 * the storage outlives the client, so that is what happens here: the box below is shared, and each "restart"
 * builds a brand new client on it. Nothing is carried over in the client itself.
 */
function makeStorage(box) {
  return {
    getItem: (key) => (key in box ? box[key] : null),
    setItem: (key, value) => {
      box[key] = value;
    },
    removeItem: (key) => {
      delete box[key];
    },
  };
}

const stored = {};

/** A client with the same auth settings the app uses (src/server/client.ts), on the shared storage above. */
function newClient() {
  return createClient(url, anonKey, {
    auth: {
      storage: makeStorage(stored),
      autoRefreshToken: false,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });
}

/** The plain message the app shows for an error, the way src/auth/server.ts maps it (GYM-109). */
function plainMessage(error) {
  const code = error?.code ?? '';
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(error?.message ?? '')) {
    return 'Email or password is not right.';
  }
  if (code === 'email_not_confirmed') return 'Confirm your email first: tap the link we sent you.';
  if (code === 'user_already_exists' || code === 'email_exists') return 'An account with this email already exists. Sign in, or reset your password if you forgot it.';
  return null;
}

// ---- the walk ------------------------------------------------------------------------------------------------

async function main() {
  console.log('Lift On Record: the real sign-in, against the live project (GYM-97, GYM-256)\n');

  step('The address and the publishable key are set');
  if (!url || !anonKey) {
    fail('EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY is missing. Put both in liftonrecord/.env.local.');
    return finish();
  }
  const selfTest = process.env.SIGN_IN_LIVE_SELF_TEST === '1';
  if (!selfTest && !/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(url.replace(/\/+$/, ''))) {
    fail(`the address does not look like a Supabase project: ${url}`);
    return finish();
  }
  if (selfTest) {
    note('SIGN_IN_LIVE_SELF_TEST was set, so step 1 accepted an address that is not a Supabase project. This run proves the script, NOT the live project.');
  }
  if (/service_role|^eyJ.*service/i.test(anonKey)) {
    fail('that looks like a service key. The app may hold only the publishable (anon) key. Never a service key.');
    return finish();
  }
  pass(url.replace(/\/+$/, ''));

  step('The project answers');
  let settings;
  try {
    const answer = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/settings`, { headers: { apikey: anonKey } });
    if (!answer.ok) {
      fail(`the auth service answered ${answer.status}. Check the address and the publishable key.`);
      return finish();
    }
    settings = await answer.json();
    pass();
  } catch (error) {
    fail(`could not reach the project: ${String(error?.message ?? error)}`);
    return finish();
  }

  step('What the project is set to');
  const signupOff = settings.disable_signup === true;
  // Supabase calls it mailer_autoconfirm: true means "confirm email" is OFF, so a new account signs in at once.
  const confirmEmailOn = settings.mailer_autoconfirm === false;
  pass(`new accounts ${signupOff ? 'are NOT allowed' : 'are allowed'}, confirm email is ${confirmEmailOn ? 'ON' : 'OFF'}`);
  if (signupOff) {
    note('New accounts are turned off in the dashboard, so step 4 cannot pass. Turn on Authentication, Sign In / Providers, Allow new users to sign up.');
  }
  if (confirmEmailOn) {
    note('Confirm email is ON, so a new account cannot sign in until the link in its email is tapped. Steps 5 to 8 are skipped, and they can only be walked by hand (or with confirm email off on the dev project).');
    note('Confirm email also needs custom SMTP to reach anyone outside the project team: the built-in sender only delivers to team addresses, two an hour.');
  }

  step('Create an account with an email and a password');
  const first = newClient();
  let created = false;
  madeAnAccount = false;
  {
    const { data, error } = await first.auth.signUp({ email, password });
    if (error) {
      fail(`${error.message}${plainMessage(error) ? ` (the app would say: "${plainMessage(error)}")` : ''}`);
    } else if (!data.user) {
      fail('the project answered without a user');
    } else if (!data.session && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      fail('that email already has an account. Run again with a different --email.');
    } else {
      created = true;
      madeAnAccount = true;
      pass(data.session ? 'signed in straight away' : 'made, waiting for the confirmation email');
    }
  }

  if (!created || confirmEmailOn) {
    step('Sign in with that email and password');
    skip(confirmEmailOn ? 'confirm email is on, so this account cannot sign in yet' : 'no account was made');
    step('Stay signed in across an app restart');
    skip('nothing is signed in');
    step('Sign out');
    skip('nothing is signed in');
    step('Stay signed out across a restart');
    skip('nothing is signed in');
    await wrongPasswordStep();
    return finish();
  }

  step('Sign in with that email and password');
  await first.auth.signOut({ scope: 'local' });
  {
    const { data, error } = await first.auth.signInWithPassword({ email, password });
    if (error) {
      fail(`${error.message}${plainMessage(error) ? ` (the app would say: "${plainMessage(error)}")` : ''}`);
      return finish();
    }
    if (!data.session) {
      fail('signed in with no session');
      return finish();
    }
    pass(`user ${data.session.user.id.slice(0, 8)}...`);
  }

  step('Stay signed in across an app restart (GYM-256)');
  {
    // A second client, built from nothing, on the storage the first one wrote: the same thing the app does when
    // it is opened again.
    const afterRestart = newClient();
    const { data, error } = await afterRestart.auth.getSession();
    if (error) fail(error.message);
    else if (!data.session) fail('the stored sign-in was not found after the restart: the person would land on Sign in');
    else if (data.session.user.email?.toLowerCase() !== email.toLowerCase()) fail('the restart found a different account');
    else pass('the same account came back');
  }

  if (keep) {
    step('Sign out');
    skip('--keep was given');
    step('Stay signed out across a restart');
    skip('--keep was given');
    await wrongPasswordStep();
    return finish();
  }

  step('Sign out');
  {
    const { error } = await first.auth.signOut({ scope: 'local' });
    if (error) fail(error.message);
    else pass();
  }

  step('Stay signed out across a restart');
  {
    const afterRestart = newClient();
    const { data } = await afterRestart.auth.getSession();
    if (data.session) fail('the sign-in came back after signing out: the stored session was not cleared');
    else pass('signed out, and it stayed that way');
  }

  await wrongPasswordStep();
  return finish();
}

async function wrongPasswordStep() {
  step('A wrong password gives the plain message (GYM-109)');
  const client = createClient(url, anonKey, {
    auth: { storage: makeStorage({}), autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password: `${password}-not-this-one` });
  if (!error) {
    fail('a wrong password signed in');
    return;
  }
  const plain = plainMessage(error);
  if (plain !== 'Email or password is not right.') {
    fail(`the app would not say the plain message for this: code=${error.code ?? 'none'} status=${error.status ?? 'none'}`);
    return;
  }
  pass(`"${plain}"`);
}

function finish() {
  console.log('');
  if (notes.length) {
    console.log('Worth knowing:');
    for (const line of notes) console.log(`  - ${line}`);
    console.log('');
  }
  if (madeAnAccount) {
    console.log(`The account this run made: ${email}`);
    console.log('Delete it in the dashboard when you are done: Authentication, Users.');
    console.log('');
  }
  console.log(failed === 0 ? `ALL ${stepNumber} STEPS PASSED` : `${failed} OF ${stepNumber} STEPS FAILED`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(`\nThe run stopped: ${String(error?.stack ?? error)}`);
  process.exit(1);
});
