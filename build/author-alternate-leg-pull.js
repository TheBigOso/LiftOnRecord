// Alternate Leg Pull.
// Seated on a mat, leaning back on the hands (planted
// behind, fingers forward), both straight legs hovering just off the floor. Bend the right knee and pull it in toward the
// chest while the left leg stays long, push it back out, then the left. Trunk, pelvis and hands still. Seated base from
// b7-39 seatedHands (b7-39 body + core-a planted hands).
const L = require('./lib');
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/alternate-leg-pull.json');

const TRUNK = 33;
const S = F.seatedHands({ trunk: TRUNK, wide: 16 });
const base = S.pose, HC = S.HC;
const LONG = { heel: 4, knee: 4, dorsi: -25, abd: -2 };
const PULL = (f) => ({ thigh: 10 + 62 * f, knee: 4 + 118 * f, dorsi: -25, abd: 2 });
const legs = (r, l) => F.setLegSpec(F.setLegSpec(base, 'r', r), 'l', l);
const poses = { set: legs(LONG, LONG), midR: legs(PULL(0.5), LONG), pullR: legs(PULL(1), LONG), holdR: legs(PULL(1.03), LONG) };
for (const n of ['midR', 'pullR', 'holdR']) poses[n.replace('R', 'L')] = F.mirrorPose(poses[n]);
const keyframes = F.byPhases(meta, 'set', [['set', 'set'], ['pullR', 'pullR', 'midR'], ['holdR', 'holdR'], ['extR', 'set', 'midR'], ['pullL', 'pullL', 'midL'], ['holdL', 'holdL'], ['extL', 'set', 'midL'], ['rest', 'set']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const pk = F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'foot_l', 'calf_l']), knee: (W) => C.kneeOf(W, 'r') });
const Ws = L.fk(poses.set, HC), Wp = L.fk(poses.holdR, HC), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Ws))} from the floor, on the hands`, 'Unchanged');
set('Hip flexion', d(poses.set.ch.hip_r.flex), `${d(pk)}, knee ${d(C.kneeOf(Wp, 'r'))} (knee toward the chest)`);
set('Long leg', `Heels ${Math.round(rep.heel[0])} cm above the mat`, 'Hovering');
set('Tempo', 'Set 0.6 s', '0.6 s pull, 0.2 s hold, 0.6 s extend per leg');
F.finish('Alternate Leg Pull', ex, rep, [rep.heel[0] < 0.5 && 'heel touches the floor']);
