// Side Lying Legs Lift: lying on
// the left side on a mat, head resting on the outstretched left arm, right hand on the mat in front of the chest (planted
// contact), hips stacked, legs long and together. Squeeze the legs together and lift both off the mat as one unit (the
// bottom leg's inner thigh and the top leg's outer hip do the work), pause, lower slowly. The pelvis stays stacked and
// still. Authored lying on the left side (right leg on top); the player mirrors it. Side-lying base and leg solve of
// author-side-lying-scissors.js.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b6-20');
const P = require('./families/b8-64');
const ID = 'side-lying-legs-lift';
const meta = P.derive('side-lying-scissors', ID, {
  url: '', name: 'Side Lying Legs Lift',
  aliases: ['Side-lying double leg lift', 'Side-lying double leg raise', 'Lateral double leg lift'],
  laterality: 'Unilateral (lying on one side; both legs lift together)', difficulty: 'Intermediate', mechanics: 'Compound (hip abduction of the top leg with hip adduction of the bottom leg, lateral trunk stabilization)', plane: 'Frontal',
  muscles: { target: ['glute_med_r', 'adductors_l', 'obliques_l'], synergist: ['glute_max_r', 'hip_flexors_r', 'hip_flexors_l'], stabilizer: ['obliques_r', 'core', 'quads_r', 'quads_l'] },
  cueText: { c1: 'Lie on your left side, head on the outstretched left arm, right hand on the mat in front of the chest, hips stacked, legs long and together.', c2: 'Squeeze the legs together and lift both off the mat as one unit.', c3: 'Pause at the top, legs straight and together, toes pointing forward.', c4: 'Keep the hips stacked; do not roll back or forward.', c5: 'Lower both legs slowly to the mat.' },
  labels: { lift: 'Lift both legs', scissor: 'Hold the legs up', lower: 'Lower', reset: 'Rest' },
  mistakes: [{ id: 'm1', mistake: 'Legs coming apart', fix: 'Squeeze the inner thighs together the whole time.' }, { id: 'm2', mistake: 'Rolling the hips back', fix: 'Keep the hips stacked and the toes pointing forward.' }, { id: 'm3', mistake: 'Swinging the legs up', fix: 'Lift and lower slowly.' }, { id: 'm4', mistake: 'Legs drifting forward of the body', fix: 'Keep them in line with the trunk.' }],
  kinNorm: { 'Leg lift': 'Both legs together, about 10-20 cm off the mat at the ankles (clinical opinion)', Scissor: 'Legs held together (clinical opinion)', Tempo: 'About 1 s up, 1 s hold, 1.5 s down (clinical opinion)' },
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Hip or groin pain: lift less high.'], modify: ['A folded towel under the waist or the head for comfort.'], regressions: ['Side-lying top-leg raise.', 'Side-lying hip adduction.'], progressions: ['Longer holds.', 'Light ankle weights.'] },
  noteFor: (k) => (k === 'obliques_l' ? 'The lower-side obliques bend the trunk sideways to help lift both legs (clinical opinion).' : 'Helps steady the legs and pelvis (clinical opinion).'),
});
const ROT = { yaw: -90, roll: -90 };
const zero = () => ({ rot: 0, flex: 0, latFlex: 0 });
function body() {
  return { root: { pos: [0, 20, 0], rot: { ...ROT } }, ch: {
    spine_l5: zero(), spine_t12: zero(), spine_t6: zero(), neck_c7: { rot: 0, flex: 4, latFlex: -12 }, head_c1: { rot: 0, flex: 4, latFlex: -10 },
    sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 0, elevate: 12 },
    shoulder_l: { plane: 80, elev: 168, axial: 0 }, elbow_l: { flex: 12 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
    shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
    hip_l: { flex: 4, abd: 0, rot: 0 }, knee_l: { flex: 4 }, ankle_l: { dorsi: -20 },
    hip_r: { flex: 0, abd: 0, rot: 0 }, knee_r: { flex: 2 }, ankle_r: { dorsi: -20 } } };
}
// Waist sags to the mat; pelvis, bottom shoulder and bottom leg rest on the mat (as the hip abduction author)
const base = L.solvePose(body(), ['root.pos.1', 'ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.hip_l.abd', 'ch.hip_l.flex'], [
  (W) => [(H.bottomOf(W, 'pelvis') - 0.6) * 3, H.bottomOf(W, 'deltoid_l') * 3, (H.bottomOf(W, 'thigh_l') - 0.4) * 2, Math.min(0, H.bottomOf(W, 'thigh_l') - 0.1) * 8, (H.bottomOf(W, 'shank_l') - 0.6) * 2, Math.min(0, H.bottomOf(W, 'foot_l')) * 4,
    ...['ribcage', 'chest', 'abdomen', 'buttock_l', 'upperarm_l', 'hand_l', 'forearm_l'].map((id) => Math.min(0, H.bottomOf(W, id)) * 4)],
  L.obj.reg('ch.spine_l5.latFlex', 0, 0.05), L.obj.reg('ch.spine_t12.latFlex', 0, 0.05), L.obj.reg('ch.spine_t6.latFlex', 0, 0.05), L.obj.reg('ch.hip_l.flex', 4, 0.1)], { iters: 400 }).pose;
const Wb = L.fk(base);
const HAND_R = [r1(Wb.spine_t12.p[0] + 6), 2.7, r1(Wb.shoulder_r.p[2] + 2)];
const contacts = [H.handC('r', [-0.3, 1, 0.6])];
const lowL = (W) => Math.min(H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'shank_l'), H.bottomOf(W, 'calf_l'));
// Legs: bottom-leg lift (cm, solved on the left hip adduction), top leg `gap` cm (ankle to ankle) above it, hip flexions
function legsAt({ lift, gap, flexR, flexL }) {
  let p = clone(base);
  p.ch.hip_l = { flex: r1(base.ch.hip_l.flex + flexL), abd: base.ch.hip_l.abd, rot: 0 };
  p.ch.hip_r = { flex: r1(flexR), abd: 0, rot: 0 };
  if (lift > 0) { let a = -25, b = base.ch.hip_l.abd; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; p.ch.hip_l.abd = m; if (lowL(L.fk(p)) > lift) a = m; else b = m; } p.ch.hip_l.abd = r1((a + b) / 2); }
  let a = -25, b = 30; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; p.ch.hip_r.abd = m; const W = L.fk(p); if (W.ankle_r.p[1] - W.ankle_l.p[1] > gap) b = m; else a = m; } p.ch.hip_r.abd = r1((a + b) / 2);
  p.ik = { arm_r: { target: HAND_R.slice(), weight: 1 } };
  p = H.fitArm(p, 'r', contacts[0], HAND_R, [{ shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: -60, dev: 0 } }]); delete p.__cost;
  return p;
}
const LIFT = +(process.env.LIFT || 14), GAP = 8.5;
const poses = {
  rest: legsAt({ lift: 0, gap: 7.5, flexR: 0, flexL: 0 }),
  l50: legsAt({ lift: LIFT * 0.5, gap: GAP, flexR: 1, flexL: 0 }),
  top: legsAt({ lift: LIFT, gap: GAP, flexR: 2, flexL: 0 }),
  topH: legsAt({ lift: LIFT + 0.6, gap: GAP, flexR: 2, flexL: 0 }),
};
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
// one lift per 2.9 s, twice per loop
meta.timeline.duration = 5.8;
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.4, pose: 'rest' }, { t: 0.8, pose: 'l50' }, { t: 1.2, pose: 'top' }, { t: 2.0, pose: 'topH' }, { t: 2.6, pose: 'l50' }, { t: 3.2, pose: 'rest' }, { t: 3.6, pose: 'l50' }, { t: 4.0, pose: 'top' }, { t: 4.6, pose: 'topH' }, { t: 5.2, pose: 'l50' }, { t: 5.8, pose: 'rest' }];
Object.assign(T.setup, { start: 0, end: 0.4 }); Object.assign(T.lift, { start: 0.4, end: 1.2 }); Object.assign(T.scissor, { start: 1.2, end: 2.0 }); Object.assign(T.lower, { start: 2.0, end: 3.2 }); Object.assign(T.reset, { start: 3.2, end: 5.8 });
meta.timeline.phases.find((p) => p.id === 'reset').label = 'Rest, then repeat';
for (const k of Object.keys(meta.activation)) { const c = meta.activation[k]; const pk = Math.max(...c.map((x) => x[1])), lo = c[0][1]; meta.activation[k] = [[0, lo], [0.4, lo], [1.2, pk], [2.0, pk], [3.2, lo], [4.0, pk], [4.6, pk], [5.8, lo]]; }
require('fs').writeFileSync(require('path').join(__dirname, 'meta', `${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = H.module_(meta, contacts, poses, keyframes);
const pk = Math.max(...Object.values(poses).map((p) => Math.max(p.ch.hip_r.flex, p.ch.hip_l.flex)));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk) - 3, max: Math.ceil(pk) + 3 };

const lifted = (p) => p.ch.hip_l.abd < base.ch.hip_l.abd - 5;   // probes only while the legs are up
const rep = F.report(ex, { gap: (W, p) => (lifted(p) ? F.legGap(W).d : 99), lowL: (W, p) => (lifted(p) ? lowL(W) : 99) });
const Wl = L.fk(poses.top, contacts);
F.setKin(ex, 'Leg lift', 'Legs stacked on the mat', `Bottom leg ${Math.round(lowL(Wl))} cm off the mat (hip adduction ${F.deg(-poses.top.ch.hip_l.abd)}), top leg resting on it (ankles ${Math.round(Wl.ankle_r.p[1] - Wl.ankle_l.p[1])} cm apart vertically)`);
F.setKin(ex, 'Scissor', 'Legs together', 'Held together through the lift');
F.setKin(ex, 'Pelvis', 'Stacked on the mat', `Unchanged (pelvis moves ${rep.still} cm)`);
F.setKin(ex, 'Tempo', 'Rest 0.4 s', '0.8 s up, 0.8 s hold, 1.2 s down, two lifts per loop');
console.log(`Side Lying Legs Lift: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} abd L ${poses.top.ch.hip_l.abd} R ${poses.top.ch.hip_r.abd}`);
F.CA.guard(ID, rep, [rep.gap[0] < -0.3 && `legs pass through each other (${rep.gap[0]})`, rep.lowL[0] < 1.5 && `bottom leg drops to the mat (${rep.lowL[0]})`]);
