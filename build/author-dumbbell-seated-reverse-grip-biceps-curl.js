// Dumbbell Seated Reverse Grip Biceps Curl:
// sitting tall on the end of a flat bench, feet flat, a dumbbell in each hand hanging beside the bench with an
// overhand grip (palms facing back). Both arms curl together, knuckles leading and elbows by the sides; short pause, slow
// lower. Bilateral. The seated curl path is the authored module's (src/exercises/seated-dumbbell-curl.json, built by
// author-seated-dumbbell-curl.js); every pose is turned palms down (as the lowering half of
// author-dumbbell-seated-zottman-curl.js).
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/b3-curls');
const H = require('./families/b7-15');
const m = require('./meta/dumbbell-seated-reverse-grip-biceps-curl.json');
const base = require('../src/exercises/seated-dumbbell-curl.json');
const TURN = +(process.env.TURN ?? 165);
const poses = {};
for (const [k, p] of Object.entries(base.poses)) { const q = clone(p); for (const s of ['r', 'l']) { const w = q.ch[`wrist_${s}`]; w.pron = r1(w.pron + TURN + (k === 'c0' ? 0 : 0)); w.flex = r1(w.flex * 0.3); } poses[k] = q; }
const ex = H.assemble(m, { contacts: clone(base.contacts), poses, keyframes: clone(base.keyframes), props: clone(base.props) });
const bench = base.props.find((x) => x.kind === 'bench');
const rep = C.loopCheck(ex, { benchBox: { center: bench.center, size: bench.size }, skip: ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'buttock_r', 'buttock_l', 'shank_r', 'shank_l', 'calf_r', 'calf_l'] });
const Wb = L.fk(poses.c0, ex.contacts), Wt = L.fk(poses.squeeze, ex.contacts);
H.kin(ex, {
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arms straight)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`],
  'Forearm rotation': [`${poses.c0.ch.wrist_r.pron}° (pronated: palm facing back)`, `${poses.squeeze.ch.wrist_r.pron}° (pronated: knuckles up)`],
  'Upper arm': [`≈${Math.round(C.upperArmFromTrunk(Wb, 'r'))}° from the trunk line`, `≈${Math.round(C.upperArmFromTrunk(Wt, 'r'))}° at the top (elbows by the sides)`],
  Tempo: ['Arms straight 0.6 s', '1.2 s up, 0.3 s pause, 2.4 s down, 0.9 s at the bottom'],
});
H.finish(ex, m, { pad: 3, extra: rep, fails: rep.body.d < -0.3 || rep.dbFloor < 0 || (rep.bench != null && rep.bench < 0) ? ['dumbbell clearance'] : [] });
