/**
 * The picture of every exercise (GYM-446). They come inside the app, about 100 in a pack (picture-packs.ts), so they show
 * before anything is downloaded, with no internet and on a full phone. A pack is read the first time one of its pictures is
 * wanted.
 */

import { useEffect, useSyncExternalStore } from 'react';

import { readPack } from './pack-file';
import { openPack, packFor, pictureIn, type Pack } from './picture-pack';
import { firsts, packs } from './picture-packs';
import { recoveryPictures } from './recovery-pictures';

/** A number is a drawn picture that is a file of its own (GYM-472). */
type Picture = { uri: string } | number;
/** null: the app has no picture of it. */
const pictures = new Map<string, Picture | null>(Object.entries(recoveryPictures));
/** The packs read last; a pack is about 0.2 MB, so not all of them are kept. */
const KEPT = 24;
const open = new Map<number, Promise<Pack>>();
const listeners = new Set<() => void>();
function subscribe(listen: () => void) {
  listeners.add(listen);
  return () => listeners.delete(listen);
}

function packAt(at: number): Promise<Pack> {
  const pack = open.get(at) ?? readPack(packs[at]).then(openPack);
  // Last in line again; the one not used for the longest goes.
  open.delete(at);
  open.set(at, pack);
  if (open.size > KEPT) open.delete(open.keys().next().value as number);
  return pack;
}

async function want(id: string) {
  if (!id || pictures.has(id)) return;
  const at = packFor(firsts, id);
  try {
    const uri = pictureIn(await packAt(at), id);
    if (pictures.has(id)) return;
    pictures.set(id, uri ? { uri } : null);
    listeners.forEach((listen) => listen());
  } catch {
    // Not read (in the browser: no connection). The next time it is shown it is tried again.
    open.delete(at);
  }
}

/** The picture of an exercise for expo-image. undefined while its pack is read (a moment), null when there is none. */
export function usePictureState(id: string): Picture | null | undefined {
  const picture = useSyncExternalStore(subscribe, () => pictures.get(id), () => undefined);
  useEffect(() => void want(id), [id]);
  return picture;
}

/** The picture of an exercise for expo-image, or undefined when it is not there. */
export function usePicture(id: string): Picture | undefined {
  return usePictureState(id) ?? undefined;
}
