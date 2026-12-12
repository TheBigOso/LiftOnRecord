/**
 * Reads the bytes the player needs on phones (issue 928 part A, GYM-266): the shared Studio clay body that ships
 * with the app, and a model file saved on the device. The browser's version is body.web.ts.
 */

import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

import { bodyFiles } from './body-files';

const loaded = new Map<string, Promise<ArrayBuffer>>();

/** The body with this file name, read once and kept, or undefined when this version of the app does not carry it. */
export function bodyBytes(uri: string): Promise<ArrayBuffer> | undefined {
  const module = Object.prototype.hasOwnProperty.call(bodyFiles, uri) ? bodyFiles[uri] : undefined;
  if (module === undefined) return undefined;
  let bytes = loaded.get(uri);
  if (!bytes) {
    bytes = (async () => {
      const asset = Asset.fromModule(module);
      // In a store build the file is already on the phone; in Expo Go this fetches it from the computer once.
      await asset.downloadAsync();
      return new File(asset.localUri ?? asset.uri).arrayBuffer();
    })();
    // A failed read is not kept, so Try again reads it again.
    bytes.catch(() => loaded.delete(uri));
    loaded.set(uri, bytes);
  }
  return bytes;
}

/** A model file saved on this device (model-store.ts), as bytes. */
export function savedModelBytes(uri: string): Promise<ArrayBuffer> {
  return new File(uri).arrayBuffer();
}
