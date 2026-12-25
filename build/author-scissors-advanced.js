// Scissors (advanced):
// supine, arms by the sides palms
// down (planted hands), legs straight up to vertical. Curl the pelvis up off the mat (posterior tilt about a locked upper
// back) and hold it there while the straight legs scissor: one leg reaches over toward the face as the other lowers
// toward the floor, then they switch, three times; roll the pelvis down and lower the legs. Bilateral, alternating.
// Lying base and planted hands from core-a; pelvis curl from b6-13 curler (as author-lying-flat-hip-raise.js); each leg
// set by FK to a world angle (core-a setLeg).
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const B6 = require('./families/b6-13');
const F = require('./families/b7-35');
const meta = require('./meta/scissors-advanced.json');

const B = C.lie({ kneeFlex: 0 });
const HC = C.handContacts();
const base = C.plantHands(B.pose, C.handTargets(B.pose, { abd: 12 }), HC);
const K = B6.curler(base);
const CURL = 34, SPLIT = 32;
const legs = (curl, r, l) => { let p = K.curl(curl); p = C.setLeg(p, 'r', { deg: r, knee: 3, dorsi: -25, abd: -1 }); p = C.setLeg(p, 'l', { deg: l, knee: 3, dorsi: -25, abd: -1 }); return p; };
const V0 = 92;
const poses = {
  floor: base,
  up1: legs(0, 45, 45), vert: legs(0, 90, 90),
  lift1: legs(CURL * 0.5, V0, V0), lift: legs(CURL, V0 + 2, V0 + 2),
  sR: legs(CURL, V0 + SPLIT, V0 - SPLIT), sRp: legs(CURL, V0 + SPLIT + 4, V0 - SPLIT - 4),
  sL: legs(CURL, V0 - SPLIT, V0 + SPLIT), sLp: legs(CURL, V0 - SPLIT - 4, V0 + SPLIT + 4),
};
const keyframes = [[0, 'floor'], [0.6, 'floor'], [1.1, 'up1'], [1.6, 'vert'], [2.1, 'lift1'], [2.6, 'lift']];
let t = 2.6;
for (let i = 0; i < 3; i++) { keyframes.push([t + 0.5, 'sR'], [t + 0.75, 'sRp'], [t + 1.1, 'lift'], [t + 1.6, 'sL'], [t + 1.85, 'sLp'], [t + 2.2, 'lift']); t += 2.2; }
keyframes.push([t + 0.5, 'lift1'], [t + 1.0, 'vert'], [t + 1.6, 'up1'], [t + 2.2, 'floor'], [t + 2.6, 'floor']);
const ex = F.mod(meta, poses, F.kf(keyframes), HC);
F.setMeasure(ex, 'hipFlexion', 4, 4);
const pelvisLift = (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']);
const rep = C.scan(ex, { upperBack: K.upperBack, lift: pelvisLift, feet: (W) => C.minOf(W, ['foot_r', 'foot_l']) });
const Wl = L.fk(poses.lift, HC), Ws = L.fk(poses.sRp, HC);
F.setKin(ex, 'Pelvis lift', 'Pelvis resting, legs vertical', `${F.deg(CURL)} posterior tilt held; buttocks ${r1(pelvisLift(Wl))} cm off the mat (T6 moves ${r1(rep.upperBack[1])} cm)`);
F.setKin(ex, 'Leg split', 'Legs together, vertical', `${F.deg(C.legFromFloor(Ws, 'r') - C.legFromFloor(Ws, 'l'))} between the legs: one over the face, one toward the floor`);
F.setKin(ex, 'Hands', 'Palms down by the sides', 'Unchanged (planted)');
F.setKin(ex, 'Tempo', 'Lie 0.6 s, legs up 1 s, hips up 1 s', 'About 1.1 s per scissor with a small pulse, three each way');
F.report('scissors-advanced', ex, rep, [pelvisLift(Wl) < 4 && 'pelvis barely off the mat', rep.upperBack[1] > 0.3 && 'upper back moves']);
