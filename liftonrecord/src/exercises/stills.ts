/**
 * The still pictures of downloaded exercises (GYM-420). The top 250 ship with a picture; for any other exercise the
 * player takes one the first time its 3D model opens (still-picture.ts), and it is kept on the device beside the
 * model, so the exercise's row shows it from then on. Clear downloaded exercises removes them too.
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
  set({});
}
