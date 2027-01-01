/**
 * Workout history as an Excel workbook, .xlsx (GYM-429, GYM-430): a zip with a few XML files in it. Written and read
 * here rather than with a spreadsheet library: the file needs one plain sheet, and the well known library on npm is an
 * old copy with known security problems. Formulas are never run; a cell holding one gives the answer Excel saved.
 */

import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

import { FileTrouble } from './json-file';
import { dayOf, type FileExercise, type FileWorkout, type OutWorkout } from './layout';
import { childrenOf, escapeXml, parseXml, type XmlNode } from './xml';

/** The columns, in the order they are written. The first word list is what each may be called in a file someone made. */
export const columns = [
  { key: 'date', title: 'Date', also: ['workoutdate', 'day'], width: 12 },
  { key: 'start', title: 'Start time', also: ['start', 'started'], width: 11 },
  { key: 'finish', title: 'Finish time', also: ['finish', 'finished', 'end', 'endtime'], width: 11 },
  { key: 'workout', title: 'Workout', also: ['workoutname'], width: 22 },
  { key: 'exercise', title: 'Exercise', also: ['exercisename'], width: 34 },
  { key: 'sets', title: 'Sets', also: ['numberofsets', 'set'], width: 7 },
  { key: 'reps', title: 'Reps', also: ['numberofreps', 'rep'], width: 7 },
  { key: 'weight', title: 'Weight', also: ['weightamount'], width: 9 },
  { key: 'unit', title: 'Unit', also: ['units', 'weightunit'], width: 6 },
  { key: 'minutes', title: 'Minutes', also: ['minute', 'mins', 'min'], width: 9 },
  { key: 'half', title: 'Half set', also: ['half'], width: 9 },
  { key: 'done', title: 'Done', also: [], width: 7 },
  { key: 'stoppedEarly', title: 'Stopped early', also: [], width: 13 },
  { key: 'swappedOut', title: 'Swapped out', also: [], width: 12 },
  { key: 'exerciseId', title: 'Exercise id', also: ['id'], width: 30 },
  { key: 'exactStart', title: 'Exact start', also: [], width: 30 },
  { key: 'exactFinish', title: 'Exact finish', also: [], width: 30 },
] as const;

type Key = (typeof columns)[number]['key'];

const needed: Key[] = ['date', 'start', 'finish', 'exercise', 'sets', 'reps', 'weight'];

/** The biggest a sheet may unpack to, in bytes, so a small file can't fill the phone's memory. */
const mostUnpacked = 80_000_000;

const letters = (at: number): string => (at >= 26 ? letters(Math.floor(at / 26) - 1) : '') + String.fromCharCode(65 + (at % 26));

type Cell = string | number | { value: number; style: number };

function cellXml(value: Cell, column: number, row: number): string {
  const ref = `${letters(column)}${row}`;
  if (typeof value === 'number') return `<c r="${ref}"><v>${value}</v></c>`;
  if (typeof value === 'object') return `<c r="${ref}" s="${value.style}"><v>${value.value}</v></c>`;
  if (value === '') return '';
  return `<c r="${ref}" t="inlineStr"${row === 1 ? ' s="3"' : ''}><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

const dateCell = (text: string): Cell => {
  const day = dayOf(text)!;
  return { value: Math.round((Date.UTC(day.year, day.month - 1, day.date) - Date.UTC(1899, 11, 30)) / 86_400_000), style: 1 };
};
const timeCell = (text: string): Cell => {
  if (!text) return '';
  const [hour, minute, second] = text.split(':').map(Number);
  return { value: (hour * 3600 + minute * 60 + second) / 86_400, style: 2 };
};

const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const packed = 'http://schemas.openxmlformats.org/package/2006';

const parts: Record<string, string> = {
  '[Content_Types].xml': `${head}<Types xmlns="${packed}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
  '_rels/.rels': `${head}<Relationships xmlns="${packed}/relationships"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml': `${head}<workbook xmlns="${main}" xmlns:r="${office}"><sheets><sheet name="Sets" sheetId="1" r:id="rId1"/></sheets></workbook>`,
  'xl/_rels/workbook.xml.rels': `${head}<Relationships xmlns="${packed}/relationships"><Relationship Id="rId1" Type="${office}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${office}/styles" Target="styles.xml"/></Relationships>`,
  // Cell looks: 0 plain, 1 a date, 2 a time, 3 the bold first row.
  'xl/styles.xml': `${head}<styleSheet xmlns="${main}"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/><numFmt numFmtId="165" formatCode="hh:mm:ss"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
};

/** The workbook with these rows under the column titles. Also used for the blank file on the website. */
export function workbook(rows: Cell[][], shown: readonly { title: string; width: number }[] = columns): Uint8Array {
  const all = [shown.map((column) => column.title) as Cell[], ...rows];
  const data = all.map((row, at) => `<row r="${at + 1}">${row.map((value, column) => cellXml(value, column, at + 1)).join('')}</row>`).join('');
  const sheet = `${head}<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${shown
    .map((column, at) => `<col min="${at + 1}" max="${at + 1}" width="${column.width}" customWidth="1"/>`)
    .join('')}</cols><sheetData>${data}</sheetData></worksheet>`;
  return zipSync(Object.fromEntries([...Object.entries(parts), ['xl/worksheets/sheet1.xml', sheet]].map(([name, text]) => [name, strToU8(text)])));
}

export function writeExcel(workouts: OutWorkout[]): Uint8Array {
  const yes = (on: boolean) => (on ? 'yes' : 'no');
  const rows: Cell[][] = [];
  for (const workout of workouts) {
    const first = [dateCell(workout.date), timeCell(workout.start), timeCell(workout.finish), workout.name];
    const line = (exercise: { id: string; name: string; swappedOut: boolean }, set: Cell[]) =>
      rows.push([...first, exercise.name, ...set, yes(workout.stoppedEarly), yes(exercise.swappedOut), exercise.id, workout.exactStart, workout.exactFinish]);
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) line(exercise, [...(set.minutes === undefined ? [set.sets, set.reps, set.weight, set.unit, ''] : ['', '', '', set.unit, set.minutes]), yes(set.half), yes(set.done)]);
    }
  }
  return workbook(rows);
}

// ---- reading ------------------------------------------------------------------------------------------------------

const word = (value: unknown) => String(value ?? '').toLowerCase().replace(/[^a-z]/g, '');

/** All the text in a cell or a shared string, in pieces when part of it is bold, without the reading aid for Japanese. */
const allText = (node: XmlNode | undefined): string =>
  node ? childrenOf(node, 't').map((t) => t.text).join('') + childrenOf(node, 'r').map((run) => childrenOf(run, 't').map((t) => t.text).join('')).join('') : '';

/** 0 for A, 27 for AB. */
function columnAt(ref: string): number {
  let at = 0;
  for (const letter of ref.replace(/[^A-Z]/gi, '').toUpperCase()) at = at * 26 + letter.charCodeAt(0) - 64;
  return at - 1;
}

function sheetRows(bytes: Uint8Array): { rows: { row: number; cells: unknown[] }[]; from1904: boolean } {
  let size = 0;
  const files = unzipSync(bytes, {
    filter: (file) => {
      if (!/^\/?xl\/(workbook\.xml|sharedStrings\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^/]+\.xml)$/i.test(file.name)) return false;
      size += file.originalSize;
      if (size > mostUnpacked) throw new FileTrouble('This Excel file is too big to import.');
      return true;
    },
  });
  const byName = new Map(Object.entries(files).map(([name, data]) => [name.replace(/^\//, '').toLowerCase(), data]));
  const part = (name: string) => {
    const data = byName.get(name.toLowerCase());
    return data ? parseXml(strFromU8(data)) : undefined;
  };
  const book = part('xl/workbook.xml');
  const sheets = childrenOf(childrenOf(book, 'sheets')[0], 'sheet');
  const sheet = sheets.find((item) => word(item.attributes.name) === 'sets') ?? sheets[0];
  if (!sheet) throw new Error('no sheet');
  const link = childrenOf(part('xl/_rels/workbook.xml.rels'), 'Relationship').find((item) => item.attributes.Id === sheet.attributes.id);
  const target = link?.attributes.Target ?? 'worksheets/sheet1.xml';
  const page = part(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
  if (!page) throw new Error('no sheet');
  const shared = childrenOf(part('xl/sharedStrings.xml'), 'si').map(allText);
  // Old Excel for Mac counted days from 1904.
  const from1904 = ['1', 'true'].includes(childrenOf(book, 'workbookPr')[0]?.attributes.date1904 ?? '');
  let last = 0;
  const rows = childrenOf(childrenOf(page, 'sheetData')[0], 'row').map((row) => {
    last = Number(row.attributes.r) || last + 1;
    const cells: unknown[] = [];
    let next = 0;
    for (const cell of childrenOf(row, 'c')) {
      const at = cell.attributes.r ? columnAt(cell.attributes.r) : next;
      next = at + 1;
      if (at < 0 || at > 200) continue;
      const value = childrenOf(cell, 'v')[0]?.text;
      const kind = cell.attributes.t;
      if (kind === 'inlineStr') cells[at] = allText(childrenOf(cell, 'is')[0]);
      else if (value === undefined || value === '') cells[at] = undefined;
      else if (kind === 's') cells[at] = shared[Number(value)];
      else if (kind === 'b') cells[at] = value === '1';
      else if (kind === 'str' || kind === 'e' || kind === 'd') cells[at] = value;
      else cells[at] = Number(value);
    }
    return { row: last, cells };
  });
  return { rows, from1904 };
}

const blank = (value: unknown) => value === undefined || (typeof value === 'string' && value.trim() === '');

export function readExcel(bytes: Uint8Array): FileWorkout[] {
  let sheet: ReturnType<typeof sheetRows>;
  try {
    sheet = sheetRows(bytes);
  } catch (problem) {
    if (problem instanceof FileTrouble) throw problem;
    throw new FileTrouble('This Excel file is damaged or locked with a password, and can’t be read.');
  }
  const filled = sheet.rows.filter(({ cells }) => cells.some((value) => !blank(value)));
  const titles = filled.shift();
  if (!titles) throw new FileTrouble('This Excel file is empty.');
  const place = new Map<Key, number>();
  titles.cells.forEach((title, at) => {
    const said = word(title);
    const column = columns.find((item) => word(item.title) === said || (item.also as readonly string[]).includes(said));
    if (column && !place.has(column.key)) place.set(column.key, at);
  });
  // A log of swims and cardio only needs its minutes (GYM-471).
  const missing = needed.filter((key) => !place.has(key) && !(place.has('minutes') && ['sets', 'reps', 'weight'].includes(key))).map((key) => columns.find((column) => column.key === key)!.title);
  if (missing.length > 0) throw new FileTrouble(`This Excel file can’t be imported. Its first row has no column for: ${missing.join(', ')}.`);

  const workouts = new Map<string, FileWorkout>();
  for (const { row, cells } of filled) {
    const get = (key: Key) => (place.has(key) ? cells[place.get(key)!] : undefined);
    const where = `Row ${row}`;
    const written = get('date');
    const date = sheet.from1904 && typeof written === 'number' ? written + 1462 : written;
    // Rows with the same date, start and finish are one workout.
    const key = JSON.stringify([get('exactFinish') ?? '', date ?? '', get('start') ?? '', get('finish') ?? '']);
    let workout = workouts.get(key);
    if (!workout) {
      workout = {
        where, name: get('workout'), date, start: get('start'), finish: get('finish'),
        exactStart: get('exactStart'), exactFinish: get('exactFinish'), stoppedEarly: get('stoppedEarly'), exercises: [],
      };
      workouts.set(key, workout);
    }
    if (blank(workout.name)) workout.name = get('workout');
    const [id, name, swappedOut] = [get('exerciseId'), get('exercise'), get('swappedOut')];
    const last: FileExercise | undefined = workout.exercises[workout.exercises.length - 1];
    let exercise = last && last.id === id && last.name === name && last.swappedOut === swappedOut ? last : undefined;
    if (!exercise) {
      exercise = { where, id, name, swappedOut, sets: [] };
      workout.exercises.push(exercise);
    }
    exercise.sets.push({ where, sets: get('sets'), weight: get('weight'), unit: get('unit'), reps: get('reps'), minutes: get('minutes'), half: get('half'), done: get('done') });
  }
  return [...workouts.values()];
}
