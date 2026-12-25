// Batch 8, package b8-21: meta generator helpers. Each new meta starts from the closest existing module's meta (same
// rig/timeline/check structure), then the exercise identity, reference, cues, mistakes and any changed timeline are
// replaced. movement reference pages are used only as a movement reference (the site is not readable here).
const fs = require('fs');
const path = require('path');
const META = path.join(__dirname, '..', 'meta');
const clone = (o) => JSON.parse(JSON.stringify(o));
const load = (id) => JSON.parse(fs.readFileSync(path.join(META, `${id}.json`), 'utf8'));
const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';

// piecewise-linear time map [[old, new], ...] (sorted); applied to phases, activation, guides and duration
function remap(m, pts) {
  const f = (t) => {
    if (t <= pts[0][0]) return +(t + pts[0][1] - pts[0][0]).toFixed(3);
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a0, b0] = pts[i - 1], [a1, b1] = pts[i]; return +(b0 + (b1 - b0) * (t - a0) / (a1 - a0)).toFixed(3); }
    const [a, b] = pts[pts.length - 1]; return +(t + b - a).toFixed(3);
  };
  const tl = m.timeline; tl.duration = f(tl.duration);
  for (const p of tl.phases) { p.start = f(p.start); p.end = f(p.end); }
  for (const k of Object.keys(m.activation || {})) m.activation[k] = m.activation[k].map(([t, v]) => [f(t), v]);
  for (const g of m.guides || []) { if (g.from != null) g.from = f(g.from); if (g.to != null) g.to = f(g.to); }
  return f;
}

// mk(modelId, { id, name, aliases, url, bodyPart, cues:{phase:text}, mistakes:[[m,f]], edit(m) })
function mk(model, o) {
  const m = clone(load(model)), e = m.exercise;
  const num = (o.url.match(/\/(\d+)-/) || [])[1] || '';
  e.id = o.id; e.name = o.name; e.aliases = o.aliases;
  e.reference = { source: '', productRef: num, title: o.name, url: o.url, listing: 'Page not readable here (proxy blocked); movement taken from the exercise name and standard coaching', note: NOTE };
  if (o.bodyPart) e.bodyPart = o.bodyPart;
  if (o.secondary) e.secondaryBodyParts = o.secondary;
  if (o.equipment) e.equipment = o.equipment;
  for (const k of ['difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide']) if (o[k]) e[k] = o[k];
  if (o.remap) remap(m, o.remap);
  if (o.phases) { // [id, label, start, end, breath] replaces the timeline phases; cues rebuilt below
    m.timeline.phases = o.phases.map((p, i) => ({ id: p[0], label: p[1], start: p[2], end: p[3], breath: p[4], cue: `c${i + 1}` }));
    m.timeline.duration = o.phases[o.phases.length - 1][3];
  }
  if (o.cues) {
    const ph = m.timeline.phases;
    e.cues = ph.map((p, i) => ({ id: `c${i + 1}`, phase: p.id, text: o.cues[p.id] || o.cues[i] || e.cues[i]?.text || '' }));
    ph.forEach((p, i) => { p.cue = `c${i + 1}`; });
  }
  if (o.mistakes) e.mistakes = o.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (o.breathing) e.breathing = o.breathing;
  // source list: replace the model's movement reference source with this one
  e.sources = (e.sources || []).filter((s) => s.id !== 'movement-reference');
  e.sources.unshift({ id: 'movement-reference', title: `${o.name}, video (movement reference)`, url: o.url });
  if (o.edit) o.edit(m, e);
  fs.writeFileSync(path.join(META, `${o.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n');
  return m;
}
// rename muscles (activation, muscle lists, notes): map {old: new}
module.exports = { mk, load, clone, remap, NOTE };
