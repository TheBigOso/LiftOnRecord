/**
 * How long the workout has been going, for the timer in the top bar (GYM-473). Plain functions with no app imports, so
 * the node unit test (workout-time.test.ts) can run them.
 */

/** 0:00, 42:18, then 1:12:34 from an hour on. Never below zero, also when the phone's clock was moved back. */
export function clockText(ms: number): string {
  const all = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(all / 3600);
  const minutes = Math.floor((all % 3600) / 60);
  const two = (n: number) => String(n).padStart(2, '0');
  return hours > 0 ? `${hours}:${two(minutes)}:${two(all % 60)}` : `${minutes}:${two(all % 60)}`;
}

/** For a screen reader: whole minutes, so it does not change every second. */
export function spokenTime(ms: number): string {
  const all = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(all / 60);
  const part = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
  if (hours === 0) return part(all, 'minute');
  return all % 60 === 0 ? part(hours, 'hour') : `${part(hours, 'hour')} ${part(all % 60, 'minute')}`;
}
