// b7-12 package helpers.
//  - derive(baseId, id, over): build build/meta/<id>.json from an existing meta (the closest model exercise), replacing
//    the exercise fields given in `over` (shallow per field; `top` replaces top-level keys such as timeline / checks).
//    The movement reference block is rebuilt from the package list (url, title, productRef) with a listing note; the reference
//    source entry is rebuilt to match. Muscle shorthand 'x*' expands to x_r, x_l. Activation curves for muscles that are
//    no longer listed are dropped; muscleNotes likewise.
//  - one-sided helpers used by the unilateral authors.
const fs = require('fs');
const path = require('path');
const META = path.join(__dirname, '../meta');
const mus = (list = []) => list.flatMap((m) => (m.endsWith('*') ? [`${m.slice(0, -1)}_r`, `${m.slice(0, -1)}_l`] : [m]));
const LISTING = 'The page could not be read from this environment (proxy refused the host), so the title and product number come from the listing URL and the movement follows the exercise name and standard coaching.';

function derive(baseId, id, over = {}) {
  const base = JSON.parse(fs.readFileSync(path.join(META, `${baseId}.json`), 'utf8'));
  const m = JSON.parse(JSON.stringify(base));
  const e = m.exercise;
  e.id = id;
  const [url, kind] = [over.url, /animated-gifs/.test(over.url) ? 'Animated GIF' : 'Video'];
  const num = (url.match(/\/(\d+)-/) || [])[1];
  e.reference = { source: '', productRef: num, title: `${over.name} (male)`, url, listing: `${kind} (${LISTING})`, note: '' };
  const skip = new Set(['url', 'top', 'muscles', 'dropKin', 'kinNorm', 'cueText', 'addMistake', 'retime', 'labels', 'addKin']);
  for (const [k, v] of Object.entries(over)) if (!skip.has(k)) e[k] = v;
  if (over.dropKin) e.kinematics = e.kinematics.filter((k) => !over.dropKin.some((p) => k.measure.startsWith(p)));
  if (over.kinNorm) for (const k of e.kinematics) for (const [p, n] of Object.entries(over.kinNorm)) if (k.measure.startsWith(p)) { k.norm = n; k.sources = []; }
  if (over.cueText) for (const c of e.cues) if (over.cueText[c.id]) c.text = over.cueText[c.id];
  if (over.addKin) e.kinematics.splice(e.kinematics.length - 1, 0, over.addKin);
  if (over.addMistake) e.mistakes = e.mistakes.concat(over.addMistake);
  if (over.muscles) {
    const mm = {}; for (const [k, v] of Object.entries(over.muscles)) mm[k] = mus(v);
    e.muscles = mm;
  }
  const listed = new Set(Object.values(e.muscles).flat());
  if (e.muscleNotes) for (const k of Object.keys(e.muscleNotes)) if (!listed.has(k)) delete e.muscleNotes[k];
  if (e.muscleNotes) for (const k of listed) if (!e.muscleNotes[k] && over.noteFor) e.muscleNotes[k] = over.noteFor(k);
  // sources: replace the movement reference entry
  e.sources = (e.sources || []).filter((s) => s.id !== 'movement-reference');
  e.sources.unshift({ id: 'movement-reference', title: `${over.name}, ${kind.toLowerCase()} (movement reference only)`, url });
  for (const k of e.kinematics || []) k.sources = (k.sources || []).filter((s) => e.sources.some((x) => x.id === s));
  if (over.top) Object.assign(m, over.top);
  if (over.labels) for (const p of m.timeline.phases) if (over.labels[p.id]) p.label = over.labels[p.id];
  // retime: { phases: { id: [start, end] } } -> new phase bounds; activation and guide times map piecewise-linearly
  if (over.retime) {
    const ph = m.timeline.phases, oldB = [0], newB = [0];
    for (const p of ph) { const n = over.retime[p.id]; if (!n) throw new Error(`retime: no phase ${p.id}`); oldB.push(p.end); newB.push(n[1]); p.start = n[0]; p.end = n[1]; }
    const map = (t) => { for (let i = 1; i < oldB.length; i++) if (t <= oldB[i] + 1e-9) { const a = oldB[i - 1], b = oldB[i]; return +(newB[i - 1] + (newB[i] - newB[i - 1]) * (b > a ? (t - a) / (b - a) : 0)).toFixed(3); } return newB[newB.length - 1]; };
    m.timeline.duration = newB[newB.length - 1];
    for (const k of Object.keys(m.activation || {})) { const c = m.activation[k].map(([t, v]) => [map(t), v]); const clean = []; for (const q of c) { if (clean.length && q[0] <= clean[clean.length - 1][0]) continue; clean.push(q); } m.activation[k] = clean; }
    for (const g of m.guides || []) { if (g.from != null) g.from = map(g.from); if (g.to != null) g.to = map(g.to); }
  }
  if (m.activation) {
    for (const k of Object.keys(m.activation)) if (!listed.has(k) && k !== 'core') delete m.activation[k];
    if (over.addActivation) Object.assign(m.activation, over.addActivation);
    // listed muscles without a curve: the first target's curve, scaled by class (illustrative, like the rest)
    const ref = m.activation[(e.muscles.target || []).find((x) => m.activation[x])];
    if (ref) for (const [cls, f] of [['target', 0.9], ['synergist', 0.55], ['stabilizer', 0.3]]) for (const x of e.muscles[cls] || []) if (!m.activation[x]) m.activation[x] = scaleCurve(ref, f);
  }
  delete e.addActivation; delete e.noteFor;
  if (m.activation && !listed.has('core') && m.activation.core && !(e.muscles.stabilizer || []).includes('core')) delete m.activation.core;
  fs.writeFileSync(path.join(META, `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
// copy activation curve of one muscle to another id (for unilateral variants)
function scaleCurve(c, f) { return c.map(([t, v]) => [t, +(v * f).toFixed(2)]); }

module.exports = { derive, mus, scaleCurve, LISTING };
