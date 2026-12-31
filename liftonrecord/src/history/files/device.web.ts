/** Saving and picking a file in a browser (GYM-429, GYM-430). */

import { biggestFile, formatOf, tooBig, type Format, type OutFile } from './formats';
import { FileTrouble } from './json-file';

export const canSave = true;
export const saveLabel = 'Download';
/** A browser downloads; there is nothing to share with. */
export const shareLabel = '';

export async function saveFile(file: OutFile): Promise<string | null> {
  const url = URL.createObjectURL(new Blob([file.bytes as BlobPart], { type: file.mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return `Saved as ${file.name}`;
}

export const shareFile = saveFile;

export function pickFile(format: Format): Promise<Uint8Array | null> {
  const { ending, mime } = formatOf(format);
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = `.${ending},${mime}`;
    input.addEventListener('cancel', () => resolve(null));
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) resolve(null);
      else if (file.size > biggestFile) reject(new FileTrouble(tooBig));
      else file.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)), reject);
    });
    input.click();
  });
}
