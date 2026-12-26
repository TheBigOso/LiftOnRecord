/**
 * The server switch (GYM-18.6). OFF by default: every screen keeps using its stand-in store and the app never
 * talks to Supabase, opens the local database or loads the sync code.
 *
 * The integrator turns it on with EXPO_PUBLIC_USE_SERVER=1 in liftonrecord/.env (see .env.example), and only once
 * the screens are wired to src/sync. It also stays off when the Supabase address or the publishable key is
 * missing, so a half-filled .env can never send anything.
 *
 * Expo copies EXPO_PUBLIC_* values into the bundle at build time; each must be read as written below
 * (process.env.EXPO_PUBLIC_NAME), not through a variable, for that copy to happen.
 */

export type ServerConfig = { url: string; anonKey: string };

/** The Supabase address and publishable (anon) key. The app holds nothing else: never a service key. */
export function serverConfig(): ServerConfig | null {
  const url = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
  const anonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

/** For tests only: force the switch either way. undefined goes back to the build setting. */
let forced: boolean | undefined;
export function forceServerSwitch(on: boolean | undefined) {
  forced = on;
}

/** True only when the switch is on AND the address and key are both set. */
export function isServerOn(): boolean {
  const asked = forced ?? process.env.EXPO_PUBLIC_USE_SERVER === '1';
  return asked && serverConfig() !== null;
}
