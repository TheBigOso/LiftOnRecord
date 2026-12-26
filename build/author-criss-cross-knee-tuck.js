// Criss Cross Knee Tuck.
// Seated, leaning back on the hands (planted behind,
// fingers forward), straight legs hovering with the right ankle crossed over the left. Pull both knees in to the chest,
// push the legs back out and cross the left ankle over the right; tuck again and finish with the right over the left.
// Trunk, pelvis and hands still. Seated base from b7-39 seatedHands, as author-alternate-leg-pull.js.
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/criss-cross-knee-tuck.json');

const S = F.seatedHands({ trunk: 33, wide: 16 });
const base = S.pose, HC = S.HC;
const over = { heel: 15, knee: 3, dorsi: -25, abd: -7 }, under = { heel: 4, knee: 3, dorsi: -25, abd: -6 };
const TUCK = (f) => ({ thigh: 12 + 60 * f, knee: 3 + 117 * f, dorsi: -25, abd: 3 });
const legs = (r, l) => F.setLegSpec(F.setLegSpec(base, 'r', r), 'l', l);
const poses = { crossR: legs(over, under), mid: legs(TUCK(0.5), TUCK(0.5)), tuck: legs(TUCK(1), TUCK(1)), tuckH: legs(TUCK(1.03), TUCK(1.03)), open: legs({ heel: 7, knee: 3, dorsi: -25, abd: 3 }, { heel: 7, knee: 3, dorsi: -25, abd: 3 }) };
poses.crossL = F.mirrorPose(poses.crossR);
const keyframes = F.byPhases(meta, 'crossR', [['set', 'crossR'], ['tuck1', 'tuck', 'mid'], ['hold1', 'tuckH'], ['ext1', 'crossL', 'mid', 'open'], ['tuck2', 'tuck', 'mid'], ['hold2', 'tuckH'], ['ext2', 'crossR', 'mid', 'open'], ['rest', 'crossR']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const pk = F.hipMeasure(ex, 4, 4);
const ankGap = (W) => V.len(V.sub(W.ankle_r.p, W.ankle_l.p));
const B16 = require('./families/b6-16');
const rep = C.scan(ex, { heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'foot_l', 'calf_l']), ankles: ankGap, gap: (W) => B16.legGap(W) });
const Wc = L.fk(poses.crossR, HC), Wt = L.fk(poses.tuckH, HC), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Wc))} from the floor, on the hands`, 'Unchanged');
set('Hip flexion', d(poses.crossR.ch.hip_r.flex), `${d(pk)}, knees ${d(C.kneeOf(Wt, 'r'))} at the tuck`);
set('Legs', `Straight, right ankle over the left (ankles ${Math.round(ankGap(Wc))} cm apart, right ${Math.round(Wc.ankle_r.p[1] - Wc.ankle_l.p[1])} cm higher)`, 'Crossing switches each extension');
set('Tempo', 'Set 0.6 s', '0.6 s tuck, 0.2 s squeeze, 0.7 s extend and cross');
F.finish('Criss Cross Knee Tuck', ex, rep, [rep.heel[0] < 0.5 && 'heel touches the floor', rep.gap[0] < -1 && `legs pass through each other (${rep.gap[0]} cm)`]);
