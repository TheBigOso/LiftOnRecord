/**
 * Reads a pack of pictures out of the app itself on phones (GYM-446). On Android it is a resource inside the app file: the
 * older reader of expo-file-system opens it in place, where expo-asset would first copy it to the phone's storage, which a
 * full phone cannot do. In the browser: pack-file.web.ts.
 */

import { readAsStringAsync } from 'expo-file-system/legacy';
import { Image } from 'react-native';

import { fetchBase64 } from './fetch-base64';

export async function readPack(file: number): Promise<string> {
  const uri = Image.resolveAssetSource(file)?.uri ?? '';
  // While developing, the files come from the computer.
  if (/^https?:/.test(uri)) return fetchBase64(uri);
  // Android names a resource without its folder and ending.
  const resource = /^file:\/\/\/android_res\/[^/]+\/([^./]+)/.exec(uri)?.[1];
  return readAsStringAsync(resource ?? uri, { encoding: 'base64' });
}
