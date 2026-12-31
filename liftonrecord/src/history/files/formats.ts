/** The three kinds of file, and which one a file really is (GYM-429, GYM-430). */

import { strFromU8, strToU8 } from 'fflate';

import { readExcel, writeExcel } from './excel-file';
import { FileTrouble, readJson, writeJson } from './json-file';
import { exactText, fileName, toFile, type FileWorkout, type Units } from './layout';
import { readXml, writeXml } from './xml-file';
import type { FinishedWorkout } from '@/state/today-workout';

export type Format = 'json' | 'xml' | 'excel';

/** JSON first: it is the one already picked (Ryan, 2026-12-30). */
export const formats: { key: Format; label: string; ending: string; mime: string }[] = [
  { key: 'json', label: 'JSON', ending: 'json', mime: 'application/json' },
  { key: 'xml', label: 'XML', ending: 'xml', mime: 'text/xml' },
  { key: 'excel', label: 'Excel', ending: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
];

export const formatOf = (key: Format) => formats.find((format) => format.key === key)!;

/** The most a file may be, in bytes. Ten years of daily workouts is well under this. */
export const biggestFile = 25_000_000;
export const tooBig = 'This file is too big to import.';

export type OutFile = { name: string; mime: string; bytes: Uint8Array };

export function makeFile(finished: readonly FinishedWorkout[], units: Units, format: Format, username: string, now: Date): OutFile {
  const { ending, mime } = formatOf(format);
  const workouts = toFile(finished, units);
  const bytes = format === 'excel' ? writeExcel(workouts) : strToU8(format === 'xml' ? writeXml(workouts, exactText(now)) : writeJson(workouts, exactText(now)));
  return { name: fileName(username, now, ending), mime, bytes };
}

/** Reads a file by what is in it, whatever its name says. Throws a FileTrouble with words for the person. */
export function readFile(bytes: Uint8Array): { format: Format; workouts: FileWorkout[] } {
  if (bytes.length > biggestFile) throw new FileTrouble(tooBig);
  if (bytes.length === 0) throw new FileTrouble('This file is empty.');
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) return { format: 'excel', workouts: readExcel(bytes) };
  // Excel before 2007, and a newer one locked with a password.
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new FileTrouble('This Excel file is in an old format or locked with a password. In Excel, save it as an .xlsx workbook without a password.');
  const text = strFromU8(bytes).replace(/^\ufeff/, '').trimStart();
  if (text[0] === '{' || text[0] === '[') return { format: 'json', workouts: readJson(text) };
  if (text[0] === '<') return { format: 'xml', workouts: readXml(text) };
  throw new FileTrouble('This isn’t a JSON, XML or Excel file. A spreadsheet has to be saved as an .xlsx workbook.');
}
