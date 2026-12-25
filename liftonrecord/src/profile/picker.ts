/**
 * The pluggable photo picker for the profile picture and progress photos (server wave 2, stream s9).
 *
 * expo-image-picker is not installed yet (it waits for Ryan's approval). Until then:
 * - a test build picks a bundled test image (assets/images/favicon.png, 48 x 48 PNG) so the upload path can be
 *   tried end to end;
 * - any other build has no picker, and the screen says so in plain words.
 *
 * HOOK: once expo-image-picker is approved, call setImagePicker once at start-up, for example:
 *   setImagePicker(async () => {
 *     const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
 *     return r.canceled ? null : { uri: r.assets[0].uri, mimeType: r.assets[0].mimeType };
 *   });
 * Only profile/server.ts loads this file, so with the server switch off it is not in the bundle.
 */

import { Image } from 'react-native';

import type { PickedImage } from './server-core';

export type ImagePicker = () => Promise<PickedImage | null>;

let picker: ImagePicker | null = null;

/** Installs the real picker (or null to go back to the default). */
export function setImagePicker(next: ImagePicker | null) {
  picker = next;
}

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

function testImage(): PickedImage | null {
  const source = require('@/assets/images/favicon.png') as number | string | { uri: string };
  if (typeof source === 'string') return { uri: source, mimeType: 'image/png' };
  if (typeof source === 'object' && source?.uri) return { uri: source.uri, mimeType: 'image/png' };
  const resolved = Image.resolveAssetSource(source as number);
  return resolved?.uri ? { uri: resolved.uri, mimeType: 'image/png' } : null;
}

/** Asks the person for a picture. Null when they cancel or no picker is set up in this build. */
export async function pickImage(): Promise<PickedImage | null> {
  if (picker) return picker();
  return testBuild ? testImage() : null;
}
