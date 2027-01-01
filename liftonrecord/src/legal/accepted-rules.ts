/** The rules for asking about the terms (GYM-467), with no imports so the unit test can load them. */

export type Accepted = { version: number; at: string };
/** `new`: never agreed on this device. `changed`: agreed to an older version. */
export type TermsAnswer = 'accepted' | 'new' | 'changed';

/** Reads what the device kept. Anything that cannot be understood counts as never agreed, so the person is asked. */
export function readAccepted(text: string | undefined): Accepted | undefined {
  if (!text) return undefined;
  try {
    const kept = JSON.parse(text) as Partial<Accepted> | null;
    return kept && typeof kept.version === 'number' && typeof kept.at === 'string' ? { version: kept.version, at: kept.at } : undefined;
  } catch {
    return undefined;
  }
}

export function termsAnswer(accepted: Accepted | undefined, version: number): TermsAnswer {
  if (!accepted) return 'new';
  return accepted.version >= version ? 'accepted' : 'changed';
}
