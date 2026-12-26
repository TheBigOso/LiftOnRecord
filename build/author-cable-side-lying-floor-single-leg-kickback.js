// Cable Side Lying Floor Single Leg Kickback:
// lying on the left side on a mat, head resting on the outstretched left arm, right hand on the mat in front of the chest
// (planted contact), hips stacked, the bottom leg long on the mat. An ankle strap on the top (right) ankle is clipped to a
// low pulley in front of the athlete (square to the body, level with the knees), a little above mat height. From the top leg reaching forward (hip flexed about 50
// degrees, held a little above the bottom leg), the straight leg sweeps back past the bottom leg to about 18 degrees of
// hip extension (glutes), short squeeze, then returns forward under control; the pelvis stays stacked and still. Body,
// hand and mat as author-side-lying-single-leg-kick.js (solved side-lying base). Authored lying on the left side (right
// leg working); the player mirrors it. Family build/families/b8-31.js; strap gear-attach.js ankleStrap.
const L = require('./lib');
const { V, r1, clone } = L;
const HP = require('./families/hips');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const H33 = require('./families/b7-33');
const X6 = require('./families/b7-06');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-side-lying-floor-single-leg-kickback';
const URL = '';
const meta = M.meta({
  id: ID, name: 'Cable Side Lying Floor Single Leg Kickback', aliases: ['Side-lying cable hip extension', 'Side-lying ankle-strap kickback', 'Cable side-lying glute kickback'],
  ref: ['21712', URL, 'Cable Side Lying Floor Single Leg Kickback (female)', false],
  bodyPart: 'Hips (gluteus maximus)', secondary: ['Thighs (hamstrings)', 'Core'], difficulty: 'Beginner',
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (low pulley)', 'Ankle strap', 'Mat'],
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'spinal_extensors*'], lengthened: ['glute_max_r'] },
  notes: { glute_max_r: 'Prime mover: sweeps the leg back against the cable (hip extension); side-lying takes the weight of the leg out of the sagittal pull.', hamstrings_r: 'Help extend the hip.', glute_med_r: 'Holds the top leg up off the bottom leg through the sweep (side-lying hip work, Distefano 2009).', core: 'Keeps the pelvis stacked as the cable pulls the leg forward.', obliques: 'Hold the trunk on its side.', spinal_extensors: 'Should not arch the low back as the leg goes behind.' },
  breathing: ['Breathe out as the leg sweeps back, breathe in as it returns forward.', 'About 1.2 s back, short squeeze, about 1.8 s forward'],
  rx: ['2-3', '12-15 per side', '1.2-0.4-1.8-0.5 (back-squeeze-forward-pause, seconds)', '2-3 times a week', 'Add reps, then a small load step'],
  sources: ['distefano2009', 'escamilla2016'],
  phases: M.PULL([
    'Lie on the left side, head on the arm, right hand on the mat in front, hips stacked; strap on the top ankle, the leg reaching forward toward the pulley a little above the bottom leg.',
    'Breathe out and sweep the straight top leg back past the bottom leg, squeezing the glutes.',
    'Hold briefly with the leg behind you, hips still stacked and the back long.',
    'Breathe in and let the leg return forward under control.',
    'Pause with the leg forward and the cable taut, then sweep back again.',
  ], { t: [0.5, 1.2, 0.4, 1.8, 0.5], labels: ['Leg forward', 'Kick back', 'Squeeze', 'Return under control', 'Pause'], effort: [0.25, 0.9, 1, 0.6, 0.25] }),
  mistakes: [['Rolling the pelvis back to get the leg further behind', 'Keep the hips stacked; the range ends where the pelvis would move.'], ['Arching the low back', 'Brace the trunk and stop the leg a little behind the body.'], ['Letting the top leg rest on the bottom leg', 'Keep it hovering at the same height through the sweep.'], ['Letting the cable whip the leg forward', 'Return slowly.']],
  kin: [['Hip extension', 'From about 50 degrees of flexion to 15-20 degrees of extension (clinical opinion)'], ['Knee', 'Straight or nearly straight (clinical opinion)'], ['Pelvis', 'Stacked and still (common coaching); side-lying positions load the lateral trunk (Escamilla 2016)', ['escamilla2016']], ['Cable', 'Low pulley in front of the athlete, square to the body, so the cable pulls the leg forward (clinical opinion)'], ['Tempo', 'Controlled, about 1 s back and 2 s forward (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Check the strap is snug and the clip is closed before each set.'], modify: ['Neck discomfort: rest the head on a folded towel.', 'Low back discomfort: keep the sweep back small.'], regressions: ['No load (side-lying leg swing).', 'Band around the ankle.'], progressions: ['Slower return.', 'Standing cable kickback.'] },
  camera: 'top', cameraOver: { top: { yaw: 190, pitch: 55, label: 'Top' } }, planted: ['arm_r'], still: ['pelvis'], measure: 'hipFlexion',
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.5, to: 1.7, label: 'Leg sweeps back' }],
});
// side-lying base (author-side-lying-single-leg-kick.js)
const ROT = { yaw: -90, roll: -90 };
const zero = () => ({ rot: 0, flex: 0, latFlex: 0 });
const body = () => ({ root: { pos: [0, 20, 0], rot: { ...ROT } }, ch: {
  spine_l5: zero(), spine_t12: zero(), spine_t6: zero(), neck_c7: { rot: 0, flex: 4, latFlex: -12 }, head_c1: { rot: 0, flex: 4, latFlex: -10 },
  sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 0, elevate: 12 },
  shoulder_l: { plane: 80, elev: 168, axial: 0 }, elbow_l: { flex: 12 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
  shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
  hip_l: { flex: 4, abd: 0, rot: 0 }, knee_l: { flex: 4 }, ankle_l: { dorsi: -20 },
  hip_r: { flex: 0, abd: 0, rot: 0 }, knee_r: { flex: 2 }, ankle_r: { dorsi: -20 } } });
const base = L.solvePose(body(), ['root.pos.1', 'ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.hip_l.abd', 'ch.hip_l.flex'], [
  (W) => [(HP.bottomOf(W, 'pelvis') - 0.6) * 3, HP.bottomOf(W, 'deltoid_l') * 3, (HP.bottomOf(W, 'thigh_l') - 0.4) * 2, Math.min(0, HP.bottomOf(W, 'thigh_l') - 0.1) * 8, (HP.bottomOf(W, 'shank_l') - 0.6) * 2, Math.min(0, HP.bottomOf(W, 'foot_l')) * 4,
    ...['ribcage', 'chest', 'abdomen', 'buttock_l', 'upperarm_l', 'hand_l', 'forearm_l'].map((id) => Math.min(0, HP.bottomOf(W, id)) * 4)],
  L.obj.reg('ch.spine_l5.latFlex', 0, 0.05), L.obj.reg('ch.spine_t12.latFlex', 0, 0.05), L.obj.reg('ch.spine_t6.latFlex', 0, 0.05), L.obj.reg('ch.hip_l.flex', 4, 0.1)], { iters: 400 }).pose;
const Wb = L.fk(base);
const HAND_R = [r1(Wb.spine_t12.p[0] + 6), 2.7, r1(Wb.shoulder_r.p[2] + 2)];
const contacts = [HP.handC('r', [-0.3, 1, 0.6])];
function legsAt({ gap, flexR, flexL = 8, dorsiR = -10, kneeR = 4 }) {
  let p = clone(base);
  p.ch.hip_l = { flex: r1(base.ch.hip_l.flex + flexL), abd: base.ch.hip_l.abd, rot: 0 };
  p.ch.hip_r = { flex: r1(flexR), abd: 0, rot: 0 }; p.ch.ankle_r = { dorsi: dorsiR }; p.ch.knee_r = { flex: kneeR };
  let a = -25, b = 40; for (let i = 0; i < 40; i++) { const mm = (a + b) / 2; p.ch.hip_r.abd = mm; const W = L.fk(p); if (W.ankle_r.p[1] - W.ankle_l.p[1] > gap) b = mm; else a = mm; } p.ch.hip_r.abd = r1((a + b) / 2);
  p.ik = { arm_r: { target: HAND_R.slice(), weight: 1 } };
  p = HP.fitArm(p, 'r', contacts[0], HAND_R, [{ shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: -60, dev: 0 } }]); delete p.__cost;
  return p;
}
const F0 = 50, F1 = -18, GAP = 14, N = 8;
const keys = Array.from({ length: N + 1 }, (_, i) => legsAt({ gap: GAP, flexR: F0 + (F1 - F0) * i / N, dorsiR: -10 - 10 * i / N }));
H33.clampLimits(Object.fromEntries(keys.map((k, i) => [i, k])));
// pulley: in front of the athlete (the direction the top foot travels as the hip flexes), at hip level above the mat
const Wf = L.fk(keys[0], contacts), Wm = L.fk(keys[N >> 1], contacts), hipP = Wm.hip_r.p;
// anterior direction: the body lies along x, so the front is square to the trunk line in the floor plane, on the toes' side
const ax = V.norm([Wm.neck_c7.p[0] - Wm.pelvis.p[0], 0, Wm.neck_c7.p[2] - Wm.pelvis.p[2]]);
let fwd = V.norm(V.cross([0, 1, 0], ax)); if (V.dot(fwd, V.sub(Wm.toe_r.p, Wm.ankle_r.p)) < 0) fwd = V.scale(fwd, -1);
const kneeP = Wm.knee_r.p, PULLEY = V.add([kneeP[0], 0, kneeP[2]], V.add(V.scale(fwd, 110), V.scale(ax, -12))).map(r1); PULLEY[1] = r1(Wm.ankle_r.p[1] + 4);
const rdir = V.norm(V.sub(PULLEY, Wm.ankle_r.p)), ring = V.sub(GA.toFrame(Wm, 'ankle_r', V.add(Wm.ankle_r.p, rdir)), GA.toFrame(Wm, 'ankle_r', Wm.ankle_r.p));
const strap = GA.ankleStrap(PULLEY, { side: 'r', ring, id: 'strap', schemaAttachment: 'ankle_strap' });
const props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }, EQ.cableTower(PULLEY, { offset: [fwd[0] * 12, fwd[2] * 12], id: 'tower' }), strap];
const ex = X6.assemble(meta, contacts, keys, props);
let lc = { d: 1e9 }, gapMin = 1e9;
const B20 = require('./families/b6-20');
const { rep, fail } = M.check(ID, ex, { planted: ['arm_r'], lines: [], measure: 'hipFlexion', pad: 5, probe: (W, pz, t) => {
  const c = GA.strapLineClear(W, strap); if (c.d < lc.d) lc = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  gapMin = Math.min(gapMin, B20.legGap(W).d);
} });
if (lc.d < 0.5) fail(`cable into the body ${JSON.stringify(lc)}`);
if (gapMin < -0.3) fail(`legs touch ${gapMin.toFixed(2)}`);
const set = HP.setKin(ex), d = K.d;
set('Hip extension', 'setup', `${d(F0)} of hip flexion (leg forward)`); set('Hip extension', 'peak', `${d(-F1)} of hip extension (leg behind)`);
set('Knee', 'setup', `${d(keys[0].ch.knee_r.flex)} (nearly straight)`); set('Knee', 'peak', 'Unchanged');
set('Pelvis', 'setup', 'Stacked on the mat'); set('Pelvis', 'peak', `Unchanged (top ankle ${GAP} cm above the bottom one)`);
set('Cable', 'setup', `Low pulley about 110 cm in front of the knees, ${PULLEY[1]} cm high`); set('Cable', 'peak', `Clear of the body by at least ${lc.d} cm`);
set('Tempo', 'setup', 'Pause 0.5 s with the leg forward'); set('Tempo', 'peak', '1.2 s back, 0.4 s squeeze, 1.8 s forward');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pulley ${PULLEY} fwd ${fwd.map((v) => v.toFixed(2))}\n  ${JSON.stringify(rep)}\n  line ${JSON.stringify(lc)} legGap ${gapMin.toFixed(2)} measure ${JSON.stringify(ex.checks.measure)}`);
