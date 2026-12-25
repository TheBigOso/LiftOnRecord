// Batch 8 package b8-15 (barbell presses, jerks, shrugs, squats, hip thrusts): shared helpers for the b8-15 authors.
// Nothing new in the engines: each author clones the closest existing author and swaps the meta.
//  - derive(spec): b7-36-meta.js derive (meta from the closest existing module's meta, names / reference / cues rewritten)
//  - meta(spec): b7-17.js meta (compact spec -> build/meta/<id>.json, sources copied by id from the library)
//  - fit(ex, name, pad): checks.measure band around the loop peak (as verify computes it)
//  - headProbe: least clearance of the bar shaft from the head / jaw / nose / neck (BB.sweep probe)
// The outside reference is a movement reference only: the pages could not be read here (the proxy refuses the site).
const { derive } = require('./b7-36-meta');
const M17 = require('./b7-17');
const EQ = require('./equip');
const BB = require('./barbell');

const gv = (n, slug) => '';
const headProbe = (W, pz, t, o) => {
  const g = EQ.barGeometry(EQ.barAt(W, BB.GRIP)); let hd = 1e9;
  for (const [a, b, r] of g.caps.slice(0, 1)) for (const id of ['head', 'jaw', 'nose', 'neck']) { const c = EQ.segmentClear(W, a, b, r, { skip: new RegExp(`^(?!${id}$)`) }); hd = Math.min(hd, c.d); }
  if (hd < (o.head ?? 1e9)) { o.head = hd; o.headAt = +t.toFixed(2); }
};
const T_ = (meta) => Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]]));
module.exports = { derive, meta: M17.meta, fit: M17.fit, fail: M17.fail, gv, headProbe, T_ };
