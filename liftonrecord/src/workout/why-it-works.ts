/**
 * "Why it works" data for the Exercise page (GYM-58.4, GYM-39.6): each exercise's short summary, the line on how
 * close the research is to the exact exercise, and its numbered sources in two lists, Studies and journals then
 * Articles and websites.
 *
 * The rows come from src/data/why-it-works.json, stand-in rows with the GYM-39.1 exercise_sources fields. They hold
 * only the checked sources already recorded for these exercises: the four demo exercises from GYM-58 (and the mockup),
 * and the ten batch 1 exercises from docs/exercises/<id>/research.md. Never add a source that is not in one of those
 * files. GYM-58.3 moves the rows into the database; this file then reads them from there.
 */

export type SourceKind = 'study' | 'website';

/** One row of exercise_sources (GYM-39.1). */
export type Source = {
  exercise: string;
  kind: SourceKind;
  title: string;
  /** Authors, or the site or body that published it. Empty when the record does not name the authors. */
  who: string;
  /** Null where the year is not known. */
  year: number | null;
  /** The journal, or the website. */
  where: string;
  link: string;
  /** One line on what it says about this exercise. */
  note: string;
  checked: string;
  status: 'checked';
};

type Summary = { exercise: string; summary: string; closeness: string; reviewed: boolean; checked: string; from: string };

export type NumberedSource = Source & { number: number };

export type WhyItWorksInfo = {
  summary: string;
  closeness: string;
  /** False until a physical therapist or kinesiologist has reviewed the summary (GYM-58.2). */
  reviewed: boolean;
  /** The day the sources were found and opened, YYYY-MM-DD. */
  checked: string;
  studies: NumberedSource[];
  websites: NumberedSource[];
};

let byExercise: Map<string, WhyItWorksInfo> | null = null;

function load(): Map<string, WhyItWorksInfo> {
  if (!byExercise) {
    const data = require('@/data/why-it-works.json') as { summaries: Summary[]; sources: Source[] };
    byExercise = new Map();
    for (const row of data.summaries) {
      const mine = data.sources.filter((source) => source.exercise === row.exercise);
      const studies = mine.filter((source) => source.kind === 'study');
      const websites = mine.filter((source) => source.kind === 'website');
      // One numbering for the whole section: the studies first, then the websites.
      byExercise.set(row.exercise, {
        summary: row.summary,
        closeness: row.closeness,
        reviewed: row.reviewed,
        checked: row.checked,
        studies: studies.map((source, i) => ({ ...source, number: i + 1 })),
        websites: websites.map((source, i) => ({ ...source, number: studies.length + i + 1 })),
      });
    }
  }
  return byExercise;
}

/** The Why it works section for one exercise, or undefined when no research is recorded for it yet. */
export function whyItWorksFor(exercise: string): WhyItWorksInfo | undefined {
  return load().get(exercise);
}

/** "Lehman, 2005 · Journal of Strength and Conditioning Research", leaving out what is not known. */
export function sourceLine(source: Source): string {
  const byWhen = [source.who, source.year === null ? '' : String(source.year)].filter(Boolean).join(', ');
  const where = source.where && source.where !== source.who ? source.where : '';
  return [byWhen, where].filter(Boolean).join(' · ');
}

/** The site a link opens, for example "pubmed.ncbi.nlm.nih.gov". */
export function linkHost(link: string): string {
  const match = /^https?:\/\/([^/?#]+)/i.exec(link);
  return match ? match[1].replace(/^www\./, '') : link;
}

/** "December 1, 2026" from "2026-12-01". */
export function checkedText(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  if (!year || !month || !date || month > 12) return day;
  return `${months[month - 1]} ${date}, ${year}`;
}
