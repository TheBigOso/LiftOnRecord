// Batch 8 package b8-58 helpers.
//  - fromMeta(srcId, spec): meta for a new exercise built from the meta of a close existing exercise (build/meta/<srcId>.json):
//    identity and reference from spec (url -> productRef, catalog-only listing note), exercise fields replaced by those
//    in spec.ex, cues replaced by phase id (spec.cues), kinematics norms by measure (spec.kin: [[measure, norm]] replaces
//    the list), timeline phases by spec.phases ([[id, label, end, breath]] keeps cue ids in order). Writes
//    build/meta/<id>.json and returns it.
const fs = require('fs');
const path = require('path');
const { clone } = require('../lib');

const LISTING = 'Catalog entry only (the page not read; blocked by the proxy). Movement from the exercise name and standard coaching.';
function fromMeta(srcId, s) {
  const m = clone(JSON.parse(fs.readFileSync(path.join(__dirname, `../meta/${srcId}.json`), 'utf8')));
  const e = m.exercise, num = (s.url.match(/\/(\d+)-/) || [])[1] || '';
  e.id = s.id; e.name = s.name; e.aliases = s.aliases || [];
  e.reference = { source: '', productRef: num, title: s.name, url: s.url, listing: LISTING, note: '' };
  Object.assign(e, s.ex || {});
  const gv = e.sources.find((x) => x.id === 'movement-reference');
  if (gv) { gv.title = `${s.name}, video (movement reference)`; gv.url = s.url; } else e.sources.unshift({ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url });
  if (s.phases) {
    const D0 = m.timeline.duration;
    let t0 = 0;
    m.timeline.phases = s.phases.map(([id, label, end, breath], i) => { const p = { id, label, start: t0, end, breath: breath || 'natural', cue: `c${i + 1}` }; t0 = end; return p; });
    m.timeline.duration = t0;
    // activation curves keep their shape, stretched to the new duration
    for (const k of Object.keys(m.activation)) m.activation[k] = m.activation[k].map(([t, v]) => [+(t * t0 / D0).toFixed(2), v]);
  }
  if (s.cues) e.cues = m.timeline.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p.id, text: s.cues[i] }));
  if (s.kin) e.kinematics = s.kin.map(([measure, norm, src]) => ({ measure, setup: '', peak: '', norm, sources: src || [] }));
  if (s.mistakes) e.mistakes = s.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (s.activation) m.activation = s.activation;
  if (s.camera) m.camera.default = s.camera;
  if (s.guides) m.guides = s.guides;
  if (s.checks) m.checks = Object.assign({ floorTolerance: 0.5 }, s.checks);
  if (s.props) m.props = s.props;
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes('§')) throw new Error('section symbol in meta');
  fs.writeFileSync(path.join(__dirname, `../meta/${s.id}.json`), txt);
  return m;
}
module.exports = { fromMeta, LISTING };
