/**
 * Search that forgives typos (GYM-911, issue 911): "benhc pres" finds Barbell Bench Press. Plain functions with no app
 * imports, so the node unit test (forgiving.test.ts) can run them over the whole library.
 * - Typos: a typed word of 4 to 6 letters may be one letter off (two swapped letters count as one), 7 or more two. The
 *   first letter must be right, and only the closest words count. They are used for a word only when it finds few
 *   exercises as typed, or when nothing is found at all, and always rank after what was found as typed.
 * - Gym shorthand, both ways: "rdl" finds every Romanian deadlift, and "romanian deadlift" one named only RDL.
 * - "curls" also finds a curl, and "pushup" a push-up.
 */

/** Gym shorthand and the words it stands for. */
export const shorthand: Readonly<Record<string, string>> = {
  db: 'dumbbell',
  bb: 'barbell',
  kb: 'kettlebell',
  bw: 'bodyweight',
  rdl: 'romanian deadlift',
  sldl: 'stiff leg deadlift',
  dl: 'deadlift',
  ohp: 'overhead press',
  bp: 'bench press',
  cgbp: 'close grip bench press',
  bss: 'bulgarian split squat',
  rfess: 'rear foot elevated split squat',
  ssb: 'safety squat bar',
  ghr: 'glute ham raise',
  hspu: 'handstand push up',
  ttb: 'toes to bar',
  t2b: 'toes to bar',
  lpd: 'lat pulldown',
};

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

const spelledOut = new Map(Object.entries(shorthand).map(([short, full]) => [short, words(full)]));

/** Insert, delete, change or swap two neighbours, each counts as one. Stops above `max`. */
export function typoDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let above = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(above[j] + 1, row[j - 1] + 1, above[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1);
      row.push(d);
      if (d < best) best = d;
    }
    if (best > max) return max + 1;
    before = above;
    above = row;
  }
  return above[b.length];
}

export function typosAllowed(word: string): number {
  return word.length < 4 ? 0 : word.length < 7 ? 1 : 2;
}

/** How many typos `typed` is away from the start of `word`, so a word still being typed counts too. Above the allowed ones: none. */
export function typosTo(typed: string, word: string): number {
  const max = typosAllowed(typed);
  let best = max + 1;
  for (let length = typed.length - 1; length <= typed.length + 1; length++) {
    best = Math.min(best, typoDistance(typed, word.slice(0, length), max));
    if (length >= word.length) break;
  }
  return best;
}

/**
 * The text an exercise is found by, as " word word word": its name and its other names, with shorthand spelled out.
 * A name of two words or more also gives its neighbours as one, after a "+": "push up" is found by "pushup".
 */
export function searchText(names: readonly string[]): string {
  const all = new Set<string>();
  const pairs = new Set<string>();
  for (const name of names) {
    const list = words(name);
    list.forEach((word, index) => {
      all.add(word);
      for (const full of spelledOut.get(word) ?? []) all.add(full);
      if (index > 0 && list[index - 1].length > 1) pairs.add(`+${list[index - 1]}${word}`);
    });
  }
  return ` ${[...all, ...pairs].join(' ')} `;
}

/** One typed word and everything that counts as it. */
type Term = { typed: string; single: string; full?: string[]; close: string[]; wrong?: boolean };

function asTyped(text: string, { typed, single, full }: Term): boolean {
  if (text.includes(` ${typed}`)) return true;
  if (single && text.includes(` ${single} `)) return true;
  if (text.includes(` +${typed} `) || (single && text.includes(` +${single} `))) return true;
  return full !== undefined && full.every((word) => text.includes(` ${word}`));
}

/** Also with a typo, or two words typed as one and not finished yet ("benchpr"). Only without a typo: "squatt" is no "squat thrust". */
function withTypos(text: string, term: Term): boolean {
  if (asTyped(text, term)) return true;
  return term.close.length > 0 ? term.close.some((word) => text.includes(` ${word} `)) : term.typed.length >= 5 && text.includes(` +${term.typed}`);
}

/** A typed word uses typos when it finds fewer exercises than this as typed, so "dumbell" still finds every dumbbell. */
export const fewMatches = 10;
/** Some nicknames are misspelled themselves ("Dumbell"). A word of 7 letters or more, this many times rarer than one
 * a single typo away, is a typo too. Not shorter ones: "shin" and "step" are words of their own,
 * unless the last letter is there twice, as in "squatt", which is no word. */
const rarer = 50;

/** 0 found in the name, 1 in another name, 2 and 3 the same with a typo, -1 not found. Lower is better. */
export type Found = -1 | 0 | 1 | 2 | 3;

/** A search over `texts` (from searchText). It gives a finder for typed words: the text of the name, and of all names. */
export function makeSearch(texts: readonly string[]): (typed: string) => (name: string, all: string) => Found {
  let byLetter: Map<string, Map<string, number>> | null = null;
  /** The library's words by first letter, and how many exercises have each, made when the first word with a typo comes. */
  const wordsOn = (letter: string): Map<string, number> => {
    if (!byLetter) {
      byLetter = new Map();
      for (const text of texts) {
        for (const word of text.split(' ')) {
          if (word.length < 3 || word[0] === '+') continue;
          const list = byLetter.get(word[0]);
          if (list) list.set(word, (list.get(word) ?? 0) + 1);
          else byLetter.set(word[0], new Map([[word, 1]]));
        }
      }
    }
    return byLetter.get(letter) ?? new Map();
  };
  const closeTo = (typed: string): string[] => {
    let best = typosAllowed(typed);
    if (best === 0) return [];
    let close: string[] = [];
    for (const word of wordsOn(typed[0]).keys()) {
      if (word.startsWith(typed)) continue;
      const typos = typosTo(typed, word);
      if (typos > best) continue;
      if (typos < best) close = [];
      best = typos;
      close.push(word);
    }
    return close;
  };
  /** How many exercises a word finds as typed, counted no further than needed. */
  const count = (term: Term) => {
    let found = 0;
    for (const text of texts) if (asTyped(text, term) && ++found >= fewMatches * 10) break;
    return found;
  };
  return (typed) => {
    const terms: Term[] = words(typed).map((word) => ({ typed: word, single: word.length >= 4 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : '', full: spelledOut.get(word), close: [] }));
    for (const term of terms) {
      const found = count(term);
      if (found < fewMatches) term.close = closeTo(term.typed);
      if ((term.typed.length >= 7 || (/(.)\1$/.test(term.typed) && !wordsOn(term.typed[0]).has(term.typed))) && found > 0 && found < fewMatches * 10) {
        const common = closeTo(term.typed).filter((word) => wordsOn(word[0]).get(word)! >= found * rarer && typosTo(term.typed, word) === 1);
        if (common.length > 0) Object.assign(term, { close: common, wrong: true });
      }
    }
    if (!texts.some((text) => terms.every((term) => withTypos(text, term)))) {
      for (const term of terms) if (term.close.length === 0) term.close = closeTo(term.typed);
    }
    return (name, all) => {
      if (terms.every((term) => !term.wrong && asTyped(all, term))) return terms.every((term) => asTyped(name, term)) ? 0 : 1;
      if (!terms.every((term) => withTypos(all, term))) return -1;
      return terms.every((term) => withTypos(name, term)) ? 2 : 3;
    };
  };
}
