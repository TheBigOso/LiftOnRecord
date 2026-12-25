/**
 * Stand-in for Claude's drafted ticket (GYM-77 function 2). The real draft comes from the server
 * function that relays the chat to Claude (GYM-43.3); the app never holds a Claude key.
 * Until then this makes a plain draft from the message itself, so the flow can be tried.
 */

export type Draft = {
  title: string;
  /** For example "3 (Quality loop)". */
  layer: string;
  /** What it changes, in plain words. Edit first copies it into "What should happen?" (GYM-184). */
  description: string;
  /** Bug, Change or New idea. Edit first copies it into the form (Ryan, 2026-12-07). */
  kind: 'Bug' | 'Change' | 'New idea';
};

const layers: { words: RegExp; layer: string }[] = [
  { words: /\b(friend|social|leaderboard|coach|challenge|share)/i, layer: '4 (Social and AI)' },
  { words: /\b(workout|set|rep|stat|weight|log)/i, layer: '2 (Train and track)' },
  { words: /\b(exercise|animation|video|search|muscle|group)/i, layer: '1 (Browse and play)' },
  { words: /\b(sign|login|password|account|menu|frame)/i, layer: '0 (Foundation)' },
];

const titleLength = 60;

function titleFrom(message: string): string {
  const firstLine = message.split(/\r?\n/).find((line) => line.trim() !== '') ?? message;
  const sentence = firstLine.trim().split(/[.!?]+(?:\s|$)/)[0].trim() || firstLine.trim();
  const capital = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  if (capital.length <= titleLength) return capital;
  const cut = capital.slice(0, titleLength);
  const space = cut.lastIndexOf(' ');
  return `${(space > 20 ? cut.slice(0, space) : cut).trim()}...`;
}

export function draftFor(message: string): Draft {
  const text = message.trim();
  const layer = layers.find((entry) => entry.words.test(text))?.layer ?? '3 (Quality loop)';
  const kind = /\b(bug|broken|crash|wrong|error|fails?|doesn'?t work|stuck)\b/i.test(text)
    ? 'Bug'
    : /\b(add|new|idea|would be nice|could we|feature)\b/i.test(text)
      ? 'New idea'
      : 'Change';
  return { title: titleFrom(text), layer, description: text, kind };
}
