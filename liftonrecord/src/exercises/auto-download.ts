/**
 * Downloads the app starts by itself (GYM-464): selecting an exercise, starting a workout and opening an exercise all ask
 * here. Settings on Profile says on, Wi-Fi only or off, and nothing downloads before the data warning is answered
 * (GYM-465). The rule is in auto-rule.ts.
 */

import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { getSession, setSession, subscribeSession } from '@/state/session';

import { onWifi, verdictFor, type AutoDownload, type Verdict } from './auto-rule';
import { dropWaiting, models, startDownloads, useDownload } from './model-source';

let wifi: boolean | null = null;
let stopWatching: (() => void) | null = null;
/** An exercise wanted to download before the warning was answered. */
let wanted = false;
let verdict: Verdict = now();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listen) => listen());

function now(): Verdict {
  const { autoDownload, dataWarned } = getSession();
  return verdictFor({ setting: autoDownload, warned: dataWarned, wifi });
}

function check() {
  const next = now();
  if (next === verdict) return;
  verdict = next;
  if (next === 'go') {
    wanted = false;
    autoDownloads(getSession().pickedExercises);
  } else dropWaiting();
  tell();
}

/** The phone is only asked what it is connected with while the setting needs it. */
function follow() {
  const needed = getSession().autoDownload === 'wifi';
  if (needed && !stopWatching) {
    stopWatching = NetInfo.addEventListener((state) => {
      wifi = onWifi(state, Platform.OS === 'web');
      check();
    });
  } else if (!needed && stopWatching) {
    stopWatching();
    stopWatching = null;
    wifi = null;
  }
  check();
}
subscribeSession(follow);

/** Downloads these when the setting allows it. While the warning waits for an answer, it shows the warning instead. */
export function autoDownloads(slugs: string[]): void {
  if (verdict === 'go') return startDownloads(slugs, true);
  if (verdict !== 'ask' || wanted) return;
  void models.notSaved(slugs).then((missing) => {
    if (missing.length === 0 || wanted || verdict !== 'ask') return;
    wanted = true;
    tell();
  });
}

function subscribe(listen: () => void) {
  listeners.add(listen);
  return () => listeners.delete(listen);
}

export function useVerdict(): Verdict {
  return useSyncExternalStore(subscribe, () => verdict, () => verdict);
}

/** True while the data warning should show (data-warning.tsx). */
export function useDataWarning(): boolean {
  const show = () => wanted && verdict === 'ask';
  return useSyncExternalStore(subscribe, show, show);
}

/** The answer to the warning, or a new choice in Settings. */
export function setAutoDownload(autoDownload: AutoDownload): void {
  setSession({ autoDownload, dataWarned: true });
}

/**
 * Whether an exercise that was opened may load its 3D model: 'go' when it is saved, downloads by itself or was asked for
 * with the down arrow, and 'held' while the setting keeps it back. Once it may, it stays so until another one is opened.
 */
export function useMayLoad(slug: string): 'checking' | 'held' | 'go' {
  const { state } = useDownload(slug);
  const may = useVerdict();
  const [go, setGo] = useState(false);
  const [checked, setChecked] = useState(false);
  if (!go && (may === 'go' || state === 'saved' || state === 'waiting' || state === 'downloading')) setGo(true);
  useEffect(() => {
    if (go) return;
    autoDownloads([slug]);
    let live = true;
    models.isSaved(slug).then(
      (saved) => live && (saved ? setGo(true) : setChecked(true)),
      () => live && setChecked(true)
    );
    return () => {
      live = false;
    };
  }, [go, slug, may]);
  return go ? 'go' : checked ? 'held' : 'checking';
}
