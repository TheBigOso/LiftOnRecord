/**
 * When a 3D exercise may download by itself (GYM-464, GYM-465). Pure TypeScript, so the unit test can load it. A tap on
 * the down arrow or on Try again never comes here: the person asked for that one.
 */

export const autoDownloadChoices = [
  { key: 'on', label: 'On', about: 'An exercise downloads when you pick or open it.' },
  { key: 'wifi', label: 'Wi-Fi only', about: 'Downloads wait until you are on Wi-Fi. The down arrow on an exercise downloads it right away.' },
  { key: 'off', label: 'Off', about: 'You see a picture instead. The down arrow on an exercise downloads just that one.' },
] as const;

export type AutoDownload = (typeof autoDownloadChoices)[number]['key'];

/** Under the setting and in the warning, so both say the same. */
export const DATA_USE = '3D exercises are about 0.1 MB each. On mobile data that counts toward your plan.';

/** The choice to use for what is kept on the device: anything this build does not know becomes on. */
export function autoDownloadFor(kept: unknown): AutoDownload {
  return autoDownloadChoices.find((choice) => choice.key === kept)?.key ?? 'on';
}

type Network = { type: string; isConnected: boolean | null; details: unknown };

/** True on Wi-Fi or a cable that the phone does not count as paid data (a shared phone hotspot does count). */
export function onWifi({ type, isConnected, details }: Network, browser: boolean): boolean {
  if (isConnected === false || type === 'none' || type === 'cellular') return false;
  if ((details as { isConnectionExpensive?: boolean } | null)?.isConnectionExpensive) return false;
  // Most browsers do not say what they are connected with.
  return type !== 'unknown' || browser;
}

/** go: download. ask: the data warning was not answered yet. wifi: waiting for Wi-Fi. off: only by a tap. */
export type Verdict = 'go' | 'ask' | 'wifi' | 'off';

/** `wifi` is null until the phone has said what it is connected with. */
export function verdictFor({ setting, warned, wifi }: { setting: AutoDownload; warned: boolean; wifi: boolean | null }): Verdict {
  if (setting === 'off') return 'off';
  if (!warned) return 'ask';
  return setting === 'wifi' && !wifi ? 'wifi' : 'go';
}
