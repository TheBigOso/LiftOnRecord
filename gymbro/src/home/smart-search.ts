/**
 * Smarter search (GYM-911): the matching and ranking behind the Home search box.
 * - Typos: a typed word of 4 to 6 letters may be one letter off (a swapped pair counts as one), 7 or more letters two
 *   off, so "benhc pres" finds Bench Press. Short words must match exactly, and the first letter must be right.
 *   Typo matches are used for a word only when it matches few exercises as typed (or nothing is found at all), and
 *   always come after exact matches.
 * - Gym shorthand: db, bb, kb, rdl, ohp, sldl and the like also find the words they stand for, and the other way round.
 * - Common lifts first: the top 50, then the top 250, then the rest, with stretches last, so "chest" opens on presses.
 * - Plurals: "curls" also finds every curl.
 * - Joined pairs ("push up" also gives "pushup", "bench press" gives "benchpress") are found only once the typed word
 *   is at least two letters longer than the first word, so "squatt" is a typo of "squat" and not the start of
 *   "squatthrust" (Squat Thrust), and "benchh" is not the start of "benchhip" (GYM-911 validation, F1).
 * Muscle groups still come first and still know their nicknames (pecs, lats, abs).
 *
 * Plain data in, no imports, so the unit test can run it without the app (src/home/smart-search.test.ts).
 */

/** Gym shorthand and the words it stands for. Typing either finds both. */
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
  fs: 'front squat',
  bss: 'bulgarian split squat',
  rfess: 'rear foot elevated split squat',
  ssb: 'safety squat bar',
  ghr: 'glute ham raise',
  ghd: 'glute ham',
  hspu: 'handstand push up',
  ttb: 'toes to bar',
  t2b: 'toes to bar',
  lpd: 'lat pulldown',
  sa: 'single arm',
  sl: 'single leg',
};

/** Everyday muscle nicknames so typing "pecs", "lats" or "abs" finds the muscle group (GYM-13, GYM-120). */
export const groupNicknames: Readonly<Record<string, string>> = {
  Chest: ' chest pecs pec pectorals',
  Back: ' back lats lat traps rhomboids',
  Shoulders: ' shoulders shoulder delts delt deltoids',
  Arms: ' arms arm biceps bicep bis triceps tricep tris forearms',
  Legs: ' legs leg quads quadriceps hamstrings hams calves',
  Glutes: ' glutes glute butt booty hips',
  Core: ' core abs ab obliques',
  Cardio: ' cardio',
  Stretching: ' stretching stretch',
};

export type SearchRow = {
  id: string;
  /** The name the app shows. */
  name: string;
  /** Other names (and the library name when the shown one differs). */
  aliases: readonly string[];
  /** The muscle group, e.g. "Chest". */
  group: string;
  /** Place among common lifts: 0 to 49 the top 50, 50 to 249 the top 250, -1 for the rest. */
  staple: number;
};

/**
 * The library as rows to search, from the app's data files: the stand-in index (id, library name, other names), the
 * muscle group of each exercise, and the top 50 and next 200 lists (their order is the place among common lifts, and
 * the next 200 list's reviewed name is the one shown, as GYM-242 set).
 */
export function libraryRows(
  entries: readonly (readonly [string, string, readonly string[]])[],
  groupOf: Readonly<Record<string, readonly [number, number]>>,
  groupNames: readonly string[],
  top50: readonly { slug: string }[],
  next200: readonly { slug: string; name: string }[]
): SearchRow[] {
  const staple = new Map<string, number>([...top50, ...next200].map((row, index) => [row.slug, index]));
  const reviewed = new Map(next200.map((row) => [row.slug, row.name]));
  return entries.map(([id, name, aliases]) => {
    const shown = reviewed.get(id) ?? name;
    return {
      id,
      name: shown,
      aliases: shown === name ? aliases : [name, ...aliases],
      group: groupOf[id] ? groupNames[groupOf[id][0]] : '',
      staple: staple.get(id) ?? -1,
    };
  });
}

export type SearchHit = { id: string; name: string };
export type SmartResults = { groups: string[]; exercises: SearchHit[]; total: number };

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/** Typo distance (optimal string alignment: insert, delete, change, or swap two neighbours), stopping above `max`. */
export function typoDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    rows.push(new Array(b.length + 1).fill(0));
    rows[i][0] = i;
  }
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let best = max + 1;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1);
      rows[i][j] = d;
      if (d < best) best = d;
    }
    if (best > max) return max + 1;
  }
  return rows[a.length][b.length];
}

/** How many typos a typed word may have: none under 4 letters, 1 for 4 to 6, 2 for 7 or more. */
export function typosAllowed(word: string): number {
  if (word.length < 4) return 0;
  return word.length < 7 ? 1 : 2;
}

/** A typed word matches a word of a name when it starts it. */
function startsWord(typed: string, word: string): boolean {
  return word.startsWith(typed);
}

/** A typed word matches with typos when the start of the word (one letter shorter, the same, or one longer) is close enough. */
export function typoMatch(typed: string, word: string): boolean {
  const max = typosAllowed(typed);
  if (max === 0 || typed[0] !== word[0]) return false;
  for (let k = typed.length - 1; k <= typed.length + 1; k++) {
    const part = k >= word.length ? word : word.slice(0, k);
    if (typoDistance(typed, part, max) <= max) return true;
    if (k >= word.length) break;
  }
  return false;
}

type Built = {
  rows: SearchRow[];
  /** Every word that can be searched, to the rows that have it (names, other names, shorthand spelled out, joined pairs). */
  postings: Map<string, number[]>;
  /** The same words, sorted, so the words a typed word starts are found by a binary search. */
  vocab: string[];
  /** Words of each row's shown name (with shorthand spelled out), for ranking. */
  nameWords: Set<string>[];
  /** The shown name in search words, e.g. "barbell bench press". */
  nameText: string[];
  /** The other names in search words, each after a "|", for phrase matches. */
  aliasText: string[];
  /** 0 top 50, 1 top 250, 2 the rest, 3 stretches. */
  tier: number[];
  /** Rows of each muscle group. */
  byGroup: Map<string, number[]>;
  /** Joined pairs that are not words of their own ("benchpress"), to the length of the first word of the pair. */
  joined: Map<string, number>;
};

/** Shorthand as a map, so a typed word like "constructor" is never mistaken for one. */
const shorthandMap = new Map(Object.entries(shorthand).map(([short, full]) => [short, words(full)]));

/**
 * Adds the search words of one name to `out` and returns the name in search words: its words, the words its shorthand
 * stands for ("RDL" also gives "romanian deadlift"), and joined pairs ("push up" also gives "pushup"). Typed shorthand
 * is spelled out when searching, so the other way round needs nothing here.
 */
function addTerms(text: string, out: Set<string>, pairs?: Map<string, number>, real?: Set<string>): string {
  const list = words(text);
  for (let i = 0; i < list.length; i++) {
    out.add(list[i]);
    real?.add(list[i]);
    const full = shorthandMap.get(list[i]);
    if (full) {
      for (const w of full) {
        out.add(w);
        real?.add(w);
      }
    }
    if (i + 1 < list.length) {
      out.add(list[i] + list[i + 1]);
      pairs?.set(list[i] + list[i + 1], list[i].length);
    }
  }
  return list.join(' ');
}

export function buildIndex(rows: readonly SearchRow[]): Built {
  const postings = new Map<string, number[]>();
  const nameWords: Set<string>[] = [];
  const nameText: string[] = [];
  const aliasText: string[] = [];
  const tier: number[] = [];
  const byGroup = new Map<string, number[]>();
  const joined = new Map<string, number>();
  const real = new Set<string>();
  rows.forEach((row, i) => {
    const names = new Set<string>();
    nameText.push(addTerms(row.name, names, joined, real));
    const all = new Set(names);
    let others = '';
    for (const text of row.aliases) others += ` | ${addTerms(text, all, joined, real)}`;
    aliasText.push(others);
    for (const w of all) {
      const list = postings.get(w);
      if (list) list.push(i);
      else postings.set(w, [i]);
    }
    nameWords.push(names);
    const stretch = row.group === 'Stretching' || all.has('stretch') || all.has('stretching');
    tier.push(stretch ? 3 : row.staple >= 0 && row.staple < 50 ? 0 : row.staple >= 0 ? 1 : 2);
    const g = byGroup.get(row.group);
    if (g) g.push(i);
    else byGroup.set(row.group, [i]);
  });
  // A joined pair that is also a word of its own ("pushup") is just a word.
  for (const w of real) joined.delete(w);
  return { rows: [...rows], postings, vocab: [...postings.keys()].sort(), nameWords, nameText, aliasText, tier, byGroup, joined };
}

/**
 * A joined pair ("benchhip") is reached by a typed word only when the typed word is at least two letters longer than
 * the pair's first word: "benchh" is a typo of "bench", but "benchpr" is the start of "benchpress". Real words always pass.
 */
function reachable(word: string, typedLength: number, joined: ReadonlyMap<string, number>): boolean {
  const first = joined.get(word);
  return first === undefined || typedLength >= first + 2;
}

/**
 * One typed word. `exact` holds the search words it starts: [0] as typed, then one set per word its shorthand stands for.
 * `typo` holds the words it reaches only with typos. `groups` are the muscle groups whose everyday words it starts
 * (or reaches with typos, in `typoGroups`).
 */
type Term = {
  typed: string;
  exact: Set<string>[];
  typo: Set<string> | null;
  groups: string[];
  typoGroups: string[];
  /** The last letter was typed twice ("squatt", "benchh") and the word without it is a word: likely a typo, not a start. */
  doubled: boolean;
};

/** Every search word that starts with `piece`, from the sorted list. */
function startingWith(piece: string, vocab: readonly string[], into: Set<string>): void {
  let lo = 0;
  let hi = vocab.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (vocab[mid] < piece) lo = mid + 1;
    else hi = mid;
  }
  for (let i = lo; i < vocab.length && vocab[i].startsWith(piece); i++) into.add(vocab[i]);
}

/** The words a typed word reaches only with typos, worked out the first time they are needed. */
function typoWords(term: Term, vocab: readonly string[], joined: ReadonlyMap<string, number>): Set<string> {
  if (!term.typo) {
    term.typo = new Set<string>();
    if (typosAllowed(term.typed) > 0) {
      // Only words with the same first letter can match, and they sit together in the sorted list.
      const first = term.typed[0];
      const from = new Set<string>();
      startingWith(first, vocab, from);
      for (const w of from) if (!w.startsWith(term.typed) && reachable(w, term.typed.length, joined) && typoMatch(term.typed, w)) term.typo.add(w);
    }
  }
  return term.typo;
}

/** The single form of a plural typed word ("curls" to "curl"); other words stay as they are. */
export function singular(word: string): string {
  return word.length >= 4 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

const groupLists = new Map<string, string[]>();
/** A muscle group's everyday words, split once. */
function groupList(text: string): string[] {
  let list = groupLists.get(text);
  if (!list) groupLists.set(text, (list = words(text)));
  return list;
}

/** True when `word` is a whole word of the library (a name or another name), not a joined pair. */
function isWord(word: string, built: Built): boolean {
  if (built.joined.has(word)) return false;
  const vocab = built.vocab;
  let lo = 0;
  let hi = vocab.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (vocab[mid] < word) lo = mid + 1;
    else hi = mid;
  }
  return vocab[lo] === word;
}

function termFor(typed: string, built: Built, groupWords: Readonly<Record<string, string>>): Term {
  const pieces = [typed, ...(shorthandMap.get(typed) ?? [])];
  // A plural also matches the single word: "curls" finds every curl.
  const single = singular(typed);
  const exact = pieces.map((piece, p) => {
    const set = new Set<string>();
    const start = p === 0 ? single : piece;
    startingWith(start, built.vocab, set);
    for (const w of set) if (!reachable(w, start.length, built.joined)) set.delete(w);
    return set;
  });
  const groups: string[] = [];
  const typoGroups: string[] = [];
  for (const [group, text] of Object.entries(groupWords)) {
    const list = groupList(text);
    if (list.some((w) => startsWord(typed, w))) groups.push(group);
    else if (list.some((w) => typoMatch(typed, w))) typoGroups.push(group);
  }
  // "squatt": a longer word starts with it ("squatting"), yet it is far more likely "squat" with one letter too many.
  const doubled = typed.length >= 5 && typed.endsWith(typed[typed.length - 1].repeat(2)) && !isWord(single, built) && isWord(typed.slice(0, -1), built);
  return { typed, exact, typo: null, groups, typoGroups, doubled };
}

/** How a row matched one typed word. */
const NONE = 0;
const TEXT = 1; // its name or another name, as typed or through shorthand
const GROUP = 2; // only through its muscle group's everyday words ("chest" reaches the bench press)
const TEXT_TYPO = 3;
const GROUP_TYPO = 4;

function termFlags(built: Built, term: Term, allowTypos: boolean): Uint8Array {
  const n = built.rows.length;
  const flags = new Uint8Array(n);
  for (const w of term.exact[0]) for (const i of built.postings.get(w) ?? []) flags[i] = TEXT;
  // Shorthand: a row matches when it has every word the shorthand stands for.
  if (term.exact.length > 1) {
    const parts = term.exact.slice(1);
    const counts = new Uint8Array(n);
    parts.forEach((set, p) => {
      for (const w of set) for (const i of built.postings.get(w) ?? []) if (counts[i] === p) counts[i] = p + 1;
    });
    for (let i = 0; i < n; i++) if (counts[i] === parts.length) flags[i] = TEXT;
  }
  for (const group of term.groups) for (const i of built.byGroup.get(group) ?? []) if (flags[i] === NONE) flags[i] = GROUP;
  if (allowTypos) {
    for (const w of typoWords(term, built.vocab, built.joined)) for (const i of built.postings.get(w) ?? []) if (flags[i] === NONE) flags[i] = TEXT_TYPO;
    for (const group of term.typoGroups) for (const i of built.byGroup.get(group) ?? []) if (flags[i] === NONE) flags[i] = GROUP_TYPO;
  }
  return flags;
}

function count(flags: Uint8Array): number {
  let c = 0;
  for (let i = 0; i < flags.length; i++) if (flags[i]) c++;
  return c;
}

/** Muscle groups for the typed words: by name, by nickname, or (when nothing else matches) with typos. */
export function matchGroups(typed: readonly string[], groups: readonly string[], groupWords: Readonly<Record<string, string>>): string[] {
  if (typed.length === 0) return [];
  const joined = typed.join(' ');
  const listOf = (group: string) => groupList(groupWords[group] ?? group);
  const exact = groups.filter(
    (group) => group.toLowerCase().includes(joined) || typed.every((word) => listOf(group).some((w) => startsWord(word, w)))
  );
  if (exact.length > 0) return exact;
  return groups.filter((group) => typed.every((word) => listOf(group).some((w) => typoMatch(word, w))));
}

/** A typed word uses typos only when it reaches fewer rows than this as typed (so "dumbell" still finds "dumbbell"). */
export const fewMatches = 10;

/**
 * `allow` leaves out the exercises it says no to (My gym: exercises that need kit the person turned off). The same
 * function (the same reference) must be passed while its answer does not change, so the last answer can be reused.
 */
export type Searcher = (raw: string, limit: number, allow?: (id: string) => boolean) => SmartResults;

/** Makes the search for a library: muscle groups first, then exercises, best first. Remembers the last answer. */
export function makeSearcher(rows: readonly SearchRow[], groups: readonly string[], groupWords: Readonly<Record<string, string>>): Searcher {
  let built: Built | null = null;
  let last: { raw: string; limit: number; allow?: (id: string) => boolean; result: SmartResults } | null = null;

  const run = (raw: string, limit: number, allow?: (id: string) => boolean): SmartResults => {
    const typed = words(raw);
    if (typed.length === 0) return { groups: [], exercises: [], total: 0 };
    if (!built) built = buildIndex(rows);
    const b = built;
    const terms = typed.map((t) => termFor(t, b, groupWords));

    const collect = (typosForAll: boolean) => {
      const perTerm = terms.map((term) => {
        const plain = termFlags(b, term, false);
        return typosForAll || term.doubled || count(plain) < fewMatches ? termFlags(b, term, true) : plain;
      });
      const found: number[] = [];
      for (let i = 0; i < b.rows.length; i++) if (perTerm.every((f) => f[i] !== NONE) && (!allow || allow(b.rows[i].id))) found.push(i);
      return { perTerm, found };
    };
    let { perTerm, found } = collect(false);
    // Nothing found: let every word use typos too.
    if (found.length === 0) ({ perTerm, found } = collect(true));

    const joined = typed.join(' ');
    const joinedSingle = typed.map(singular).join(' ');
    const key = (i: number): number[] => {
      const how = perTerm.map((f) => f[i]);
      // A doubled last letter counts as a typo even where a longer word starts with it, so the common lift wins.
      const typo = how.some((f, t) => f === TEXT_TYPO || f === GROUP_TYPO || (terms[t].doubled && f === TEXT)) ? 1 : 0;
      // The shown name is what was typed, or (for a top 50 lift) one of its other names: "deadlift" is Barbell
      // Deadlift's other name. A doubled last letter is read as the word without it, so "squatt" counts like "squat".
      const otherTypo = how.some((f, t) => (f === TEXT_TYPO || f === GROUP_TYPO) && !terms[t].doubled);
      const said = terms.map((term) => (term.doubled ? term.typed.slice(0, -1) : term.typed)).join(' ');
      const exactName = !otherTypo && (b.nameText[i] === said || (b.tier[i] === 0 && (b.aliasText[i].includes(` | ${said} |`) || b.aliasText[i].endsWith(` | ${said}`)))) ? 0 : 1;
      const group = b.rows[i].group;
      // A muscle word ("chest", "legs") on an exercise of another group is a weak match: "Barbell row to the chest".
      const otherGroup = terms.some((term, t) => {
        const named = how[t] === TEXT_TYPO ? term.typoGroups : term.groups;
        return named.length > 0 && !named.includes(group);
      });
      const names = b.nameWords[i];
      const inName = terms.every((term, t) => {
        if (how[t] === GROUP || how[t] === GROUP_TYPO) return false;
        if (how[t] === TEXT_TYPO) return [...names].some((w) => term.typo?.has(w));
        if ([...names].some((w) => term.exact[0].has(w))) return true;
        return term.exact.length > 1 && term.exact.slice(1).every((set) => [...names].some((w) => set.has(w)));
      });
      const groupOnly = how.some((f) => f === GROUP || f === GROUP_TYPO);
      const phrase = terms.length === 1 || b.aliasText[i].includes(` ${joined}`) || b.aliasText[i].includes(` ${joinedSingle}`);
      // 0 the name starts with what was typed, 1 the name has every word, 2 another name has it as typed,
      // 3 only the muscle group matches, 4 another name has the words apart, 5 a muscle word of another group.
      let rank: number;
      if (otherGroup) rank = 5;
      else if (inName) rank = b.nameText[i].startsWith(joined) ? 0 : 1;
      else if (groupOnly) rank = 3;
      else rank = phrase ? 2 : 4;
      // Weak matches (4 and 5) come after every strong one; inside each, common lifts first, stretches last.
      const weak = rank >= 4 ? 1 : 0;
      const staple = b.rows[i].staple >= 0 ? b.rows[i].staple : 9999;
      return [typo, exactName, weak, b.tier[i], rank, staple, b.rows[i].name.length];
    };
    const keyed = found.map((i) => ({ i, k: key(i) }));
    keyed.sort((x, y) => {
      for (let n = 0; n < x.k.length; n++) if (x.k[n] !== y.k[n]) return x.k[n] - y.k[n];
      return b.rows[x.i].name.localeCompare(b.rows[y.i].name);
    });
    const exercises = keyed.slice(0, limit).map(({ i }) => ({ id: b.rows[i].id, name: b.rows[i].name }));
    return { groups: matchGroups(typed, groups, groupWords), exercises, total: found.length };
  };

  return (raw, limit, allow) => {
    if (last && last.raw === raw && last.limit === limit && last.allow === allow) return last.result;
    const result = run(raw, limit, allow);
    last = { raw, limit, allow, result };
    return result;
  };
}

/** Builds the index ahead of the first search (the box calls it when it gets focus), so typing never waits. */
export function warm(searcher: Searcher): void {
  searcher('a', 1);
}
