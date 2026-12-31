/** Saving, sharing and picking a file on a phone (GYM-429, GYM-430). device.web.ts does it in a browser. */

import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

import { biggestFile, tooBig, type Format, type OutFile } from './formats';
import { FileTrouble } from './json-file';

/** The iPhone's share sheet has Save to Files in it; Android's has nothing like it, so there saving is its own button. */
export const canSave = Platform.OS === 'android';
export const saveLabel = 'Save on this phone';
export const shareLabel = canSave ? 'Share' : 'Save or share';

const gaveUp = (problem: unknown) => /cancel/i.test(`${(problem as { code?: string })?.code} ${(problem as Error)?.message}`);

/** Android won't let an app save in Downloads itself, so the question opens at Documents, where one tap is enough. */
const documents = 'content://com.android.externalstorage.documents/document/primary%3ADocuments';

/** "Documents" for a folder on the phone itself. Other places, like Drive, only give a code, so they get no name. */
function folderName(uri: string): string {
  if (!uri.startsWith('content://com.android.externalstorage.documents/')) return '';
  try {
    return decodeURIComponent(uri).replace(/\/+$/, '').split(/[:/]/).pop() ?? '';
  } catch {
    return '';
  }
}

/** Asks for a folder and puts the file in it. Says where it went, or null when the person changed their mind. */
export async function saveFile(file: OutFile): Promise<string | null> {
  let folder: Directory;
  try {
    folder = await Directory.pickDirectoryAsync(documents);
  } catch (problem) {
    if (gaveUp(problem)) return null;
    throw problem;
  }
  const made = folder.createFile(file.name, file.mime);
  try {
    made.write(file.bytes);
  } catch (problem) {
    // Never leave half a file that looks like a backup.
    try {
      made.delete();
    } catch {
      // The write already failed; that is what the person is told.
    }
    throw problem;
  }
  const where = folderName(folder.uri);
  return `Saved ${where ? `in ${where} ` : ''}as ${file.name}`;
}

/** Opens the phone's share sheet. It doesn't tell what was done there, so nothing is claimed. */
export async function shareFile(file: OutFile): Promise<string | null> {
  if (!(await isAvailableAsync())) throw new Error('Sharing is not available');
  // One copy at a time in the phone's temporary space: the app it is shared with reads it from there.
  const folder = new Directory(Paths.cache, 'history-export');
  if (folder.exists) folder.delete();
  folder.create({ intermediates: true });
  const copy = new File(folder, file.name);
  copy.write(file.bytes);
  await shareAsync(copy.uri, { mimeType: file.mime, dialogTitle: file.name });
  return null;
}

/** Asks for a file. Null when the person changed their mind. Every kind is offered: phones often don't know what a .json is. */
export async function pickFile(_format: Format): Promise<Uint8Array | null> {
  const answer = await File.pickFileAsync({ mimeTypes: ['*/*'] });
  if (answer.canceled) return null;
  if (answer.result.size > biggestFile) throw new FileTrouble(tooBig);
  return answer.result.bytes();
}
