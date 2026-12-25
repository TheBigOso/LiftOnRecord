// Batch 8 package b8-56 helpers. Re-exports the b7-09 capture / meta tools (run a source author with L.write intercepted,
// derive build/meta/<id>.json from the closest existing meta) and adds:
//   both(...ids)          muscle shorthand: 'x' -> x_r, x_l ('core' stays)
//   gate(id, list)        print the failures and set the exit code
//   retime(ex, map)       move keyframe times through a piecewise-linear map [[t0, t1], ...] (old -> new)
//   lift(ex, dy)          move every pose (root and IK targets) up by dy cm
// Nothing in the shared families is changed.
const L = require('../lib');
const { V, r1, clone } = L;
const K9 = require('./b7-09');

const both = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));
function gate(id, list) { const bad = list.filter(Boolean); for (const b of bad) console.error(`FAIL ${id}: ${b}`); if (bad.length) process.exitCode = 1; return bad; }
function lift(ex, dy) { for (const p of Object.values(ex.poses)) { p.root.pos[1] = +(p.root.pos[1] + dy).toFixed(3); for (const k of Object.values(p.ik || {})) if (k.target) k.target[1] = +(k.target[1] + dy).toFixed(3); } return ex; }
function retime(ex, map) {
  const f = (t) => { for (let i = 1; i < map.length; i++) { const [a0, b0] = map[i - 1], [a1, b1] = map[i]; if (t <= a1 + 1e-9) return b0 + ((t - a0) / (a1 - a0)) * (b1 - b0); } return map[map.length - 1][1]; };
  for (const k of ex.keyframes) k.t = +f(k.t).toFixed(3);
  return ex;
}
// meta(spec): g3-meta write with the movement reference block from the package list (url + name); phases are
// [id, label, start, end, breath, effort, cue]; sources by id from the metas already in the repo.
const GM = require('./g3-meta');
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';
function meta(spec) {
  const num = (spec.url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({ ref: [num, spec.url, spec.name, false], sources: [] }, spec);
  s.safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, spec.safety || {});
  if (!s.safety.cautions.includes(STOP)) s.safety.cautions.unshift(STOP);
  const m = GM.build(s);

  if (spec.props) m.props = spec.props;
  require('fs').writeFileSync(require('path').join(__dirname, '../meta', `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
// keyframes from [phaseId, fraction, pose] triples on the meta phase table
function kfAt(meta, list) {
  const ph = (id) => { const p = meta.timeline.phases.find((x) => x.id === id); if (!p) throw new Error(`no phase ${id}`); return p; };
  return list.map(([id, f, pose]) => { const p = ph(id); return { t: +(p.start + (p.end - p.start) * f).toFixed(3), pose }; });
}
module.exports = Object.assign({}, K9, { both, gate, lift, retime, meta, kfAt, STOP, GM });

/* ---------------- standing lean-back rows on a door (fixed holds) ---------------- */
// gear-g3-bars leanRow (style 'fixed', standing lean as the door frame curl): the hands stay on fixed holds at the top-key
// hand point Ht (neutral grip, thumbs up), the body straight from the heels and turning about them; elbows travel back
// past the ribs. opt: { alphaT, HU, HN, HZ (hand point from the shoulder at the top: along the trunk, out of the chest, z),
// elbowZ: elbow wish outward at the top, reachFlex, ankle }. Returns the leanRow result plus the loop sweep.
function doorRow(meta, o) {
  const X = require('./gear-g3-bars');
  const EQ = require('./equip');
  const res = X.leanRow(meta, {
    style: 'fixed', body: { ankle: -(o.ankle ?? 15) }, alphaT: o.alphaT, reachFlex: o.reachFlex ?? 10, FS: Array.from({ length: o.nKeys ?? 29 }, (_, i) => +(i / ((o.nKeys ?? 29) - 1)).toFixed(3)),
    topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, o.HU), V.add(V.scale(n, o.HN), [0, 0, o.HZ - W.shoulder_r.p[2]]))),
    sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
    arm: (f, W, ub, nb, S) => ({ thumb: ub, palm: [0, 0, -1], elbow: V.add(S, V.add(V.scale(ub, -16 * f), V.add(V.scale(nb, -8 * f + 10 * (1 - f)), [0, 0, 6 + (o.elbowZ ?? 4) * f]))), wElbow: 0.3 * f }),
  });
  const Ht = res.Ht;
  res.fails = res.fails.filter((f) => !/hands slide/.test(f));
  res.sweep = X.sweep(res.ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { for (const s of ['r', 'l']) res.lp.hand2 = Math.max(res.lp.hand2 || 0, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]]))); } });
  if (res.sweep.slide > 0.05) res.fails.push(`planted contacts slide ${res.sweep.slide}`);
  if (res.lp.hand2 > 1.0) res.fails.push(`hands off the holds ${r1(res.lp.hand2)} cm`);
  res.boxClear = (props, skip = /^(hand|thumb|forearm)_/) => { let c0 = { d: 1e9 }; for (const [i, W] of res.Ws.entries()) for (const b of props) { if (b.kind !== 'box') continue; const c = X.boxClear(W, b, skip, 10); if (c.d < c0.d) c0 = { ...c, d: r1(c.d), box: b.id, t: r1((i / 120) * res.D) }; } return c0; };
  res.elbowDeg = X.elbowDeg; res.report = X.report;
  return res;
}
module.exports.doorRow = doorRow;
