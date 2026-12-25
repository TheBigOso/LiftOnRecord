// Resistance Band Pullapart (Supination at 90 Degrees):
// standing tall (planted leg contacts), a band held in both hands in front of the chest, arms straight forward at
// shoulder height (90 degrees of flexion), palms UP (supinated), hands about shoulder width. The straight arms sweep out to
// the sides at shoulder height until the band reaches the chest, palms staying up, then return. Body, wrist and elbow
// paths are the authored band pull-apart (src/exercises/band-pull-apart.json, overhand); each arm pose is re-solved for
// the same wrist and elbow points with the palm facing up (b8-35 rePalm), left arm mirrored. Bilateral.
const L = require('./lib');
const { clone } = L;
const F = require('./families/b3-shoulders');
const Z = require('./families/b8-35');
const meta = require('./meta/resistance-band-pullapart-supination-at-90-degrees.json');
const src = require('../src/exercises/band-pull-apart.json');

const contacts = clone(src.contacts), poses = {}, err = {};
let g = { plane: 84, elev: 87, axial: 70, flex: 5, pron: -60 };
for (const name of ['start', 'a25', 'a50', 'a75', 'a90', 'end', 'endHold']) {
  if (!src.poses[name]) continue;
  const r = Z.rePalm(src.poses[name], contacts, [0, 1, 0], g);
  poses[name] = r.pose; err[name] = r.err.wrist; g = F.armGuess(r.pose);
}
for (const n of Object.keys(src.poses)) if (!poses[n]) throw new Error(`pose ${n} not re-solved`);
const W0 = L.fk(poses.start, contacts), WN = L.fk(poses.end, contacts);
const gap = (W) => L.r1(L.V.len(L.V.sub(W.wrist_r.p, W.wrist_l.p)));
Z.finish(meta, contacts, poses, clone(src.keyframes), clone(src.props), {
  ctx: { W0, WN, err },
  text: { Hands: [`${gap(W0)} cm apart in front of the chest, palms up`, `${gap(WN)} cm apart, out at the sides, palms up`] },
});
