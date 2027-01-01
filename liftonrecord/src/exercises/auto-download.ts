/**
 * Downloads the app starts by itself (GYM-464): selecting an exercise, starting a workout and opening an exercise all ask
 * here. Settings on Profile says ask every time, on, Wi-Fi only or off. Asking is a question in the page
 * (download-question.tsx, GYM-465, GYM-479) that nothing waits for. The rule is in auto-rule.ts.
 */

import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { getSession, setSession, subscribeSession } from '@/state/session';

import { onWifi, verdictFor, type AutoDownload, type Verdict } from './auto-rule';
import { dropWaiting, models, startDownloads, useDownload } from './model-source';

let wifi: boolean | null = null;
let stopWatching: (() => void) | null = null;
/** The exercises the question is about, and those it was answered Cancel for, as long as they stay picked or open. */
let asked: string[] = [];
const declined = new Set<string>();
let verdict: Verdict = now();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listen) => listen());

function now(): Verdict {
  return verdictFor(getSession().autoDownload, wifi);
}

function check() {
  const next = now();
  if (next === verdict) return;
  verdict = next;
  asked = [];
  declined.clear();
  if (next === 'go') {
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
subscribeSession(() => {
  follow();
  askLess();
});

/** Downloads these when the setting allows it, or asks about those not on the phone yet. */
export function autoDownloads(slugs: string[]): void {
  if (verdict === 'go') return startDownloads(slugs, true);
  if (verdict !== 'ask') return;
  void models.notSaved(slugs).then((missing) => {
    // It may be unpicked again by now, and only what is picked or open is asked about.
    const more = missing.filter((slug) => !asked.includes(slug) && !declined.has(slug) && (openNow.has(slug) || getSession().pickedExercises.includes(slug)));
    if (more.length === 0 || verdict !== 'ask') return;
    asked = [...asked, ...more];
    tell();
  });
}

/** Exercises whose 3D box is on a page now. */
const openNow = new Set<string>();

/** Takes what is no longer picked or open out of the question, and forgets its Cancel: next time it asks again. */
function askLess() {
  const { pickedExercises } = getSession();
  const inUse = (slug: string) => openNow.has(slug) || pickedExercises.includes(slug);
  declined.forEach((slug) => !inUse(slug) && declined.delete(slug));
  const still = asked.filter(inUse);
  if (still.length === asked.length) return;
  asked = still;
  tell();
}

/** Keep: download these and from now on without asking. Once: download these, ask for the next. Cancel: not these. */
export function answerDownload(answer: 'keep' | 'once' | 'cancel'): void {
  const slugs = asked;
  asked = [];
  if (answer === 'cancel') slugs.forEach((slug) => declined.add(slug));
  else startDownloads(slugs);
  tell();
  if (answer === 'keep') setAutoDownload('on');
}

/** The down arrow: downloads this one whatever the setting, so there is nothing left to ask about it. */
export function downloadNow(slug: string): void {
  asked = asked.filter((other) => other !== slug);
  startDownloads([slug]);
  tell();
}

function subscribe(listen: () => void) {
  listeners.add(listen);
  return () => listeners.delete(listen);
}

export function useVerdict(): Verdict {
  return useSyncExternalStore(subscribe, () => verdict, () => verdict);
}

/** The exercises to ask about now; none when there is nothing to ask. */
export function useAsked(): string[] {
  return useSyncExternalStore(subscribe, () => asked, () => asked);
}

/** A new choice, in Settings or with Keep this setting. */
export function setAutoDownload(autoDownload: AutoDownload): void {
  setSession({ autoDownload });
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
    openNow.add(slug);
    autoDownloads([slug]);
    let live = true;
    models.isSaved(slug).then(
      (saved) => live && (saved ? setGo(true) : setChecked(true)),
      () => live && setChecked(true)
    );
    return () => {
      live = false;
      openNow.delete(slug);
      askLess();
    };
  }, [go, slug, may]);
  return go ? 'go' : checked ? 'held' : 'checking';
}
