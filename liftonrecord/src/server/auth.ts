/**
 * Who is signed in, for stores and screens (server wave 2, stream s6). Stores read the user id only through this file.
 *
 * Screens and stores may import this file (check-sync.py step 2), so it never statically imports the Supabase
 * client, the sync layer or anything that pulls them in. It loads src/auth/server.ts with
 *   process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('../auth/server') : null
 * so that with the switch off none of it is in the bundle (check-sync.py step 4), and every answer below is the
 * same as the Phase 0 stub: signed out, no user id, sign out does nothing here (the stand-in session handles it).
 *
 * With the switch on, src/auth/server.ts listens to Supabase (onAuthStateChange keeps a cached session), so
 * currentUserId() answers without waiting.
 */

import { useSyncExternalStore } from 'react';

// The flag is read in place in each require condition below, not through serverBuild from @/server/gate: the
// build folds only a literal condition it can see right there, before it collects require() calls, so an imported
// (or even a local) serverBuild would leave the require (and supabase-js) in a switch-off bundle.


export type AuthState =
  | { status: 'signed-out' }
  | { status: 'signed-in'; userId: string; email: string | null; aal: 'aal1' | 'aal2' };

// Two literals, both read in place (GYM-97): EXPO_PUBLIC_USE_SERVER turns on all sixteen server areas, and
// EXPO_PUBLIC_USE_SERVER_AUTH turns on sign-in alone (src/server/sign-in-switch.ts). With both empty the build
// folds the condition to false and the adapter, supabase-js with it, is not in the bundle.
const live: typeof import('../auth/server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1' || process.env.EXPO_PUBLIC_USE_SERVER_AUTH === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('../auth/server')
    : null;

const SIGNED_OUT: AuthState = { status: 'signed-out' };

/** The auth server, started on first use, or null when the switch is off at build or run time. */
function server() {
  if (!live || !live.serverOn()) return null;
  const made = live.authServer();
  made.start();
  return made;
}

const noSubscribe = () => () => {};

function subscribe(notify: () => void) {
  return server()?.subscribe(notify) ?? (() => {});
}

/** The current sign-in state; re-renders when it changes. Signed out while the switch is off. */
export function useAuth(): AuthState {
  return useSyncExternalStore(
    live ? subscribe : noSubscribe,
    () => server()?.getSnapshot().auth ?? SIGNED_OUT,
    () => SIGNED_OUT,
  );
}

/**
 * False only while a server build is still reading the stored sign-in at start (the root layout keeps the splash
 * up meanwhile, so nobody is sent to Sign in by mistake). Always true with the switch off.
 */
export function useAuthReady(): boolean {
  return useSyncExternalStore(
    live ? subscribe : noSubscribe,
    () => (server()?.getSnapshot().stage ?? 'ready') !== 'loading',
    // The static web render cannot know: it renders nothing and the browser takes over.
    () => !live,
  );
}

/** The signed-in person's Supabase user id, or null (signed out, or the switch is off). */
export function currentUserId(): string | null {
  const auth = server()?.getSnapshot().auth;
  return auth?.status === 'signed-in' ? auth.userId : null;
}

/**
 * Signs out on this device and clears the local sync store. With the switch off it does nothing: the stand-in
 * session's signedIn flag is the whole sign-in there.
 */
export async function signOut(): Promise<void> {
  await server()?.signOut();
}

/**
 * Where to send someone the api refused with needs_two_factor (developer panel, GYM-77): the two-factor step on
 * the Sign in screen. Use with router.navigate(href(twoFactorPath)).
 */
export const twoFactorPath = '/sign-in?step=mfa';
