/**
 * When a 3D exercise may download by itself (GYM-464, GYM-465, GYM-479). Pure TypeScript, so the unit test can load it. A tap on
 * the down arrow or on Try again never comes here: the person asked for that one.
 */

export const autoDownloadChoices = [
  { key: 'ask', label: 'Ask every time', about: 'The app asks before it downloads an exercise.' },
  { key: 'on', label: 'On', about: 'An exercise downloads when you pick or open it.' },
  { key: 'wifi', label: 'Wi-Fi only', about: 'Downloads wait until you are on Wi-Fi. The down arrow on an exercise downloads it right away.' },
  { key: 'off', label: 'Off', about: 'You see a picture instead. The down arrow on an exercise downloads just that one.' },
] as const;

export type AutoDownload = (typeof autoDownloadChoices)[number]['key'];

/** Under the setting; the question (download-question.tsx) says the same. */
export const DATA_USE = '3D exercises are about 0.1 MB each. On mobile data that counts toward your plan.';

/** The choice to use for what is kept on the device: anything this build does not know asks. */
export function autoDownloadFor(kept: unknown): AutoDownload {
  return autoDownloadChoices.find((choice) => choice.key === kept)?.key ?? 'ask';
}

type Network = { type: string; isConnected: boolean | null; details: unknown };

/** True on Wi-Fi or a cable that the phone does not count as paid data (a shared phone hotspot does count). */
export function onWifi({ type, isConnected, details }: Network, browser: boolean): boolean {
  if (isConnected === false || type === 'none' || type === 'cellular') return false;
  if ((details as { isConnectionExpensive?: boolean } | null)?.isConnectionExpensive) return false;
  // Most browsers do not say what they are connected with.
  return type !== 'unknown' || browser;
}

/** go: download. ask: the person says for each exercise. wifi: waiting for Wi-Fi. off: only by a tap. */
export type Verdict = 'go' | 'ask' | 'wifi' | 'off';

/** `wifi` is null until the phone has said what it is connected with. */
export function verdictFor(setting: AutoDownload, wifi: boolean | null): Verdict {
  if (setting === 'on') return 'go';
  return setting === 'wifi' && wifi ? 'go' : setting;
}
