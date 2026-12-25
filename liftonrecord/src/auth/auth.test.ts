/// <reference types="node" />
/**
 * Node unit test for src/auth/server.ts (server wave 2, stream s6). Run with scripts/check-auth-server.py, which
 * compiles it to plain JavaScript and runs it with `node --test`. A fake Supabase auth (FakeSupabase below) stands
 * in for the real one: accounts with passwords, sessions with aal1 or aal2, the four account rows, the profile
 * functions refusing with their hints, and TOTP factors. Nothing here talks to a real server.
 */

import { planFor, PRO_FOR_EVERYONE, PRO_FREE_FOR_NOW, proIsFreeForNow } from '../plan/everyone-pro';
import { everythingFreeLine, paidPlanScreensGoHome } from '../plan/hidden-plan-screens';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  authErrorMessage,
  authMessages,
  createAuthServer,
  dbErrorMessage,
  factsFrom,
  linkNeedsNewOne,
  linkProblemMessage,
  proEndsInDays,
  stageFor,
  type AuthClient,
  type AuthParts,
  type AuthSnapshot,
} from './server';
import { CONFIRMED_PAGE, confirmReturnAddress } from './return-address';
import { NOT_CONFIRMED } from './rules';

type Row = Record<string, unknown>;
type Session = { access_token: string; user: { id: string; email: string } };

class FakeSupabase {
  users = new Map<string, { id: string; password: string; confirmed: boolean }>();
  session: Session | null = null;
  aal: 'aal1' | 'aal2' = 'aal1';
  confirmEmails = false;
  offline = false;
  /** Supabase's email limit: every call that sends an email answers 429 over_email_send_rate_limit. */
  emailLimited = false;
  /** Supabase's wait between emails to one address (max_frequency, GYM-107): seconds left, 0 for none. */
  linkWait = 0;
  /** Supabase turning a resend down because that address is confirmed already (GYM-320). */
  confirmedAlready = false;
  tables: Record<string, Map<string, Row>> = { profiles: new Map(), entitlements: new Map(), account_roles: new Map() };
  adStatus: Row = { show_video_ad: true, show_banners: true, is_pro: false };
  factors: { id: string; factor_type: string; status: string }[] = [];
  totpCode = '123456';
  calls: string[] = [];
  listener: ((event: string, session: Session | null) => void) | null = null;
  /** The return address each sign up asked for (GYM-319), kept apart from calls so older tests read the same. */
  signUpReturns: (string | undefined)[] = [];
  nameTaken = new Set<string>();

  addUser(email: string, password: string, id = `user-${this.users.size + 1}`) {
    this.users.set(email, { id, password, confirmed: true });
    return id;
  }

  private net<T>(value: T): Promise<T> {
    if (this.offline) return Promise.reject(Object.assign(new TypeError('Failed to fetch'), { name: 'AuthRetryableFetchError' }));
    return Promise.resolve(value);
  }

  private limit() {
    return this.emailLimited
      ? { message: 'email rate limit exceeded', code: 'over_email_send_rate_limit', status: 429 }
      : null;
  }

  private emit(event: string) {
    this.listener?.(event, this.session);
  }

  private start(email: string) {
    const user = this.users.get(email)!;
    this.session = { access_token: `token-${user.id}`, user: { id: user.id, email } };
    this.aal = 'aal1';
    this.emit('SIGNED_IN');
  }

  client(): AuthClient {
    const self = this;
    const fake = {
      auth: {
        getSession: async () => ({ data: { session: self.session }, error: null }),
        onAuthStateChange(cb: (event: string, session: Session | null) => void) {
          self.listener = cb;
          return { data: { subscription: { unsubscribe() {} } } };
        },
        async signInWithPassword({ email, password }: { email: string; password: string }) {
          self.calls.push('signInWithPassword');
          await self.net(null);
          const user = self.users.get(email);
          if (!user || user.password !== password) {
            return { data: { session: null }, error: { message: 'Invalid login credentials', code: 'invalid_credentials', status: 400 } };
          }
          if (!user.confirmed) return { data: { session: null }, error: { message: 'Email not confirmed', code: 'email_not_confirmed', status: 400 } };
          self.start(email);
          return { data: { session: self.session }, error: null };
        },
        async signUp({ email, password, options }: { email: string; password: string; options?: { emailRedirectTo?: string } }) {
          self.calls.push('signUp');
          self.signUpReturns.push(options?.emailRedirectTo);
          await self.net(null);
          if (self.users.has(email)) {
            // With email confirm on, Supabase hides that the email is taken: no error, a user with no identities.
            if (self.confirmEmails) return { data: { session: null, user: { identities: [] } }, error: null };
            return { data: { session: null, user: null }, error: { message: 'User already registered', code: 'user_already_exists', status: 422 } };
          }
          if (self.limit()) return { data: { session: null, user: null }, error: self.limit() };
          self.addUser(email, password);
          if (self.confirmEmails) {
            self.users.get(email)!.confirmed = false;
            return { data: { session: null, user: { identities: [{ provider: 'email' }] } }, error: null };
          }
          self.start(email);
          return { data: { session: self.session, user: { identities: [{ provider: 'email' }] } }, error: null };
        },
        async signInWithOtp({ email, options }: { email: string; options?: { emailRedirectTo?: string } }) {
          self.calls.push(`signInWithOtp ${email} ${options?.emailRedirectTo}`);
          await self.net(null);
          if (self.linkWait > 0) {
            const message = `For security purposes, you can only request this after ${self.linkWait} seconds.`;
            return { error: { message, code: 'over_email_send_rate_limit', status: 429 } };
          }
          return { error: self.limit() };
        },
        async resend({ type, email, options }: { type: string; email: string; options?: { emailRedirectTo?: string } }) {
          self.calls.push(`resend ${type} ${email} ${options?.emailRedirectTo}`);
          await self.net(null);
          // The same per-address wait Auth puts on every email it sends (max_frequency, GYM-107).
          if (self.linkWait > 0) {
            const message = `For security purposes, you can only request this after ${self.linkWait} seconds.`;
            return { error: { message, code: 'over_email_send_rate_limit', status: 429 } };
          }
          // The limits come first, as on the real server: a rate-limited call never reaches the account state.
          const limited = self.limit();
          if (limited) return { error: limited };
          if (self.confirmedAlready) {
            return { error: { message: 'User already confirmed', code: 'user_already_confirmed', status: 422 } };
          }
          return { error: null };
        },
        async resetPasswordForEmail(email: string, options?: { redirectTo?: string }) {
          self.calls.push(`resetPasswordForEmail ${email} ${options?.redirectTo}`);
          await self.net(null);
          return { error: self.limit() };
        },
        async signInWithOAuth({ provider, options }: { provider: string; options?: { redirectTo?: string; skipBrowserRedirect?: boolean } }) {
          self.calls.push(`signInWithOAuth ${provider} ${options?.redirectTo} ${options?.skipBrowserRedirect}`);
          if (provider === 'facebook') return { data: { url: null }, error: { message: 'Unsupported provider: provider is not enabled', code: 'validation_failed', status: 400 } };
          return { data: { url: `https://auth.example/authorize?provider=${provider}` }, error: null };
        },
        async exchangeCodeForSession(code: string) {
          self.calls.push(`exchangeCodeForSession ${code}`);
          if (code !== 'good-code') return { data: { session: null }, error: { message: 'invalid flow state', code: 'flow_state_not_found', status: 404 } };
          if (!self.users.has('oauth@example.com')) self.addUser('oauth@example.com', 'x');
          self.start('oauth@example.com');
          return { data: { session: self.session }, error: null };
        },
        async updateUser({ password }: { password: string }) {
          self.calls.push('updateUser');
          if (!self.session) return { error: { message: 'Auth session missing!', code: 'session_not_found' } };
          self.users.get(self.session.user.email)!.password = password;
          return { error: null };
        },
        async signOut() {
          self.calls.push('signOut');
          self.session = null;
          self.emit('SIGNED_OUT');
          return { error: null };
        },
        mfa: {
          getAuthenticatorAssuranceLevel: async () => ({ data: { currentLevel: self.session ? self.aal : null }, error: null }),
          listFactors: async () => ({
            data: { all: self.factors, totp: self.factors.filter((f) => f.status === 'verified') },
            error: null,
          }),
          async enroll() {
            self.calls.push('enroll');
            const id = `factor-${self.factors.length + 1}`;
            self.factors.push({ id, factor_type: 'totp', status: 'unverified' });
            return { data: { id, totp: { qr_code: 'data:image/svg+xml;utf-8,<svg></svg>', secret: 'ABCDEFGH', uri: 'otpauth://totp/gymbro' } }, error: null };
          },
          async unenroll({ factorId }: { factorId: string }) {
            self.calls.push(`unenroll ${factorId}`);
            self.factors = self.factors.filter((f) => f.id !== factorId);
            return { error: null };
          },
          async challengeAndVerify({ factorId, code }: { factorId: string; code: string }) {
            self.calls.push(`challengeAndVerify ${factorId}`);
            if (code !== self.totpCode) return { error: { message: 'Invalid TOTP code entered', code: 'mfa_verification_failed', status: 422 } };
            const factor = self.factors.find((f) => f.id === factorId)!;
            factor.status = 'verified';
            self.aal = 'aal2';
            self.emit('MFA_CHALLENGE_VERIFIED');
            return { error: null };
          },
        },
      },
      from(table: string) {
        return {
          select: () => ({
            eq: (_column: string, value: string) => ({
              maybeSingle: () => self.net({ data: self.tables[table]?.get(value) ?? null, error: null }),
            }),
          }),
        };
      },
      rpc(fn: string, args: Row = {}) {
        self.calls.push(`rpc ${fn}`);
        return self.net(self.rpc(fn, args));
      },
    };
    return fake as unknown as AuthClient;
  }

  rpc(fn: string, args: Row): { data: unknown; error: { message: string; hint?: string; code?: string } | null } {
    const uid = this.session?.user.id;
    const refuse = (message: string, hint: string) => ({ data: null, error: { message, hint, code: 'P0001' } });
    const name = String(args.name ?? '').trim();
    switch (fn) {
      case 'ad_status':
        return { data: [this.adStatus], error: null };
      case 'name_problem':
        return { data: name.length < 2 ? 'Pick a name of at least 2 characters.' : null, error: null };
      case 'create_profile': {
        if (!uid) return refuse('Sign in first.', 'not_signed_in');
        if (this.tables.profiles.has(uid)) return refuse('This account already has a profile name.', 'profile_exists');
        if (/admin/i.test(name)) return refuse('That name is reserved. Pick another.', 'bad_name');
        if (this.nameTaken.has(name.toLowerCase())) return refuse('Every number for that name is taken. Pick another name.', 'name_full');
        this.tables.profiles.set(uid, { profile_name: name, tag_number: 42 });
        this.tables.entitlements.set(uid, { plan: 'free', billing_period: null, will_renew: false, ends_at: null });
        this.adStatus = { show_video_ad: false, show_banners: false, is_pro: false };
        return { data: { id: uid }, error: null };
      }
      case 'change_profile_name':
        return refuse('That name and number is taken. Pick a different number.', 'tag_taken');
      case 'tag_available':
        return { data: Number(args.tag) !== 7, error: null };
      case 'suggest_tags':
        return { data: [3, 9, 11], error: null };
      default:
        return { data: null, error: { message: `no function ${fn}` } };
    }
  }

  /** A person with a profile, a plan and maybe a role. */
  account(email: string, password: string, extra: { role?: 'owner' | 'developer'; plan?: 'free' | 'pro'; tag?: number; name?: string } = {}) {
    const id = this.addUser(email, password);
    this.tables.profiles.set(id, { profile_name: extra.name ?? 'Lifter', tag_number: extra.tag ?? 7 });
    this.tables.entitlements.set(id, { plan: extra.plan ?? 'free', billing_period: extra.plan === 'pro' ? 'yearly' : null, will_renew: true, ends_at: null });
    if (extra.role) this.tables.account_roles.set(id, { role: extra.role });
    return id;
  }
}

type Harness = { fake: FakeSupabase; auth: ReturnType<typeof createAuthServer>; local: { flushed: number; cleared: number; started: number }; seen: AuthSnapshot[] };

function harness(options: Partial<AuthParts> = {}): Harness {
  const fake = new FakeSupabase();
  const local = { flushed: 0, cleared: 0, started: 0 };
  const client = fake.client();
  const auth = createAuthServer({
    client: () => client,
    native: false,
    redirectUrl: () => 'https://gymbro.example/sign-in',
    confirmUrl: () => 'https://gymbro.example/sign-in',
    openAuthSession: async () => ({ type: 'cancel' }),
    flushLocal: async () => {
      local.flushed++;
    },
    clearLocal: async () => {
      local.cleared++;
    },
    startLocal: () => {
      local.started++;
    },
    timeZone: () => 'America/Los_Angeles',
    now: () => Date.parse('2026-12-08T12:00:00Z'),
    factsTimeoutMs: 200,
    later: (run) => run(),
    ...options,
  });
  const seen: AuthSnapshot[] = [];
  auth.subscribe((snap) => seen.push(snap));
  return { fake, auth, local, seen };
}

/** Lets the refreshes started from auth events finish. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

test('starts signed out with no stored session', async () => {
  const { auth } = harness();
  assert.equal(auth.getSnapshot().stage, 'loading');
  auth.start();
  await settle();
  assert.equal(auth.getSnapshot().stage, 'signed-out');
  assert.equal(auth.getSnapshot().auth.status, 'signed-out');
});

test('sign in ok: ready with the facts from the server', async () => {
  const { fake, auth } = harness();
  const id = fake.account('pat@example.com', 'right password 1!', { plan: 'pro', tag: 1234, name: 'Pat' });
  auth.start();
  const answer = await auth.signIn(' pat@example.com ', 'right password 1!');
  assert.deepEqual(answer, { ok: true });
  await settle();
  const snap = auth.getSnapshot();
  assert.equal(snap.stage, 'ready');
  assert.deepEqual(snap.auth, { status: 'signed-in', userId: id, email: 'pat@example.com', aal: 'aal1' });
  assert.deepEqual(snap.facts, { profileName: 'Pat#1234', plan: 'pro', proPeriod: 'yearly', paidPro: true, isDeveloper: false, noAdsToday: false, proEndsInDays: null });
});

test('wrong password and unknown email get the same plain message', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'right password 1!');
  const wrongPassword = await auth.signIn('pat@example.com', 'nope');
  const unknownEmail = await auth.signIn('nobody@example.com', 'right password 1!');
  assert.deepEqual(wrongPassword, { ok: false, message: 'Email or password is not right.', code: 'invalid_credentials' });
  assert.deepEqual(unknownEmail, wrongPassword);
  assert.equal(auth.getSnapshot().auth.status, 'signed-out');
});

test('no signal: a plain message, not an error dump', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'right password 1!');
  fake.offline = true;
  const answer = await auth.signIn('pat@example.com', 'right password 1!');
  assert.equal(answer.ok, false);
  assert.equal(!answer.ok && answer.message, authMessages.offline);
});

test('create account with email confirm on: tells the person to check their email', async () => {
  const { fake, auth } = harness();
  fake.confirmEmails = true;
  const answer = await auth.signUp('new@example.com', 'a long password 1!');
  assert.deepEqual(answer, { ok: true, note: authMessages.confirmEmail });
  const early = await auth.signIn('new@example.com', 'a long password 1!');
  assert.equal(!early.ok && early.message, authMessages.notConfirmed);
  const again = await auth.signUp('new@example.com', 'a long password 1!');
  assert.equal(!again.ok && again.message, authMessages.exists);
});

test('create account for an email that already has an account (email confirm on): says so plainly, signs nobody in', async () => {
  const { fake, auth } = harness();
  fake.confirmEmails = true;
  fake.account('pat@example.com', 'right password 1!');
  auth.start();
  const answer = await auth.signUp(' pat@example.com ', 'a long password 1!');
  assert.deepEqual(answer, { ok: false, message: authMessages.exists, code: 'user_already_exists' });
  assert.match(authMessages.exists, /already exists/);
  await settle();
  assert.equal(auth.getSnapshot().auth.status, 'signed-out');
  // A new email still gets the confirm note, not the exists message.
  assert.deepEqual(await auth.signUp('fresh@example.com', 'a long password 1!'), { ok: true, note: 'Check your email to confirm your account.' });
});

test('create account for a taken email with confirm off: the error code gives the same plain message', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'right password 1!');
  const answer = await auth.signUp('pat@example.com', 'a long password 1!');
  assert.deepEqual(answer, { ok: false, message: authMessages.exists, code: 'user_already_exists' });
});

test('the email limit (429 over_email_send_rate_limit) reads the same plain message on every call that sends an email', async () => {
  const { fake, auth } = harness();
  fake.emailLimited = true;
  const plain = 'Too many emails just now. Try again in a few minutes.';
  assert.equal(authMessages.emailRateLimit, plain);
  const link = await auth.sendSignInLink('a@example.com');
  const reset = await auth.sendPasswordReset('a@example.com');
  const signUp = await auth.signUp('new@example.com', 'a long password 1!');
  for (const answer of [link, reset, signUp]) {
    assert.deepEqual(answer, { ok: false, message: plain, code: 'over_email_send_rate_limit' });
  }
  // A 429 with no code on an email call is the email limit too; elsewhere a 429 is the general one.
  assert.equal(authErrorMessage({ status: 429 }, true), plain);
  assert.equal(authErrorMessage({ status: 429 }), authMessages.tooMany);
  assert.equal(authErrorMessage({ code: 'over_email_send_rate_limit', status: 429 }), plain);
  fake.emailLimited = false;
  assert.deepEqual(await auth.sendPasswordReset('a@example.com'), { ok: true });
});

test('a new account goes to the profile name step, then create_profile makes it ready with no ads today', async () => {
  const { fake, auth } = harness();
  auth.start();
  await auth.signUp('new@example.com', 'a long password 1!');
  await settle();
  assert.equal(auth.getSnapshot().stage, 'needs-profile');
  const made = await auth.createProfile('  Sam  ');
  assert.deepEqual(made, { ok: true });
  await settle();
  const snap = auth.getSnapshot();
  assert.equal(snap.stage, 'ready');
  assert.equal(snap.facts?.profileName, 'Sam#42');
  assert.equal(snap.facts?.noAdsToday, true);
  assert.ok(fake.calls.includes('rpc create_profile'));
});

test('profile name refusals in plain words: bad_name, name_full, tag_taken', async () => {
  const { fake, auth } = harness();
  await auth.signUp('new@example.com', 'a long password 1!');
  const bad = await auth.createProfile('admin');
  assert.deepEqual(bad, { ok: false, message: 'That name is reserved. Pick another.', code: 'bad_name' });
  fake.nameTaken.add('busy');
  const full = await auth.createProfile('Busy');
  assert.deepEqual(full, { ok: false, message: 'Every number for that name is taken. Pick another name.', code: 'name_full' });
  // tag_taken comes from the number functions; the same mapping gives its plain words.
  assert.equal(dbErrorMessage({ message: 'x', hint: 'tag_taken' }), 'That name and number is taken. Pick a different number.');
  assert.equal(await auth.nameProblem('a'), 'Pick a name of at least 2 characters.');
  assert.equal(await auth.nameProblem('Sam'), null);
  assert.equal(await auth.tagAvailable('Sam', 7), false);
  assert.deepEqual(await auth.suggestTags('Sam'), [3, 9, 11]);
  assert.equal(auth.getSnapshot().stage, 'needs-profile');
});

test('a profile that already exists counts as done', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'right password 1!');
  await auth.signIn('pat@example.com', 'right password 1!');
  assert.deepEqual(await auth.createProfile('Pat'), { ok: true });
});

test('a developer at aal1 is sent to two-factor; enrolling and a right code make them ready with the panel', async () => {
  const { fake, auth } = harness();
  fake.account('dev@example.com', 'right password 1!', { role: 'developer' });
  auth.start();
  await auth.signIn('dev@example.com', 'right password 1!');
  await settle();
  let snap = auth.getSnapshot();
  assert.equal(snap.stage, 'needs-two-factor');
  assert.equal(snap.role, 'developer');
  assert.equal(snap.facts?.isDeveloper, false, 'the panel stays hidden at aal1');

  const setup = await auth.startTwoFactor();
  assert.ok(setup.ok && setup.kind === 'enroll');
  assert.equal(setup.ok && setup.kind === 'enroll' && setup.secret, 'ABCDEFGH');

  const short = await auth.verifyTwoFactor(setup.factorId, '12');
  assert.equal(!short.ok && short.message, authMessages.codeFirst);
  const wrong = await auth.verifyTwoFactor(setup.factorId, '000000');
  assert.equal(!wrong.ok && wrong.message, authMessages.wrongCode);
  assert.equal(auth.getSnapshot().stage, 'needs-two-factor');

  const right = await auth.verifyTwoFactor(setup.factorId, '123 456');
  assert.deepEqual(right, { ok: true });
  await settle();
  snap = auth.getSnapshot();
  assert.equal(snap.stage, 'ready');
  assert.equal(snap.auth.status === 'signed-in' && snap.auth.aal, 'aal2');
  assert.equal(snap.facts?.isDeveloper, true);
});

test('the owner with a verified authenticator gets a challenge; half-finished ones are replaced on enroll', async () => {
  const { fake, auth } = harness();
  fake.account('owner@example.com', 'right password 1!', { role: 'owner' });
  fake.factors.push({ id: 'old', factor_type: 'totp', status: 'verified' });
  await auth.signIn('owner@example.com', 'right password 1!');
  assert.equal(auth.getSnapshot().stage, 'needs-two-factor');
  const setup = await auth.startTwoFactor();
  assert.deepEqual(setup, { ok: true, kind: 'challenge', factorId: 'old' });

  fake.factors = [{ id: 'stale', factor_type: 'totp', status: 'unverified' }];
  const fresh = await auth.startTwoFactor();
  assert.ok(fresh.ok && fresh.kind === 'enroll');
  assert.ok(fake.calls.includes('unenroll stale'));
});

test('a person with no role never sees two-factor', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'right password 1!');
  await auth.signIn('pat@example.com', 'right password 1!');
  assert.equal(auth.getSnapshot().stage, 'ready');
});

test('sign out sends what is waiting, signs out of Supabase and clears the local store', async () => {
  const { fake, auth, local } = harness();
  fake.account('pat@example.com', 'right password 1!');
  auth.start();
  await auth.signIn('pat@example.com', 'right password 1!');
  await settle();
  assert.equal(local.started, 1, 'sync starts again on sign in');
  await auth.signOut();
  await settle();
  assert.equal(local.flushed, 1);
  assert.equal(local.cleared, 1);
  assert.ok(fake.calls.includes('signOut'));
  const snap = auth.getSnapshot();
  assert.equal(snap.stage, 'signed-out');
  assert.equal(snap.facts, null);
  assert.equal(snap.auth.status, 'signed-out');
});

test('sign out still clears the store when sending fails', async () => {
  const { fake, auth, local } = harness({
    flushLocal: async () => {
      throw new Error('offline');
    },
  });
  fake.account('pat@example.com', 'right password 1!');
  await auth.signIn('pat@example.com', 'right password 1!');
  await auth.signOut();
  assert.equal(local.cleared, 1);
  assert.equal(auth.getSnapshot().stage, 'signed-out');
});

test('email link and forgot password send with the redirect address', async () => {
  const { fake, auth } = harness();
  assert.deepEqual(await auth.sendSignInLink(' a@example.com '), { ok: true });
  assert.deepEqual(await auth.sendPasswordReset('a@example.com'), { ok: true });
  assert.ok(fake.calls.includes('signInWithOtp a@example.com https://gymbro.example/sign-in'));
  assert.ok(fake.calls.includes('resetPasswordForEmail a@example.com https://gymbro.example/sign-in'));
});

test('a reset link: recovering until the new password is saved', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'old password 1!');
  auth.start();
  await auth.signIn('pat@example.com', 'old password 1!');
  fake.listener?.('PASSWORD_RECOVERY', fake.session);
  await settle();
  assert.equal(auth.getSnapshot().recovering, true);
  assert.deepEqual(await auth.setNewPassword('new password 22!'), { ok: true });
  assert.equal(auth.getSnapshot().recovering, false);
  assert.equal(fake.users.get('pat@example.com')?.password, 'new password 22!');
});

test('OAuth on the web hands the page to Supabase; on phones the returned code is exchanged', async () => {
  const web = harness();
  assert.deepEqual(await web.auth.continueWith('google'), { ok: true });
  assert.ok(web.fake.calls.includes('signInWithOAuth google https://gymbro.example/sign-in false'));

  const opened: string[] = [];
  const phone = harness({
    native: true,
    redirectUrl: () => 'liftonrecord://sign-in',
    openAuthSession: async (url, redirect) => {
      opened.push(`${url} ${redirect}`);
      return { type: 'success', url: 'liftonrecord://sign-in?code=good-code' };
    },
  });
  assert.deepEqual(await phone.auth.continueWith('apple'), { ok: true });
  assert.deepEqual(opened, ['https://auth.example/authorize?provider=apple liftonrecord://sign-in']);
  assert.ok(phone.fake.calls.includes('exchangeCodeForSession good-code'));
  assert.equal(phone.auth.getSnapshot().stage, 'needs-profile');

  const off = await phone.auth.continueWith('facebook');
  assert.deepEqual(off, { ok: false, message: 'Continue with Facebook is not set up yet. Use your email for now.', code: 'validation_failed' });

  const cancelled = harness({ native: true, openAuthSession: async () => ({ type: 'cancel' }) });
  assert.deepEqual(await cancelled.auth.continueWith('google'), { ok: true, note: '' });
});

test('GYM-109: a link or provider that comes back with a problem says it in our words, never the server\'s', () => {
  for (let run = 0; run < 10; run++) {
    // Nothing wrong in the address: nothing to say.
    assert.equal(linkProblemMessage(null, null, null), null);
    assert.equal(linkProblemMessage('', '', ''), null);
    // Backed out of Apple, Google or Facebook: no message and no error colour (GYM-109).
    assert.equal(linkProblemMessage('access_denied', null, null), null);
    assert.equal(linkProblemMessage('access_denied', '', ''), null);
    // An email link that ran out of its hour, or was already used (GYM-107).
    assert.equal(
      linkProblemMessage('access_denied', 'otp_expired', 'Email+link+is+invalid+or+has+expired'),
      authMessages.linkExpired,
    );
    assert.equal(linkProblemMessage(null, null, 'Email link is invalid or has expired'), authMessages.linkExpired);
    // Opened on another phone or browser than the one that asked for it.
    assert.equal(linkProblemMessage(null, 'bad_code_verifier', null), authMessages.linkWrongDevice);
    assert.equal(linkProblemMessage(null, 'flow_state_not_found', null), authMessages.linkWrongDevice);
    // Limits.
    assert.equal(linkProblemMessage(null, 'over_email_send_rate_limit', null), authMessages.emailRateLimit);
    assert.equal(linkProblemMessage(null, 'over_request_rate_limit', null), authMessages.tooMany);
    // Anything else is the one plain fallback, never the server's own sentence.
    const raw = 'Unable to exchange external code: 4%2F0AX4XfWi_rawServerText';
    assert.equal(linkProblemMessage('server_error', 'unexpected_failure', raw), authMessages.generic);
    assert.equal(linkProblemMessage('server_error', null, raw), authMessages.generic);
  }
  // Not one message this screen can show repeats the server's words back.
  const shown = [authMessages.linkExpired, authMessages.linkWrongDevice, authMessages.generic];
  for (const text of shown) {
    assert.ok(text.length > 0 && text.length < 80, `${text} is a short plain message`);
    assert.ok(!/[%+]|http|code|verifier|token/i.test(text), `${text} has no server wording in it`);
  }
});

test('GYM-109: a phone link that comes back refused shows a plain message, and a cancel shows none', async () => {
  // The address an expired email link returns to on a phone.
  const expired = harness({
    native: true,
    openAuthSession: async () => ({
      type: 'success',
      url: 'liftonrecord://sign-in?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
    }),
  });
  assert.deepEqual(await expired.auth.continueWith('apple'), { ok: false, message: authMessages.linkExpired, code: undefined });
  assert.ok(!expired.fake.calls.some((c) => c.startsWith('exchangeCodeForSession')), 'nothing is exchanged');

  // Backed out at the provider: the address says access_denied and nothing more, so the screen says nothing.
  const backedOut = harness({
    native: true,
    openAuthSession: async () => ({ type: 'success', url: 'liftonrecord://sign-in?error=access_denied' }),
  });
  assert.deepEqual(await backedOut.auth.continueWith('google'), { ok: true, note: '' });
});

test('a stale or foreign link code says to open it on the same device', async () => {
  const { auth } = harness({ native: true });
  const answer = await auth.exchangeCode('other-device');
  assert.equal(!answer.ok && answer.message, 'Open the link on the same phone or browser you asked for it on.');
});

test('facts cannot be reached at sign in: let the person in, never as a developer', async () => {
  const { fake, auth } = harness();
  fake.account('dev@example.com', 'right password 1!', { role: 'developer' });
  await fake.client().auth.signInWithPassword({ email: 'dev@example.com', password: 'right password 1!' });
  fake.offline = true;
  const snap = await auth.refresh();
  assert.equal(snap.stage, 'ready');
  assert.equal(snap.role, null);
  assert.equal(snap.facts, null);
});

test('the auth object stays the same while nothing about it changes', async () => {
  const { fake, auth } = harness();
  fake.account('pat@example.com', 'right password 1!');
  await auth.signIn('pat@example.com', 'right password 1!');
  const first = auth.getSnapshot().auth;
  await auth.refresh();
  assert.equal(auth.getSnapshot().auth, first);
});

test('helpers: stage, Pro ends days, facts', () => {
  assert.equal(stageFor(false, 'owner', 'aal2'), 'needs-profile');
  assert.equal(stageFor(true, 'owner', 'aal1'), 'needs-two-factor');
  assert.equal(stageFor(true, null, 'aal1'), 'ready');
  const now = Date.parse('2026-12-08T12:00:00Z');
  assert.equal(proEndsInDays({ plan: 'pro', will_renew: false, ends_at: '2026-12-17T13:00:00Z' }, now), 9);
  assert.equal(proEndsInDays({ plan: 'pro', will_renew: false, ends_at: '2026-12-08T20:00:00Z' }, now), 0);
  assert.equal(proEndsInDays({ plan: 'pro', will_renew: true, ends_at: '2026-12-17T13:00:00Z' }, now), null);
  assert.equal(proEndsInDays({ plan: 'pro', will_renew: false, ends_at: '2027-02-01T00:00:00Z' }, now), null);
  const facts = factsFrom({ profile_name: 'Ry', tag_number: 7777 }, null, 'owner', { show_banners: true, is_pro: false }, 'aal1', now);
  // No entitlements row: Free, which reads as Pro while everyone gets Pro (GYM-94, GYM-278).
  assert.deepEqual(facts, { profileName: 'Ry#7777', plan: planFor('free'), proPeriod: 'monthly', paidPro: false, isDeveloper: false, noAdsToday: false, proEndsInDays: null });
});

test('a second sign-in link inside the 20 second wait: the server refusal reads plainly, with the seconds (GYM-107)', async () => {
  const { fake, auth } = harness();
  fake.linkWait = 17;
  const answer = await auth.sendSignInLink('a@example.com');
  assert.deepEqual(answer, {
    ok: false,
    message: 'Wait 17 seconds, then ask for another link.',
    code: 'over_email_send_rate_limit',
    retryAfter: 17,
  });
  fake.linkWait = 1;
  assert.deepEqual(await auth.sendSignInLink('a@example.com'), {
    ok: false,
    message: 'Wait 1 second, then ask for another link.',
    code: 'over_email_send_rate_limit',
    retryAfter: 1,
  });
  // The hourly email limit has no seconds, so it keeps its own message.
  fake.linkWait = 0;
  fake.emailLimited = true;
  assert.deepEqual(await auth.sendSignInLink('a@example.com'), {
    ok: false,
    message: authMessages.emailRateLimit,
    code: 'over_email_send_rate_limit',
  });
  fake.emailLimited = false;
  assert.deepEqual(await auth.sendSignInLink('a@example.com'), { ok: true });
});

test('an unconfirmed email cannot sign in, and the message is the one the screen keeps (GYM-316)', async () => {
  const { fake, auth } = harness();
  fake.confirmEmails = true;
  // Every function 10 times (GYM-100).
  for (let run = 0; run < 10; run++) {
    const email = `new${run}@example.com`;
    assert.deepEqual(await auth.signUp(email, 'a long password 1!'), { ok: true, note: authMessages.confirmEmail });
    const refused = await auth.signIn(email, 'a long password 1!');
    assert.equal(refused.ok, false);
    assert.equal(!refused.ok && refused.message, authMessages.notConfirmed);
    // The screen shows its resend button on this code, so the code must come back with the message.
    assert.equal(!refused.ok && refused.code, 'email_not_confirmed');
  }
  // The screen and the stand-in read the same words from src/auth/rules.ts, with no server adapter in the bundle.
  assert.equal(authMessages.notConfirmed, NOT_CONFIRMED);
  assert.equal(authMessages.notConfirmed, 'Confirm your email first: tap the link we sent you.');
});

test('send the confirmation again: the trimmed address, the return address, and nothing else sent (GYM-316)', async () => {
  const { fake, auth } = harness();
  for (let run = 0; run < 10; run++) {
    fake.calls = [];
    assert.deepEqual(await auth.resendConfirmation('  Pat@Example.com '), { ok: true });
    assert.deepEqual(fake.calls, ['resend signup Pat@Example.com https://gymbro.example/sign-in']);
  }
});

test('send the confirmation again inside the wait: the seconds come back so the button counts them down (GYM-316)', async () => {
  const { fake, auth } = harness();
  fake.linkWait = 17;
  assert.deepEqual(await auth.resendConfirmation('a@example.com'), {
    ok: false,
    message: 'Wait 17 seconds, then ask for another link.',
    code: 'over_email_send_rate_limit',
    retryAfter: 17,
  });
  fake.linkWait = 1;
  assert.deepEqual(await auth.resendConfirmation('a@example.com'), {
    ok: false,
    message: 'Wait 1 second, then ask for another link.',
    code: 'over_email_send_rate_limit',
    retryAfter: 1,
  });
  fake.linkWait = 0;
  assert.deepEqual(await auth.resendConfirmation('a@example.com'), { ok: true });
});

test('send the confirmation again when the server refuses: the email limit, no signal, and anything else (GYM-316)', async () => {
  const { fake, auth } = harness();
  // The hourly email limit has no seconds in it, so it keeps its own plain message.
  fake.emailLimited = true;
  assert.deepEqual(await auth.resendConfirmation('a@example.com'), {
    ok: false,
    message: authMessages.emailRateLimit,
    code: 'over_email_send_rate_limit',
  });
  fake.emailLimited = false;
  // No signal: the plain offline message, never a dump of the error.
  fake.offline = true;
  const off = await auth.resendConfirmation('a@example.com');
  assert.equal(off.ok, false);
  assert.equal(!off.ok && off.message, authMessages.offline);
  fake.offline = false;
  // Anything the app has no words for says the one plain generic line, and never the server's own text
  // (GYM-109). Nothing in the answer says whether that address has an account.
  const odd = authErrorMessage({ message: 'User already confirmed', code: 'something_new', status: 422 }, true);
  assert.equal(odd, authMessages.generic);
  assert.equal(odd, 'Something went wrong. Try again.');
  assert.deepEqual(await auth.resendConfirmation('a@example.com'), { ok: true });
});

test('everyone gets Pro for now: a Free account reads as Pro, and the switch keeps Free in the code (GYM-278)', () => {
  const now = Date.parse('2026-12-11T12:00:00Z');
  for (let run = 0; run < 10; run++) {
    const free = factsFrom({ profile_name: 'Ry', tag_number: 7777 }, { plan: 'free', billing_period: null, will_renew: false, ends_at: null }, null, null, 'aal1', now);
    const pro = factsFrom({ profile_name: 'Ry', tag_number: 7777 }, { plan: 'pro', billing_period: 'yearly', will_renew: true, ends_at: null }, null, null, 'aal1', now);
    assert.equal(free.plan, PRO_FOR_EVERYONE ? 'pro' : 'free');
    assert.equal(pro.plan, 'pro');
    assert.equal(planFor('pro'), 'pro');
  }
});

test('Pro that nobody paid for reads "Pro, free for now"; a bought Pro and the switch off keep the paid wording (GYM-278.3)', () => {
  const now = Date.parse('2026-12-12T12:00:00Z');
  assert.equal(PRO_FREE_FOR_NOW, 'Pro, free for now');
  for (let run = 0; run < 10; run++) {
    const none = factsFrom({ profile_name: 'Ry', tag_number: 7777 }, null, null, null, 'aal1', now);
    const free = factsFrom({ profile_name: 'Ry', tag_number: 7777 }, { plan: 'free', billing_period: null, will_renew: false, ends_at: null }, null, null, 'aal1', now);
    const paid = factsFrom({ profile_name: 'Ry', tag_number: 7777 }, { plan: 'pro', billing_period: 'yearly', will_renew: true, ends_at: null }, null, null, 'aal1', now);
    // No row, or a Free row: Pro only because of the switch, so it is free for now.
    assert.equal(none.paidPro, false);
    assert.equal(free.paidPro, false);
    assert.equal(proIsFreeForNow(none), PRO_FOR_EVERYONE);
    assert.equal(proIsFreeForNow(free), PRO_FOR_EVERYONE);
    // A Pro row: the account bought it, so its plan, renewal date and Manage subscription stay.
    assert.equal(paid.paidPro, true);
    assert.equal(proIsFreeForNow(paid), false);
    // The switch decides: on, an unpaid Pro is free for now; off (Free is back, #936), nothing is.
    assert.equal(proIsFreeForNow({ plan: 'pro', paidPro: false }, true), true);
    assert.equal(proIsFreeForNow({ plan: 'pro', paidPro: true }, true), false);
    assert.equal(proIsFreeForNow({ plan: 'free', paidPro: false }, true), false);
    assert.equal(proIsFreeForNow({ plan: 'pro', paidPro: false }, false), false);
    assert.equal(proIsFreeForNow({ plan: 'pro', paidPro: true }, false), false);
  }
});

test('/go-pro and /ad go Home while everyone is Pro; the test Free view and test-picked plans still open them (GYM-289.1)', () => {
  for (let run = 0; run < 10; run++) {
    // A normal account: Pro for everyone, so the paid-plan screens send the person Home.
    assert.equal(paidPlanScreensGoHome({ plan: 'pro', planPickedInTest: false, paidPro: false }), PRO_FOR_EVERYONE);
    // The hidden Free plan in a test (?plan=free or the Developer panel test switch) keeps its screens.
    assert.equal(paidPlanScreensGoHome({ plan: 'free', planPickedInTest: true, paidPro: false }), false);
    assert.equal(paidPlanScreensGoHome({ plan: 'free', planPickedInTest: false, paidPro: false }), false);
    // The Menu plan line uses the same rule, with Ryan's words (2026-12-12).
    assert.equal(everythingFreeLine, 'Everything free while we test');
    // A test that picks the paid plan on purpose (?plan=pro) can still look at the Pro view.
    assert.equal(paidPlanScreensGoHome({ plan: 'pro', planPickedInTest: true, paidPro: false }), false);
    // A Pro that really was bought keeps its own screens, so it can be restored and cancelled (this batch).
    assert.equal(paidPlanScreensGoHome({ plan: 'pro', planPickedInTest: false, paidPro: true }), false);
  }
});

test('GYM-319: the confirmation email, first and resent, returns to the landing page on a phone', async () => {
  for (let run = 0; run < 10; run++) {
    const { fake, auth } = harness({
      native: true,
      redirectUrl: () => 'liftonrecord://sign-in',
      confirmUrl: () => confirmReturnAddress({ native: true, webOrigin: null }),
    });
    fake.confirmEmails = true;
    assert.deepEqual(await auth.signUp(' new@example.com ', 'a good password 1!'), { ok: true, note: authMessages.confirmEmail });
    assert.deepEqual(fake.signUpReturns, [CONFIRMED_PAGE]);
    assert.deepEqual(await auth.resendConfirmation('new@example.com'), { ok: true });
    assert.ok(fake.calls.includes(`resend signup new@example.com ${CONFIRMED_PAGE}`));
    // Not changed in this ticket: the sign-in link and the reset still come back to the app itself.
    await auth.sendPasswordReset('new@example.com');
    assert.ok(fake.calls.includes('resetPasswordForEmail new@example.com liftonrecord://sign-in'));
  }
});

test('GYM-319: on the web the confirmation email returns to the page\'s own /sign-in', async () => {
  for (let run = 0; run < 10; run++) {
    const { fake, auth } = harness({
      redirectUrl: () => 'http://localhost:8081/sign-in',
      confirmUrl: () => confirmReturnAddress({ native: false, webOrigin: 'http://localhost:8081' }),
    });
    fake.confirmEmails = true;
    await auth.signUp('new@example.com', 'a good password 1!');
    assert.deepEqual(fake.signUpReturns, ['http://localhost:8081/sign-in']);
    await auth.resendConfirmation('new@example.com');
    assert.ok(fake.calls.includes('resend signup new@example.com http://localhost:8081/sign-in'));
  }
});

test('GYM-319: the landing page button hands the code back and the app finishes the sign in', async () => {
  for (let run = 0; run < 10; run++) {
    // The same phone that signed up: liftonrecord://sign-in?code=good-code is exchanged and the person is in.
    const same = harness({ native: true });
    same.fake.addUser('new@example.com', 'a good password 1!');
    assert.deepEqual(await same.auth.exchangeCode('good-code'), { ok: true });
    assert.equal(same.auth.getSnapshot().auth.status, 'signed-in');
    // Another phone: the code cannot be exchanged there (PKCE), and nobody is signed in by it.
    const other = harness({ native: true });
    const answer = await other.auth.exchangeCode('code-from-another-phone');
    assert.deepEqual(answer, { ok: false, message: authMessages.linkWrongDevice, code: 'flow_state_not_found' });
    assert.equal(other.auth.getSnapshot().auth.status === 'signed-in', false);
  }
});


test('GYM-320: a link that ran out or was already used says both ways forward, and only that kind of link does', () => {
  for (let run = 0; run < 10; run++) {
    // Both next steps are in the words, because the person knows which one they did and the server must not say.
    assert.match(authMessages.linkExpired, /expired or was already used/);
    assert.match(authMessages.linkExpired, /sign in/i, 'the way out for a link that was simply used already');
    assert.match(authMessages.linkExpired, /ask for a new one/i, 'the way out for a link that ran out of time');

    // Supabase's own code for it, and the wording it uses when there is no code.
    assert.equal(linkNeedsNewOne(null, 'otp_expired', null), true);
    assert.equal(linkNeedsNewOne('access_denied', 'otp_expired', 'Email+link+is+invalid+or+has+expired'), true);
    assert.equal(linkNeedsNewOne(null, null, 'Email link has already been used'), true);

    // Nothing else: a new link would not help with any of these, so the button stays away.
    assert.equal(linkNeedsNewOne(null, null, null), false);
    assert.equal(linkNeedsNewOne('access_denied', null, null), false, 'backed out of a provider');
    assert.equal(linkNeedsNewOne(null, 'bad_code_verifier', null), false, 'opened on another phone');
    assert.equal(linkNeedsNewOne(null, 'flow_state_not_found', null), false);
    assert.equal(linkNeedsNewOne(null, 'provider_disabled', null), false);
    assert.equal(linkNeedsNewOne(null, 'over_email_send_rate_limit', null), false);
    assert.equal(linkNeedsNewOne(null, 'something_the_app_has_no_words_for', null), false);
  }
});

test('GYM-320: a resend to an address that is confirmed already answers exactly like a sent one', async () => {
  for (let run = 0; run < 10; run++) {
    const { fake, auth } = harness();
    const sent = await auth.resendConfirmation('nobody@example.com');

    // The same address, now confirmed on the server. The person asking cannot tell the two apart, so nobody can
    // sit on this screen and learn which emails have accounts (GYM-97, GYM-109).
    fake.confirmedAlready = true;
    const confirmed = await auth.resendConfirmation('nobody@example.com');
    assert.deepEqual(confirmed, sent);
    assert.deepEqual(confirmed, { ok: true });
    assert.equal(JSON.stringify(confirmed).toLowerCase().includes('confirmed'), false);

    // The wait and the email limit still come through, confirmed address or not: only the already-confirmed
    // refusal is quietened, and it is the last thing the server looks at.
    fake.linkWait = 9;
    const waiting = await auth.resendConfirmation('nobody@example.com');
    assert.equal(waiting.ok, false);
    assert.equal(!waiting.ok && waiting.retryAfter, 9);
    fake.linkWait = 0;
    fake.emailLimited = true;
    for (const confirmedAlready of [true, false]) {
      fake.confirmedAlready = confirmedAlready;
      const limited = await auth.resendConfirmation('nobody@example.com');
      assert.equal(limited.ok, false);
      assert.equal(!limited.ok && limited.message, authMessages.emailRateLimit);
    }
  }
});
