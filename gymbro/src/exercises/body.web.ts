/**
 * Reads the bytes the player needs in the browser (issue 928 part A, GYM-266): the shared Studio clay body, which
 * is one of the app's own files. The phones' version is body.ts.
 */

import { Asset } from 'expo-asset';

import { bodyFiles } from './body-files';

const loaded = new Map<string, Promise<ArrayBuffer>>();

/** The body with this file name, fetched once and kept, or undefined when this version of the app does not carry it. */
export function bodyBytes(uri: string): Promise<ArrayBuffer> | undefined {
  const module = Object.prototype.hasOwnProperty.call(bodyFiles, uri) ? bodyFiles[uri] : undefined;
  if (module === undefined) return undefined;
  let bytes = loaded.get(uri);
  if (!bytes) {
    bytes = fetch(Asset.fromModule(module).uri).then((response) => {
      if (!response.ok) throw new Error('The body of the 3D model could not be read.');
      return response.arrayBuffer();
    });
    // A failed read is not kept, so Try again reads it again.
    bytes.catch(() => loaded.delete(uri));
    loaded.set(uri, bytes);
  }
  return bytes;
}

/** The browser keeps saved models as bytes (model-store.web.ts), never as a file address. */
export function savedModelBytes(_uri: string): Promise<ArrayBuffer> {
  return Promise.reject(new Error('The browser does not save models as files.'));
}
