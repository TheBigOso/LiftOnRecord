// The one rule for what an exercise may cite (GYM-365): a reference or a source is kept only when it links somewhere
// (literature, or a page a person can open; a full web address), and 'movement-reference' is only a placeholder that is never saved.
// Takes a meta or a module ({ exercise: {...} }) and returns a copy, so the caller's object can still be used.
const isLink = (url) => /^https?:\/\//.test(url || '');
const PLACEHOLDER = 'movement-reference';
module.exports = function cleanMeta(m) {
  if (!m || !m.exercise) return m;
  const e = { ...m.exercise };
  if (e.reference && !isLink(e.reference.url)) delete e.reference;
  if (e.sources) e.sources = e.sources.filter((s) => isLink(s.url) && s.id !== PLACEHOLDER);
  if (e.kinematics) e.kinematics = e.kinematics.map((k) => (k.sources ? { ...k, sources: k.sources.filter((id) => id !== PLACEHOLDER) } : k));
  return { ...m, exercise: e };
};
