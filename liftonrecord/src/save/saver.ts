/**
 * Writes the loop to the device and knows whether that worked (GYM-459). Without React Native, so it can be unit tested
 * (saver.test.ts); saved-loop.ts wires it to the real store.
 *
 * A write that fails is tried again every `retryMs` with what the app holds by then, until one works: a full phone may get
 * room while the app is open, and until then the sets are only in memory.
 */

/** ok: everything is on the device. full: no room. failing: another reason. unread: the saved copy could not be opened. */
export type SaveStatus = 'ok' | 'full' | 'failing' | 'unread';

/** `text` is what is written. `same` is equal for two copies with nothing changed between them. */
export type Copy = { text: string; same: string };

export function isFull(problem: unknown): boolean {
  return /database or disk is full|Error code 13\b|ENOSPC|no space left|quota/i.test(`${(problem as Error)?.name} ${(problem as Error)?.message}`);
}

export function createSaver({
  put,
  copy,
  shorter,
  onStatus,
  retryMs = 5000,
}: {
  put: (text: string) => Promise<void>;
  copy: () => Copy;
  /** Browsers only: a copy with fewer finished workouts, for their storage limit. A phone never drops old workouts to save new ones. */
  shorter?: () => string;
  onStatus: (status: SaveStatus) => void;
  retryMs?: number;
}) {
  let last = '';
  let writing: Promise<void> = Promise.resolve();
  let timer: ReturnType<typeof setTimeout> | null = null;

  async function write(): Promise<void> {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    const { text, same } = copy();
    if (same !== last) {
      try {
        await put(text);
        last = same;
      } catch (problem) {
        try {
          if (!shorter) throw problem;
          await put(shorter());
          console.warn('The workout history saved on this device was shortened: the device would not hold all of it.', problem);
        } catch (second) {
          console.warn('The loop could not be saved on this device.', second);
          onStatus(isFull(second) ? 'full' : 'failing');
          if (timer === null) timer = setTimeout(() => void save(), retryMs);
          return;
        }
      }
    }
    onStatus('ok');
  }

  /** Writes what the app holds now, after any write under way. */
  function save(): Promise<void> {
    writing = writing.then(write);
    return writing;
  }

  /**
   * Writes a copy with something added to it, and only when that worked lets the app have it with `then` (GYM-430). A
   * write that fails changes nothing: not the copy on the device, not what is on the screen, and nothing is shortened.
   */
  function addFirst(added: () => Copy, then: () => void): Promise<SaveStatus> {
    const turn = writing.then(async (): Promise<SaveStatus> => {
      const { text, same } = added();
      try {
        await put(text);
      } catch (problem) {
        return isFull(problem) ? 'full' : 'failing';
      }
      last = same;
      then();
      return 'ok';
    });
    writing = turn.then(() => undefined, () => undefined);
    return turn;
  }

  return {
    save,
    addFirst,
    /** What was just read from the device: not written straight back. */
    known: (same: string) => {
      last = same;
    },
  };
}
