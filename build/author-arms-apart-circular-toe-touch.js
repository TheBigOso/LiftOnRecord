// Arms Apart Circular Toe Touch.
// Supine with the straight legs up over the hips and the arms out to the sides on
// the mat. Curl the head and shoulders off the mat while the arms sweep up in a wide arc to reach toward the toes, then
// lower and open the arms back out along the same arc. Pelvis and legs still. Body from the b7-39 supine helpers.
const L = require('./lib');
const { V, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/arms-apart-circular-toe-touch.json');

const UP = { deg: 88, knee: 4, dorsi: -10, abd: 0 };
const toToes = (p) => { const W = L.fk(p), t = F.ptOn(W, 'knee_r', 'ankle_r', 0.55); return F.armsTo(p, [t[0] - 9, t[1], 9], [t[0] - 9, t[1], -9], { guess: [90, 90, 0], flex: 4 }); };
const K = {
  rest: { pitch: 0, leg: UP, arms: (p) => F.armsDir(p, [0.05, -0.2, 1], { guess: [80, 90, 0] }) },
  arc1: { pitch: 0, curl: { t12: 6, t6: 8 }, neck: 18, leg: UP, arms: (p) => F.armsDir(p, [0.1, 0.55, 0.85], { guess: [80, 90, 0] }) },
  arc2: { pitch: 0, curl: { l5: 1, t12: 13, t6: 13 }, neck: 26, leg: UP, arms: (p) => F.armsDir(p, [0.45, 0.85, 0.3], { guess: [90, 100, 0] }) },
  touch: { pitch: 0, curl: { l5: 2, t12: 20, t6: 17 }, neck: 30, leg: UP, arms: toToes },
  touchHold: { pitch: 0, curl: { l5: 2.5, t12: 21, t6: 17.5 }, neck: 30, leg: UP, arms: toToes },
};
const poses = {};
for (const [n, k] of Object.entries(K)) poses[n] = F.body(k);
for (const n in poses) poses[n].root = clone(poses.rest.root); // pelvis still
const keyframes = F.byPhases(meta, 'rest', [['rest', 'rest'], ['up', 'touch', 'arc1', 'arc2'], ['touch', 'touchHold'], ['down', 'rest', 'arc2', 'arc1'], ['reset', 'rest']]);
const ex = C.buildModule(meta, poses, keyframes, []);
F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { upper: (W) => C.upperFromFloor(W), arms: (W) => C.minOf(W, ['hand_r', 'forearm_r', 'upperarm_r']) });
const Wt = L.fk(poses.touchHold), Wr = L.fk(poses.rest), set = F.setKin(ex), d = F.deg;
set('Trunk lift', 'Head and shoulders on the mat', `Upper trunk ${d(C.upperFromFloor(Wt))} from the floor (shoulder blades ${Math.round(C.bottomOf(Wt, 'chest'))} cm up)`);
set('Legs', `${d(C.legFromFloor(Wr, 'r'))} from the floor`, 'Unchanged');
set('Arms', 'Out to the sides on the mat', `Fingertips ${Math.round(V.len(V.sub(Wt.handtip_r.p, Wt.ankle_r.p)))} cm from the ankles`);
set('Tempo', 'Rest 0.6 s', '1.0 s up, 0.4 s touch, 1.2 s down, 0.6 s rest');
F.finish('Arms Apart Circular Toe Touch', ex, rep, [rep.arms[0] < -0.3 && 'arms through the mat']);
