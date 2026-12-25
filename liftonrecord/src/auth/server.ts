/**
 * Sign in, the session and two-factor against Supabase auth (server wave 2, stream s6; GYM-97, GYM-110, GYM-111,
 * GYM-43, GYM-77). Loaded only in server builds, behind
 * `process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('@/auth/server') : null`, by src/server/auth.ts,
 * src/state/session.ts and the Sign in screen. With the switch off none of this is bundled.
 *
 * What it keeps: one snapshot of who is signed in and how far they got.
 *   signed-out        no Supabase session on this device
 *   needs-profile     signed in, but no profile name yet (the first-login step, GYM-111)
 *   needs-two-factor  the owner or a developer signed in with a password only (aal1): they must pass the
 *                     two-factor step before anything else (Ryan: owner and developers must use two-factor)
 *   ready             signed in and through every step; the app frame opens
 * onAuthStateChange keeps it current (sign in, token refresh, sign out in another tab, two-factor passed).
 *
 * createAuthServer(parts) takes every outside piece as a part, so the node unit test (auth.test.ts, run by
 * scripts/check-auth-server.py) drives it with a fake Supabase auth. authServer() is the app's one instance with
 * the real client, sync store and browser; it loads them on first use only.
 *
 * Messages are plain words. A wrong email and a wrong password get the same one, so nobody can learn which
 * emails have accounts (GYM-97).
 */

import { planFor } from '../plan/everyone-pro';
import type { AuthState } from '../server/auth';
import type { Session as AppSession } from '../state/session';
import { linkWaitMessage, serverWaitSeconds } from './link-wait';
import { confirmReturnAddress } from './return-address';
import { NOT_CONFIRMED } from './rules';

export type Provider = 'apple' | 'google' | 'facebook';
export type Stage = 'loading' | 'signed-out' | 'needs-profile' | 'needs-two-factor' | 'ready';
export type Role = 'owner' | 'developer' | null;

/** The session facts the server owns. session.ts copies them in (src/state/session.ts). */
export type AccountFacts = Pick<AppSession, 'profileName' | 'plan' | 'proPeriod' | 'paidPro' | 'isDeveloper' | 'noAdsToday' | 'proEndsInDays'>;

export type AuthSnapshot = {
  stage: Stage;
  auth: AuthState;
  role: Role;
  /** null until loaded, or when the server could not be reached at sign in. */
  facts: AccountFacts | null;
  /** The person came back from a "set a new password" email link and has not set one yet. */
  recovering: boolean;
};

export type Outcome =
  | { ok: true; note?: string }
  /** retryAfter: seconds the server says to wait before asking again (the sign-in link, GYM-107). */
  | { ok: false; message: string; code?: string; retryAfter?: number };

export type TwoFactorStart =
  | { ok: true; kind: 'challenge'; factorId: string }
  | { ok: true; kind: 'enroll'; factorId: string; qr: string; secret: string; uri: string }
  | { ok: false; message: string };

export const authMessages = {
  wrongLogin: 'Email or password is not right.',
  offline: 'No connection. Check your signal and try again.',
  confirmEmail: 'Check your email to confirm your account.',
  /** Kept in src/auth/rules.ts so the screen and the stand-in can read it without the server adapter (GYM-316). */
  notConfirmed: NOT_CONFIRMED,
  exists: 'An account with this email already exists. Sign in, or reset your password if you forgot it.',
  tooMany: 'Too many tries. Wait a minute and try again.',
  /** Supabase's over_email_send_rate_limit (429) on anything that sends an email (GYM-227, GYM-228). */
  emailRateLimit: 'Too many emails just now. Try again in a few minutes.',
  wrongCode: 'That code is not right. Check your authenticator app and try again.',
  codeFirst: 'Enter the 6 digit code from your authenticator app.',
  nameFull: 'Every number for that name is taken. Pick another name.',
  tagTaken: 'That name and number is taken. Pick a different number.',
  signInFirst: 'Sign in first.',
  providerOff: (name: string) => `Continue with ${name} is not set up yet. Use your email for now.`,
  /**
   * An email link that ran out of time or was already used (GYM-107: links last an hour and work once).
   * The words carry both ways forward (GYM-320), because the person knows which they did and the server must
   * not say. The address Supabase returns cannot tell a used confirm link from an expired reset one, and asking
   * the server "is this address confirmed?" would let anyone learn which emails have accounts, which GYM-97 and
   * GYM-109 are plain about never doing. So the message names both and the person picks: "Send the confirmation
   * again" sits under it, "Forgot password?" beside it, and Sign in is right there.
   */
  linkExpired: 'That link has expired or was already used. Sign in, or ask for a new one.',
  /** A link opened on another phone or browser than the one that asked for it (PKCE keeps the verifier there). */
  linkWrongDevice: 'Open the link on the same phone or browser you asked for it on.',
  generic: 'Something went wrong. Try again.',
} as const;

const PROVIDER_NAMES: Record<Provider, string> = { apple: 'Apple', google: 'Google', facebook: 'Facebook' };

// ---- the parts of Supabase this file uses (the real client fits; tests pass a small fake) -------------------

type AuthError = { message?: string; code?: string; status?: number; name?: string } | null;
type DbError = { message?: string; code?: string; hint?: string; details?: string; status?: number } | null;
type DbAnswer<T> = { data: T | null; error: DbError; status?: number };
type SessionLike = { access_token: string; user: { id: string; email?: string | null } };
type FactorLike = { id: string; factor_type?: string; status?: string; friendly_name?: string };

export type AuthClient = {
  auth: {
    getSession(): Promise<{ data: { session: SessionLike | null }; error: AuthError }>;
    onAuthStateChange(cb: (event: string, session: SessionLike | null) => void): { data: { subscription: { unsubscribe(): void } } };
    signInWithPassword(c: { email: string; password: string }): Promise<{ data: { session: SessionLike | null }; error: AuthError }>;
    signUp(c: { email: string; password: string; options?: { emailRedirectTo?: string } }): Promise<{
      data: { session: SessionLike | null; user: { identities?: unknown[] | null } | null };
      error: AuthError;
    }>;
    signInWithOtp(c: { email: string; options?: { emailRedirectTo?: string; shouldCreateUser?: boolean } }): Promise<{ error: AuthError }>;
    /** Sends a confirm sign up email again (GYM-316). Supabase: auth.resend({ type: 'signup', email }). */
    resend(c: { type: 'signup'; email: string; options?: { emailRedirectTo?: string } }): Promise<{ error: AuthError }>;
    resetPasswordForEmail(email: string, options?: { redirectTo?: string }): Promise<{ error: AuthError }>;
    signInWithOAuth(c: { provider: Provider; options?: { redirectTo?: string; skipBrowserRedirect?: boolean } }): Promise<{
      data: { url: string | null };
      error: AuthError;
    }>;
    exchangeCodeForSession(code: string): Promise<{ data: { session: SessionLike | null }; error: AuthError }>;
    updateUser(c: { password: string }): Promise<{ error: AuthError }>;
    signOut(o?: { scope?: 'local' | 'global' | 'others' }): Promise<{ error: AuthError }>;
    mfa: {
      getAuthenticatorAssuranceLevel(): Promise<{ data: { currentLevel: string | null } | null; error: AuthError }>;
      listFactors(): Promise<{ data: { all?: FactorLike[]; totp: FactorLike[] } | null; error: AuthError }>;
      enroll(p: { factorType: 'totp'; friendlyName?: string }): Promise<{
        data: { id: string; totp: { qr_code: string; secret: string; uri: string } } | null;
        error: AuthError;
      }>;
      unenroll(p: { factorId: string }): Promise<{ error: AuthError }>;
      challengeAndVerify(p: { factorId: string; code: string }): Promise<{ error: AuthError }>;
    };
  };
  from(table: string): {
    select(columns: string): { eq(column: string, value: string): { maybeSingle(): PromiseLike<DbAnswer<Record<string, unknown>>> } };
  };
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<DbAnswer<unknown>>;
};

export type AuthParts = {
  /** The client, or null while the switch is off or the address and key are missing. */
  client: () => AuthClient | null;
  native: boolean;
  /** Where email links and OAuth come back to: liftonrecord://sign-in in phone builds, exp://<host>/--/sign-in in Expo Go, <site>/sign-in on the web. */
  redirectUrl: () => string;
  /**
   * Where the confirm sign up email comes back to, the first one and every resend (GYM-319): the landing page
   * https://liftonrecord.com/confirmed on phones, <site>/sign-in on the web. See src/auth/return-address.ts.
   */
  confirmUrl: () => string;
  /** Phones: opens the provider's page and gives back the address it returned to (expo-web-browser). */
  openAuthSession: (url: string, redirect: string) => Promise<{ type: string; url?: string }>;
  /** Sends what the outbox still holds, as well as it can in a few seconds (before signing out). */
  flushLocal: () => Promise<void>;
  /** Forgets this person's rows and outbox on the device. */
  clearLocal: () => Promise<void>;
  /** Starts the sync engine again after a new sign in. */
  startLocal: () => void;
  timeZone: () => string;
  now: () => number;
  /** Longest wait for the account facts before going on without them. */
  factsTimeoutMs: number;
  /** Runs later, outside the auth callback (supabase-js must not be called from inside it). */
  later: (run: () => void) => void;
};

const SIGNED_OUT_AUTH: AuthState = { status: 'signed-out' };
const START: AuthSnapshot = { stage: 'loading', auth: SIGNED_OUT_AUTH, role: null, facts: null, recovering: false };

// ---- plain-words messages ----------------------------------------------------------------------------------

function offlineLike(error: { message?: string; status?: number; name?: string }): boolean {
  return (
    error.name === 'AuthRetryableFetchError' ||
    error.status === 0 ||
    /fetch failed|network|failed to fetch|load failed/i.test(error.message ?? '')
  );
}

/**
 * A Supabase auth error in plain words. `sendsEmail` is set by the calls that send an email (Create account, the
 * email link, Forgot password): there any 429 is the email limit, so the person hears to wait a few minutes.
 */
export function authErrorMessage(error: NonNullable<AuthError>, sendsEmail = false): string {
  if (offlineLike(error)) return authMessages.offline;
  const code = error.code ?? '';
  if (code === 'over_email_send_rate_limit' || (sendsEmail && error.status === 429)) return authMessages.emailRateLimit;
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(error.message ?? '')) return authMessages.wrongLogin;
  if (code === 'email_not_confirmed') return authMessages.notConfirmed;
  if (code === 'user_already_exists' || code === 'email_exists') return authMessages.exists;
  if (code === 'over_request_rate_limit' || error.status === 429) return authMessages.tooMany;
  if (code === 'mfa_verification_failed' || code === 'mfa_challenge_expired') return authMessages.wrongCode;
  if (code === 'provider_disabled' || code === 'oauth_provider_not_supported') return authMessages.generic;
  if (code === 'weak_password') return 'That password is too easy to guess. Pick a longer one.';
  if (code === 'same_password') return 'Pick a password you have not used before.';
  return authMessages.generic;
}

/**
 * The return address of an email link, a reset link or a provider carries the server's own words in
 * error_description. GYM-109 says the person never sees raw server text, so this turns that address into one of
 * the plain messages above, or into null when there is nothing to say.
 *
 * null means say nothing: backing out of Apple, Google or Facebook returns access_denied with no error_code, and
 * GYM-109 is plain that a person who backs out sees no message and no error colour.
 */
export function linkProblemMessage(
  error: string | null | undefined,
  errorCode: string | null | undefined,
  description: string | null | undefined,
): string | null {
  const code = (errorCode ?? '').trim().toLowerCase();
  const said = (description ?? '').replace(/\+/g, ' ').trim().toLowerCase();
  const kind = (error ?? '').trim().toLowerCase();
  if (!code && !said && !kind) return null;
  if (code === 'otp_expired' || /expired|already been used|invalid or has expired/.test(said)) {
    return authMessages.linkExpired;
  }
  if (code === 'bad_code_verifier' || code === 'flow_state_not_found') return authMessages.linkWrongDevice;
  if (code === 'provider_disabled' || code === 'signup_disabled') return authMessages.generic;
  if (code === 'over_email_send_rate_limit') return authMessages.emailRateLimit;
  if (code === 'over_request_rate_limit') return authMessages.tooMany;
  // Backed out at the provider: access_denied on its own, with nothing more said about why.
  if (kind === 'access_denied' && !code) return null;
  return authMessages.generic;
}

/**
 * The server turning a resend down because that address is already confirmed. Supabase has said this with more
 * than one code over the versions, so its words are checked too. Never shown to anyone: the one caller answers
 * the same way it answers a sent email (GYM-320).
 */
function alreadyConfirmedRefusal(error: NonNullable<AuthError>): boolean {
  const code = error.code ?? '';
  return code === 'email_already_confirmed' || code === 'user_already_confirmed' || /already confirmed/i.test(error.message ?? '');
}

/**
 * True when a returned link failed because it ran out of time or was already used (GYM-320). The Sign in screen
 * asks this so it can put "Send the confirmation again" under the message, instead of leaving the person on a
 * dead end. Every other link problem (backed out of a provider, wrong device, a disabled provider) answers false,
 * because a new link would not help with any of those.
 */
export function linkNeedsNewOne(
  error: string | null | undefined,
  errorCode: string | null | undefined,
  description: string | null | undefined,
): boolean {
  return linkProblemMessage(error, errorCode, description) === authMessages.linkExpired;
}

/** A database function's refusal in plain words. The functions raise with a hint naming the reason (migration 1080). */
export function dbErrorMessage(error: NonNullable<DbError>): string {
  if (error.status === 0 || /fetch failed|network|failed to fetch|load failed/i.test(error.message ?? '')) return authMessages.offline;
  switch (error.hint) {
    case 'bad_name':
      // The server's own words for the rule the name breaks ("Pick a name of at least 2 characters." and so on).
      return error.message || 'That name is not allowed. Pick another.';
    case 'name_full':
      return authMessages.nameFull;
    case 'tag_taken':
      return authMessages.tagTaken;
    case 'not_signed_in':
      return authMessages.signInFirst;
    default:
      return authMessages.generic;
  }
}

function fail(message: string, code?: string): Outcome {
  return { ok: false, message, code };
}

/** Days left of a cancelled Pro, only in its last 14 days (GYM-199). 0 is the last day. */
export function proEndsInDays(entitlement: Record<string, unknown> | null, now: number): number | null {
  if (!entitlement || entitlement.plan !== 'pro' || entitlement.will_renew || typeof entitlement.ends_at !== 'string') return null;
  const ends = Date.parse(entitlement.ends_at);
  if (Number.isNaN(ends)) return null;
  const days = Math.floor((ends - now) / 86_400_000);
  if (days < 0 || days > 14) return null;
  return days;
}

/** The session facts from the four server rows. isDeveloper needs two-factor: the panel stays hidden at aal1. */
export function factsFrom(
  profile: Record<string, unknown>,
  entitlement: Record<string, unknown> | null,
  role: Role,
  adStatus: Record<string, unknown> | null,
  aal: 'aal1' | 'aal2',
  now: number,
): AccountFacts {
  // Everyone gets Pro for now (GYM-94, GYM-278); the entitlements row still decides once #936 turns Free back on.
  const plan = planFor(entitlement?.plan === 'pro' ? 'pro' : 'free');
  return {
    profileName: `${String(profile.profile_name)}#${String(profile.tag_number)}`,
    plan,
    proPeriod: entitlement?.billing_period === 'yearly' ? 'yearly' : 'monthly',
    // Its own entitlements row says Pro: the account bought it. Otherwise Pro is free for now (GYM-278.3).
    paidPro: entitlement?.plan === 'pro',
    isDeveloper: role !== null && aal === 'aal2',
    // No banners and no video ad on the first day of a new account (GYM-111): ad_status says so.
    noAdsToday: adStatus ? adStatus.show_banners === false && adStatus.is_pro !== true : false,
    proEndsInDays: proEndsInDays(entitlement, now),
  };
}

/** Which step a signed-in person is on. */
export function stageFor(hasProfile: boolean, role: Role, aal: 'aal1' | 'aal2'): Stage {
  if (!hasProfile) return 'needs-profile';
  if (role !== null && aal !== 'aal2') return 'needs-two-factor';
  return 'ready';
}

function withTimeout<T>(work: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timed out')), ms);
    Promise.resolve(work).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

// ---- the auth server --------------------------------------------------------------------------------------

export function createAuthServer(parts: AuthParts) {
  let snapshot: AuthSnapshot = START;
  let started = false;
  let refreshes = 0;
  let recovering = false;
  let signingOut = false;
  const listeners = new Set<(snap: AuthSnapshot) => void>();

  const publish = (next: AuthSnapshot) => {
    // Keep the same auth object while it says the same thing, so useAuth() does not re-render for nothing.
    const same =
      next.auth.status === snapshot.auth.status &&
      (next.auth.status === 'signed-out' ||
        (snapshot.auth.status === 'signed-in' &&
          next.auth.userId === snapshot.auth.userId &&
          next.auth.email === snapshot.auth.email &&
          next.auth.aal === snapshot.auth.aal));
    snapshot = { ...next, auth: same ? snapshot.auth : next.auth };
    listeners.forEach((listener) => listener(snapshot));
  };

  const signedOut = () => publish({ stage: 'signed-out', auth: SIGNED_OUT_AUTH, role: null, facts: null, recovering: false });

  async function assurance(client: AuthClient): Promise<'aal1' | 'aal2'> {
    try {
      const { data } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      return data?.currentLevel === 'aal2' ? 'aal2' : 'aal1';
    } catch {
      return 'aal1';
    }
  }

  /** Reads the session and the account rows again and publishes where the person is. */
  async function refresh(): Promise<AuthSnapshot> {
    const mine = ++refreshes;
    const client = parts.client();
    if (!client || signingOut) {
      signedOut();
      return snapshot;
    }
    let session: SessionLike | null = null;
    try {
      session = (await client.auth.getSession()).data.session;
    } catch {
      session = null;
    }
    if (mine !== refreshes) return snapshot;
    if (!session) {
      recovering = false;
      signedOut();
      return snapshot;
    }
    const aal = await assurance(client);
    const auth: AuthState = { status: 'signed-in', userId: session.user.id, email: session.user.email ?? null, aal };
    const uid = session.user.id;
    try {
      const [profile, entitlement, role, ad] = await withTimeout(
        Promise.all([
          client.from('profiles').select('profile_name, tag_number').eq('id', uid).maybeSingle(),
          client.from('entitlements').select('plan, billing_period, will_renew, ends_at').eq('user_id', uid).maybeSingle(),
          client.from('account_roles').select('role').eq('user_id', uid).maybeSingle(),
          client.rpc('ad_status'),
        ]),
        parts.factsTimeoutMs,
      );
      if (mine !== refreshes) return snapshot;
      if (profile.error) throw new Error(profile.error.message ?? 'profile read failed');
      const roleValue = role.data?.role;
      const who: Role = roleValue === 'owner' || roleValue === 'developer' ? roleValue : null;
      if (!profile.data) {
        publish({ stage: 'needs-profile', auth, role: who, facts: null, recovering });
        return snapshot;
      }
      const adRow = Array.isArray(ad.data) ? (ad.data[0] as Record<string, unknown> | undefined) ?? null : (ad.data as Record<string, unknown> | null);
      const facts = factsFrom(profile.data, entitlement.data, who, ad.error ? null : adRow, aal, parts.now());
      publish({ stage: stageFor(true, who, aal), auth, role: who, facts, recovering });
    } catch {
      if (mine !== refreshes) return snapshot;
      // No answer (no signal, server down): let the person in with what this device last knew. Developer status
      // is never assumed, so the panel stays hidden until the facts load.
      const sameUser = snapshot.auth.status === 'signed-in' && snapshot.auth.userId === uid;
      const facts = sameUser ? snapshot.facts : null;
      const role = sameUser ? snapshot.role : null;
      const stage = sameUser && snapshot.stage !== 'loading' && snapshot.stage !== 'signed-out' ? snapshot.stage : 'ready';
      publish({ stage, auth, role, facts, recovering });
    }
    return snapshot;
  }

  /** Starts listening to Supabase once and reads the stored session. */
  function start() {
    if (started) return;
    started = true;
    const client = parts.client();
    if (!client) {
      signedOut();
      return;
    }
    client.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') recovering = true;
      if (event === 'SIGNED_IN') parts.startLocal();
      // Never call supabase-js from inside this callback (it holds the auth lock).
      parts.later(() => void refresh());
    });
    void refresh();
  }

  function needClient(): AuthClient | null {
    return parts.client();
  }

  async function guard(work: (client: AuthClient) => Promise<Outcome>): Promise<Outcome> {
    const client = needClient();
    if (!client) return fail(authMessages.generic, 'not_configured');
    try {
      return await work(client);
    } catch (error) {
      return fail(authErrorMessage({ message: String(error), name: (error as Error)?.name }));
    }
  }

  return {
    start,
    refresh,
    getSnapshot: () => snapshot,
    subscribe(listener: (snap: AuthSnapshot) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Email and password (GYM-97). */
    signIn: (email: string, password: string) =>
      guard(async (client) => {
        const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
        if (error) return fail(authErrorMessage(error), error.code);
        await refresh();
        return { ok: true };
      }),

    /**
     * New account (GYM-101, GYM-227). With email confirm on, no session comes back until the link is tapped.
     * With email confirm on, Supabase answers an email that already has an account with no error and a user with
     * no identities (it sends no email): the Create account step says plainly that the account exists and offers
     * Sign in or Forgot password, as Ryan asked (GYM-227).
     */
    signUp: (email: string, password: string) =>
      guard(async (client) => {
        const { data, error } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: parts.confirmUrl() },
        });
        if (error) return fail(authErrorMessage(error, true), error.code);
        const identities = data.user?.identities;
        if (!data.session && Array.isArray(identities) && identities.length === 0) {
          return fail(authMessages.exists, 'user_already_exists');
        }
        if (!data.session) return { ok: true, note: authMessages.confirmEmail };
        await refresh();
        return { ok: true };
      }),

    /** Email me a sign-in link (GYM-110). Creates the account if there is none, like Sign in with a link should. */
    sendSignInLink: (email: string) =>
      guard(async (client) => {
        const { error } = await client.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: parts.redirectUrl(), shouldCreateUser: true },
        });
        if (error) {
          // The 20 second wait between links to one address (GYM-107): a plain message with the seconds left.
          const wait = serverWaitSeconds(error.message);
          if (wait !== null) return { ok: false, message: linkWaitMessage(wait), code: error.code, retryAfter: wait };
          return fail(authErrorMessage(error, true), error.code);
        }
        return { ok: true };
      }),

    /**
     * Sends the confirm sign up email again (GYM-316, GYM-317), to the person who never got the first one.
     * The same return address as Create account (GYM-319: the landing page on phones, Sign in on the web).
     *
     * The 20 second wait between two emails to one address (GYM-107) holds here as well, and the server holds it
     * too: when it refuses with its own seconds the answer carries them, so the button counts those down instead
     * of the app's own 20. A refusal with no seconds is said in our plain words, never the server's (GYM-109).
     */
    resendConfirmation: (email: string) =>
      guard(async (client) => {
        const { error } = await client.auth.resend({
          type: 'signup',
          email: email.trim(),
          options: { emailRedirectTo: parts.confirmUrl() },
        });
        if (error) {
          const wait = serverWaitSeconds(error.message);
          if (wait !== null) return { ok: false, message: linkWaitMessage(wait), code: error.code, retryAfter: wait };
          // The address is already confirmed, so there is nothing to send and nothing wrong (GYM-320). It answers
          // exactly as a sent one does: a person who sees a different answer here learns whether that address has
          // an account, and GYM-97 keeps that from being learnable anywhere on this screen.
          if (alreadyConfirmedRefusal(error)) return { ok: true };
          return fail(authErrorMessage(error, true), error.code);
        }
        return { ok: true };
      }),

    /** Forgot password: the link signs the person in and the Sign in screen asks for a new password. */
    sendPasswordReset: (email: string) =>
      guard(async (client) => {
        const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: parts.redirectUrl() });
        if (error) return fail(authErrorMessage(error, true), error.code);
        return { ok: true };
      }),

    /** Sets the new password after a reset link. */
    setNewPassword: (password: string) =>
      guard(async (client) => {
        const { error } = await client.auth.updateUser({ password });
        if (error) return fail(authErrorMessage(error), error.code);
        recovering = false;
        await refresh();
        return { ok: true };
      }),

    /**
     * Apple, Google or Facebook with PKCE. On the web the whole page goes to the provider and comes back to
     * /sign-in, where the client finishes by itself (detectSessionInUrl). On phones the provider opens in an auth
     * session and the code it returns is exchanged here.
     */
    continueWith: (provider: Provider) =>
      guard(async (client) => {
        const redirect = parts.redirectUrl();
        const { data, error } = await client.auth.signInWithOAuth({
          provider,
          options: { redirectTo: redirect, skipBrowserRedirect: parts.native },
        });
        if (error) {
          if (error.code === 'provider_disabled' || /not enabled|unsupported provider/i.test(error.message ?? '')) {
            return fail(authMessages.providerOff(PROVIDER_NAMES[provider]), error.code);
          }
          return fail(authErrorMessage(error), error.code);
        }
        if (!parts.native) return { ok: true };
        if (!data.url) return fail(authMessages.generic);
        const result = await parts.openAuthSession(data.url, redirect);
        if (result.type !== 'success' || !result.url) return { ok: true, note: '' };
        return finishFromUrl(client, result.url);
      }),

    /** Phones: an email link or OAuth came back to liftonrecord://sign-in?code=... */
    exchangeCode: (code: string) =>
      guard(async (client) => {
        const { error } = await client.auth.exchangeCodeForSession(code);
        if (error) {
          // A second delivery of the same link: the first one already signed the person in.
          const { data } = await client.auth.getSession();
          if (data.session) return { ok: true };
          return fail(error.code === 'bad_code_verifier' || error.code === 'flow_state_not_found'
            ? authMessages.linkWrongDevice
            : authErrorMessage(error), error.code);
        }
        await refresh();
        return { ok: true };
      }),

    /** The live name check while typing (GYM-111): null when the server accepts it. */
    async nameProblem(name: string): Promise<string | null> {
      const client = needClient();
      if (!client) return null;
      try {
        const { data, error } = await client.rpc('name_problem', { name });
        if (error) return null; // The save below checks again.
        return typeof data === 'string' && data ? data : null;
      } catch {
        return null;
      }
    },

    async tagAvailable(name: string, tag: number): Promise<boolean | null> {
      const client = needClient();
      if (!client) return null;
      const { data, error } = await client.rpc('tag_available', { name, tag });
      return error ? null : data === true;
    },

    async suggestTags(name: string, howMany = 5): Promise<number[]> {
      const client = needClient();
      if (!client) return [];
      const { data, error } = await client.rpc('suggest_tags', { name, how_many: howMany });
      return error || !Array.isArray(data) ? [] : data.map(Number);
    },

    /** The first-login step: the server gives the number (GYM-94, GYM-111). */
    createProfile: (name: string) =>
      guard(async (client) => {
        const { error } = await client.rpc('create_profile', { name: name.trim(), time_zone: parts.timeZone() });
        if (error && error.hint !== 'profile_exists') return fail(dbErrorMessage(error), error.hint);
        await refresh();
        return { ok: true };
      }),

    /**
     * The two-factor step: a challenge when the person has a verified authenticator, otherwise a new one to scan.
     * Half-finished ones from an earlier try are removed first so the new one can be added.
     */
    async startTwoFactor(): Promise<TwoFactorStart> {
      const client = needClient();
      if (!client) return { ok: false, message: authMessages.generic };
      try {
        const listed = await client.auth.mfa.listFactors();
        if (listed.error) return { ok: false, message: authErrorMessage(listed.error) };
        const verified = (listed.data?.totp ?? []).find((f) => f.status === undefined || f.status === 'verified');
        if (verified) return { ok: true, kind: 'challenge', factorId: verified.id };
        for (const factor of listed.data?.all ?? []) {
          if (factor.factor_type === 'totp' && factor.status !== 'verified') await client.auth.mfa.unenroll({ factorId: factor.id });
        }
        const enrolled = await client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Lift On Record' });
        if (enrolled.error || !enrolled.data) return { ok: false, message: authErrorMessage(enrolled.error ?? {}) };
        const { id, totp } = enrolled.data;
        return { ok: true, kind: 'enroll', factorId: id, qr: totp.qr_code, secret: totp.secret, uri: totp.uri };
      } catch (error) {
        return { ok: false, message: authErrorMessage({ message: String(error), name: (error as Error)?.name }) };
      }
    },

    verifyTwoFactor: (factorId: string, code: string) =>
      guard(async (client) => {
        const digits = code.replace(/\s/g, '');
        if (!/^\d{6}$/.test(digits)) return fail(authMessages.codeFirst);
        const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code: digits });
        if (error) return fail(authErrorMessage(error), error.code);
        await refresh();
        return { ok: true };
      }),

    /**
     * Sign out on this device: send what is waiting, sign out of Supabase, then forget this person's rows and
     * outbox so the next person on the phone sees none of them.
     */
    async signOut(): Promise<void> {
      const client = needClient();
      // Signed out on screen at once; the rest finishes in the background of this call.
      signingOut = true;
      refreshes++;
      recovering = false;
      signedOut();
      try {
        await parts.flushLocal();
      } catch {
        // Not sent: it is cleared below all the same, as asked.
      }
      // Clear the local store before dropping the session, so a crash in between can never
      // leave this person's unsent changes behind for the next person's token.
      try {
        await parts.clearLocal();
      } catch {
        // Nothing more to do.
      }
      if (client) {
        try {
          await client.auth.signOut({ scope: 'local' });
        } catch {
          // Signed out on this device regardless: the stored session is removed by the client.
        }
      }
      signingOut = false;
      refreshes++;
      signedOut();
    },
  };

  async function finishFromUrl(client: AuthClient, url: string): Promise<Outcome> {
    const query = url.includes('?') ? url.slice(url.indexOf('?') + 1).split('#')[0] : '';
    const params = new URLSearchParams(query);
    // GYM-109: the address's own words never reach the screen. null is a person who backed out: say nothing.
    if (params.get('error') || params.get('error_code') || params.get('error_description')) {
      const problem = linkProblemMessage(params.get('error'), params.get('error_code'), params.get('error_description'));
      return problem === null ? { ok: true, note: '' } : fail(problem);
    }
    const code = params.get('code');
    if (!code) return fail(authMessages.generic);
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (error) return fail(authErrorMessage(error), error.code);
    await refresh();
    return { ok: true };
  }
}

export type AuthServer = ReturnType<typeof createAuthServer>;

// ---- the app's one instance -------------------------------------------------------------------------------

let instance: AuthServer | null = null;

/**
 * True when this build signs in against the server at run time: the whole server switch, or the sign-in switch
 * alone (GYM-97, src/server/sign-in-switch.ts), with the address and the key set either way.
 */
export function serverOn(): boolean {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { signInServerOn } = require('../server/sign-in-switch') as typeof import('../server/sign-in-switch');
  return signInServerOn();
}

/** The app's auth server with the real client, sync store and browser. Loaded on first use. */
export function authServer(): AuthServer {
  if (instance) return instance;
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { getSupabase } = require('../server/client') as typeof import('../server/client');
  const { Platform } = require('react-native') as typeof import('react-native');
  const sync = () => (require('../sync') as typeof import('../sync')).getSync();
  /* eslint-enable @typescript-eslint/no-require-imports */
  const native = Platform.OS !== 'web';
  instance = createAuthServer({
    client: () => getSupabase() as unknown as AuthClient | null,
    native,
    redirectUrl: () => {
      if (!native && typeof window !== 'undefined') return `${window.location.origin}/sign-in`;
      // Phones: expo-linking gives liftonrecord://sign-in in a real build and exp://<host>/--/sign-in in Expo Go,
      // so email links and Apple, Google or Facebook can come back to the app in both.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Linking = require('expo-linking') as typeof import('expo-linking');
      return Linking.createURL('sign-in');
    },
    // GYM-319: the confirm sign up email is often opened on another device, where the app scheme is a blank tab.
    confirmUrl: () => confirmReturnAddress({ native, webOrigin: !native && typeof window !== 'undefined' ? window.location.origin : null }),
    openAuthSession: async (url, redirect) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const WebBrowser = require('expo-web-browser') as typeof import('expo-web-browser');
      return WebBrowser.openAuthSessionAsync(url, redirect);
    },
    flushLocal: async () => {
      const engine = sync();
      if (engine) await withTimeout(engine.sync(), 5000).catch(() => undefined);
    },
    clearLocal: async () => {
      await sync()?.clear();
    },
    startLocal: () => void sync()?.start(),
    timeZone: () => {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      } catch {
        return 'UTC';
      }
    },
    now: () => Date.now(),
    factsTimeoutMs: 6000,
    later: (run) => setTimeout(run, 0),
  });
  return instance;
}
