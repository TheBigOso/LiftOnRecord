/** Reads a pack of pictures in the browser (GYM-446). On phones: pack-file.ts. */

import { Asset } from 'expo-asset';

import { fetchBase64 } from './fetch-base64';

export const readPack = (file: number): Promise<string> => fetchBase64(Asset.fromModule(file).uri);
