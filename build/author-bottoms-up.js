// Bottoms-up: supine on a mat,
// legs long on the mat, arms by the sides palms down (planted hands). Tuck the knees toward the chest, extend the legs
// straight up to vertical, then curl the pelvis up off the mat so the feet press toward the ceiling (bottoms up), pause,
// roll the pelvis back down, bend the knees back in and extend the legs out to the mat. Bilateral. Lying base and
// planted hands from core-a; pelvis curl about a locked upper back and leg setters from b6-13 (as
// author-lying-flat-hip-raise.js).
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const B6 = require('./families/b6-13');
const F = require('./families/b7-35');
const meta = require('./meta/bottoms-up.json');

const B = C.lie({ kneeFlex: 0 });
const HC = C.handContacts();
const base = C.plantHands(B.pose, C.handTargets(B.pose, { abd: 12 }), HC);
const K = B6.curler(base);
const CURL = 30;
const straight = (deg, curl = 0, knee = 5) => B6.legsStraight(K.curl(curl), deg, { knee, dorsi: -8 });
const bent = (thigh, knee) => B6.legsBent(K.curl(0), thigh, knee, { dorsi: -15 });
const poses = {
  floor: base,
  t0: bent(12, 14), t1: bent(35, 45), t2: bent(60, 85), tuck: bent(80, 115), tuckHold: bent(82, 118),
  e1: bent(85, 70), vert: straight(90), lift: straight(91, CURL * 0.5), top: straight(92.5, CURL), topHold: straight(93, CURL * 1.03),
  low: straight(90, CURL * 0.1),
};
const keyframes = [[0, 'floor'], [0.6, 'floor'], [0.8, 't0'], [1.05, 't1'], [1.3, 't2'], [1.5, 'tuck'], [1.7, 'tuckHold'], [2.0, 'e1'], [2.4, 'vert'], [2.8, 'lift'], [3.2, 'top'], [3.6, 'topHold'], [4.1, 'lift'], [4.6, 'low'], [4.8, 'vert'],
  [5.2, 'e1'], [5.6, 'tuck'], [5.9, 't2'], [6.2, 't1'], [6.45, 't0'], [6.7, 'floor'], [7.3, 'floor']];
const ex = F.mod(meta, poses, F.kf(keyframes), HC);
F.setMeasure(ex, 'hipFlexion', 5, 4);
const pelvisLift = (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']);
const rep = C.scan(ex, { upperBack: K.upperBack, lift: pelvisLift });
const Wt = L.fk(poses.top, HC), Wk = L.fk(poses.tuck, HC);
F.setKin(ex, 'Knee tuck', 'Legs long on the mat', `Hips ${F.deg(poses.tuck.ch.hip_r.flex)}, knees ${F.deg(C.kneeOf(Wk, 'r'))}`);
F.setKin(ex, 'Legs vertical', 'From the tuck', `${F.deg(C.legFromFloor(L.fk(poses.vert, HC)))} from the floor, knees soft`);
F.setKin(ex, 'Pelvis lift', 'Pelvis resting', `${F.deg(CURL)} posterior tilt; buttocks ${r1(pelvisLift(Wt))} cm off the mat, upper back down (T6 moves ${r1(rep.upperBack[1])} cm)`);
F.setKin(ex, 'Tempo', 'Lie 0.6 s', 'Tuck 0.9 s, extend 0.7 s, lift 0.8 s, pause 0.4 s, lower 1.2 s, back out 1.9 s');
F.report('bottoms-up', ex, rep, [pelvisLift(Wt) < 4 && 'pelvis barely leaves the mat', rep.upperBack[1] > 0.3 && 'upper back moves']);
