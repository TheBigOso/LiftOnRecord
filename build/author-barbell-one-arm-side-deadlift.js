// Barbell One Arm Side Deadlift:
// a barbell suitcase deadlift. Standing tall, feet hip width (planted), a barbell lying along the right side held at its
// middle (balance point) in the right hand, neutral grip, the bar fore-aft and level; the left arm hangs free. The hips push
// back and the knees bend with a flat back, shoulders level, until the 45 cm plates touch the floor (the bottom is solved
// on the plates' lowest point), then the lifter stands up with hips and shoulders rising together. Unilateral load, right
// side authored. Built on the dumbbell deadlift author's balanced hinge (b3-back.js hinge, hangToLegs 'side') with the
// one-hand barbell helpers (b5-bbhinge.js bar1MinY / sweep1).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const X = require('./families/b5-bbhinge');
const H = require('./families/hips');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-one-arm-side-deadlift.json');
const F = makeFamily({ toe: 8, half: 10 });
const DSZ = { length: 30, diameter: 6 }, KG = 30, PLATE_D = 45;
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const KNEE_TOP = 5, KNEE_B = 100;
const arms = (p) => { const q = B.hangToLegs(p, F, { mode: 'side', size: DSZ, clear: 4 }); delete q.__handle; B.mirrorArm(q); q.ch.sc_l = clone(q.ch.sc_r); return q; };
const hinge = (pitch, knee, g) => B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }, sc: { protract: r1(4 * g), elevate: r1(-2 - 4 * g) }, size: DSZ, kg: KG, midfoot: 5, arms });
const low = (W) => X.bar1MinY(W, { plateD: PLATE_D });
let pa = -10, pb = -70;
for (let i = 0; i < 22; i++) { const pm = (pa + pb) / 2, r = hinge(pm, KNEE_B, 1); if (low(r.W) > 0.1) pa = pm; else pb = pm; }
const PITCH_B = r1((pa + pb) / 2);
const at = (f) => { const gp = 1 - Math.pow(1 - f, 1.6), gk = Math.pow(f, 1.15); return hinge(PITCH_B * gp, KNEE_TOP + (KNEE_B - KNEE_TOP) * gk, f).pose; };
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`d${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'd0' }, ...X.eased('d', FS, ph.lower[0], ph.lower[1]), { t: ph.bottom[1], pose: `d${N}` }, ...X.eased('d', FS, ph.lift[0], ph.lift[1], true), { t: D, pose: 'd0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [X.barbell1Prop({ plateD: PLATE_D })];
let tilt = 0;
const sw = X.sweep1(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W) => { const b = X.bar1At(W); tilt = Math.max(tilt, Math.abs(Math.asin(Math.max(-1, Math.min(1, b.ax[1])))) * 180 / Math.PI); } });
const Wt = L.fk(poses.d0, F.contacts), Wb = L.fk(poses[`d${N}`], F.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', d(B.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(B.kneeOf(Wb, 'r'))} with the plates on the floor`);
set('Hip flexion', 'setup', d(poses.d0.ch.hip_r.flex)); set('Hip flexion', 'peak', `${d(poses[`d${N}`].ch.hip_r.flex)} (joint channel)`);
set('Trunk inclination', 'setup', d(B.trunkLean(Wt))); set('Trunk inclination', 'peak', `${d(B.trunkLean(Wb))} from vertical, no side bend`);
const pk = M.fitMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pitch ${PITCH_B} knee ${r1(pk)} hip ${poses[`d${N}`].ch.hip_r.flex} plates low ${r1(low(Wb))} tilt ${r1(tilt)}\n  sweep ${JSON.stringify(sw)}`);
K.fail(meta.exercise.id, [[sw.slide <= 0.05 && sw.drift <= 0.05, 'feet move'], [sw.barFloor >= -0.15, 'plates through the floor'], [sw.barBody >= -0.3, `bar through the body ${JSON.stringify(sw.barBodyAt)}`], [tilt <= 8, `bar tilts ${tilt}`], [poses[`d${N}`].ch.hip_r.flex <= 139, 'hip limit']]);
