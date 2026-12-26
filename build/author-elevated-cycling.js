// Elevated Cycling.
// Elbows on the mat just behind the
// shoulders, forearms flat toward the feet (planted arm contacts), trunk raised; both legs off the mat. Pedal: the right
// knee pulls in as the left leg pushes out long and low, then switch, in smooth circles. Pelvis and trunk still.
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/elevated-cycling.json');

const IN = { thigh: 72, knee: 105, dorsi: -20, abd: 2 }, OUT = { thigh: 24, knee: 6, dorsi: -25, abd: 0 };
const UPM = { thigh: 58, knee: 45, dorsi: -22, abd: 1 }, DNM = { thigh: 36, knee: 80, dorsi: -22, abd: 1 };
const S = F.proppedForearms({ legs: { r: IN, l: OUT } });
const base = S.pose, contacts = S.contacts;
const legs = (r, l) => F.setLegSpec(F.setLegSpec(base, 'r', r), 'l', l);
const poses = { A: legs(IN, OUT), AB: legs(UPM, DNM), B: legs(OUT, IN), BA: legs(DNM, UPM), lvl: legs({ thigh: 40, knee: 50, dorsi: -22, abd: 1 }, { thigh: 40, knee: 50, dorsi: -22, abd: 1 }) };
const keyframes = F.byPhases(meta, 'lvl', [['set', 'lvl'], ['r1', 'A', 'BA'], ['l1', 'B', 'AB'], ['r2', 'A', 'BA'], ['l2', 'B', 'AB'], ['rest', 'lvl']]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
F.hipMeasure(ex, 4, 4);
const B16 = require('./families/b6-16');
const rep = C.scan(ex, { heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'foot_l', 'calf_l']), gap: (W) => B16.legGap(W), elbow: (W) => Math.min(W.elbow_r.p[1], W.elbow_l.p[1]) });
const Wa = L.fk(poses.A, contacts), set = F.setKin(ex), d = F.deg;
set('Trunk', 'Propped on the forearms', `${d(C.trunkFromFloor(Wa))} from the floor, elbows under the shoulders`);
set('Hip flexion', `Knee in: ${d(poses.A.ch.hip_r.flex)}`, `Leg out: ${d(poses.B.ch.hip_r.flex)} (${d(C.legFromFloor(L.fk(poses.B, contacts), 'r'))} from the floor)`);
set('Knees', `${d(C.kneeOf(Wa, 'r'))} in`, `${d(C.kneeOf(Wa, 'l'))} out`);
set('Tempo', 'Set 0.5 s', 'About 0.55 s per leg');
F.finish('Elevated Cycling', ex, rep, [rep.heel[0] < 1 && 'foot touches the mat', rep.gap[0] < -1 && 'legs pass through each other']);
console.log('  trunk', S.trunk.toFixed(1));
