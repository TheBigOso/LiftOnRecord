/**
 * The still pictures of downloaded exercises (GYM-420). The top 250 ship with a picture; for any other exercise the
 * player takes one the first time its 3D model opens (still-picture.ts), and it is kept on the device beside the
 * model, so the exercise's row shows it from then on. One that was only selected, not opened, gets its picture from
 * still-maker.tsx (GYM-435). Clear downloaded exercises removes them too.
 */

import { useEffect, useSyncExternalStore } from 'react';

import type { ModelEntry } from './model-core';
import { savedStills, saveStill, type Still } from './model-store';
import { filesFor } from './new-models';
import { pictureFor } from './top50';

let stills: Record<string, Still> = {};
let reading: Promise<void> | null = null;
const listeners = new Set<() => void>();
function set(next: Record<string, Still>) {
  stills = next;
  listeners.forEach((listen) => listen());
}
function subscribe(listen: () => void) {
  listeners.add(listen);
  return () => listeners.delete(listen);
}

/** Reads what is on the device, once. */
function load(): Promise<void> {
  return (reading ??= savedStills().then(
    (found) => set({ ...found, ...stills }),
    () => undefined // Unreadable storage only means no pictures yet.
  ));
}

/** The picture of an exercise for expo-image: the one that ships with the app, else the one taken after its download. */
export function usePicture(id: string): number | { uri: string } | undefined {
  const taken = useSyncExternalStore(subscribe, () => stills[id], () => undefined);
  useEffect(() => void load(), []);
  return pictureFor(id) ?? taken?.source;
}

// Downloaded exercises that still need a picture, for still-maker.tsx.
let wanted: string[] = [];
// Taken, or it could not be: not asked for again until the app starts anew or the exercise opens.
const given = new Set<string>();
export function wantStill(id: string) {
  if (pictureFor(id) !== undefined || wanted.includes(id) || given.has(id)) return;
  void load().then(() => {
    if (stills[id] || wanted.includes(id)) return;
    wanted = [...wanted, id];
    listeners.forEach((listen) => listen());
  });
}
/** The picture was taken, or could not be. */
export function doneWithStill(id: string) {
  given.add(id);
  wanted = wanted.filter((other) => other !== id);
  listeners.forEach((listen) => listen());
}
export function useWantedStill(): string | undefined {
  return useSyncExternalStore(subscribe, () => wanted[0], () => undefined);
}

/** The model's file when this exercise still needs a picture, else undefined. */
export async function needsStill(id: string): Promise<ModelEntry | undefined> {
  if (pictureFor(id) !== undefined) return undefined;
  await load();
  const model = filesFor(id)?.model;
  return model && stills[id]?.code !== model.sha256.slice(0, 12) ? model : undefined;
}

export async function keepStill(model: ModelEntry, png: Uint8Array): Promise<void> {
  const still = await saveStill(model, png);
  set({ ...stills, [model.slug]: still });
}

/** After Clear downloaded exercises, which removes the files. */
export function forgetStills() {
  given.clear();
  wanted = [];
  set({});
}
