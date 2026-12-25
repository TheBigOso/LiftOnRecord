// Dumbbell Glute Bridge Skull Crusher: supine on a mat, knees bent, feet flat
// (planted leg contacts), a dumbbell in each hand held straight up over the shoulders with a neutral grip (palms facing).
// Drive the hips up into a glute bridge and hold it; with the upper arms still and vertical, bend
// the elbows to lower the dumbbells beside the head, then extend back up; lower the hips. Bilateral.
// Body (bridge roll, feet, head) is the authored module's (src/exercises/dumbbell-glute-bridge-chest-press.json, built by
// author-dumbbell-glute-bridge-chest-press.js); the arms are re-solved for the skull crusher with the b7-15 armTo.
const L = require('./lib');
const { V, rig, r1, clone } = L;
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');
const base = require('../src/exercises/dumbbell-glute-bridge-chest-press.json');

const m = H.meta({
  id: 'dumbbell-glute-bridge-skull-crusher', name: 'Dumbbell Glute Bridge Skull Crusher', url: '',
  aliases: ['Glute bridge triceps extension', 'Bridge hold skull crusher', 'Dumbbell bridge lying triceps extension'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Hips (glutes, isometric)', 'Hamstrings (isometric)', 'Core'], equipment: ['Dumbbell (two)', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow extension) with an isometric bridge', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['triceps*', 'glute_max*'], synergist: ['hamstrings*'], stabilizer: ['core', 'spinal_extensors*', 'lats*', 'ant_deltoid*', 'forearm_flexors*', 'adductors*'] },
  notes: { triceps: 'Extend the elbows from beside the head; the shoulder-flexed position loads the long head (Kholinne 2018; Boehler 2011 for lying extensions).', glute_max: 'Holds the hips up in the bridge (Macadam 2019 on bridge EMG).',
    hamstrings: 'Help hold the bridge (clinical opinion).', lats: 'Keep the upper arms still (clinical opinion).' },
  breathing: ['Breathe out as you bridge up; then in as the dumbbells lower, out as you extend. Keep the hips up.', 'About 2 s down, 1 s up for each extension'],
  rx: ['3', '10-12 extensions per bridge', '2-0-1-0', '2 times a week', 'Heavier dumbbells or more extensions per bridge hold.'],
  phases: [['setup', 'Lie, dumbbells up', 0, 0.8, 'natural', 0.2, 'Lie on your back, knees bent, feet flat, dumbbells straight up over the shoulders, palms facing.'],
    ['bridge', 'Bridge up', 0.8, 2.1, 'exhale', 0.6, 'Drive the hips up until knees, hips and shoulders line up.'],
    ['lower', 'Lower the dumbbells', 2.1, 3.9, 'inhale', 0.7, 'Keep the upper arms still and bend the elbows to lower the dumbbells beside the head.'],
    ['extend', 'Extend', 3.9, 5.0, 'exhale', 1, 'Straighten the elbows back up; keep the hips high.'],
    ['down', 'Lower the hips', 5.0, 6.3, 'inhale', 0.3, 'Lower the hips to the mat with the arms straight.'],
    ['reset', 'Reset', 6.3, 7.0, 'natural', 0.2, 'Rest, arms up.']],
  mistakes: [['Hips sagging during the extensions', 'Squeeze the glutes and hold the line.'], ['Elbows flaring out', 'Keep the elbows pointing up, about shoulder width.'],
    ['Upper arms swinging', 'Only the forearms move.'], ['Lowering onto the face', 'Lower beside the head, under control.']],
  kin: [['Hip extension', 'Knees, hips and shoulders in line (Macadam 2019)', ['macadam2019']], ['Elbow flexion', 'From straight until the dumbbells nearly touch the floor beside the head, about 90-110 degrees (Boehler 2011)', ['boehler2011']],
    ['Upper arm', 'Still, about vertical (common coaching)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  sources: ['macadam2019', 'boehler2011', 'kholinne2018'],
  safety: { cautions: ['Control the dumbbells near the head; use a load you can lower slowly.'], modify: ['Elbow pain: shorter range or lighter dumbbells.'], regressions: ['Lying dumbbell skull crusher on the floor.', 'Glute bridge with arms up.'], progressions: ['Single-leg bridge skull crusher.', 'Heavier dumbbells.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 22, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 115], label: 'Elbows bent until the dumbbells near the floor' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'rootTravel',
});

const contacts = clone(base.contacts);
const UA = V.len(rig.byId.elbow_r.offset), FA = V.len(rig.byId.wrist_r.offset);
let g = null, armErr = 0;
// arms in the trunk frame: upper arm perpendicular to the trunk, tilted `tilt` degrees toward the head, `out` cm wide;
// forearm bent `flex` degrees from the upper-arm line toward the head; neutral grip (palms facing, thumbs to the head)
const arms = (p0, flex, tilt = 12) => {
  const p = clone(p0); p.ch.sc_r = p.ch.sc_l = { protract: 10, elevate: 0 };
  const W = L.fk(p, contacts), S = W.shoulder_r.p, head = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), up = V.norm(V.cross(head, [0, 0, 1])); // up: away from the floor (head toward -X)
  const upw = up[1] > 0 ? up : V.scale(up, -1), t = tilt * Math.PI / 180;
  const ua = V.norm(V.add(V.add(V.scale(upw, Math.cos(t)), V.scale(head, Math.sin(t))), [0, 0, -0.04]));
  const E = V.add(S, V.scale(ua, UA)), f = flex * Math.PI / 180;
  const d = V.norm(V.add(V.scale(ua, Math.cos(f)), V.scale(V.norm(V.sub(head, V.scale(ua, V.dot(head, ua)))), Math.sin(f))));
  const q = H.armTo(p, { wrist: V.add(E, V.scale(d, FA)), elbow: E, wElbow: 1.5, palm: [0, 0, -1], thumb: V.norm(V.cross(d, [0, 0, -1])) }, g || { plane: 90, elev: 90, axial: 0, flex: 5, pron: 90 });
  armErr = Math.max(armErr, q.__err.wrist); g = H.guessOf(q);
  return H.mirrorRL(q);
};
const poses = {};
for (const k of ['lie', 'u25', 'u50', 'u75']) poses[k] = arms(base.poses[k], 3, 0);
const top = base.poses.p0;
poses.top = arms(top, 3, 0);
// deepest bend that keeps the dumbbells (and hands) at least 1.5 cm off the floor beside the head
const lowOK = (f) => { const W = L.fk(arms(top, f, 0), contacts); return B.dbMinY(W, 'r', 'handle') >= 1.5 && W.wrist_r.p[1] >= 5; };
let fa = 40, fb = 118; for (let i = 0; i < 20; i++) { const f = (fa + fb) / 2; if (lowOK(f)) fa = f; else fb = f; } g = H.guessOf(poses.top);
const FB = r1(fa - 1);
for (const [k, f] of [['x25', 0.25], ['x50', 0.5], ['x75', 0.75], ['xb', 0.985], ['xbs', 1]]) poses[k] = arms(top, r1(FB * f), 0);
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.15, pose: 'u25' }, { t: 1.5, pose: 'u50' }, { t: 1.8, pose: 'u75' }, { t: 2.1, pose: 'top' },
  { t: 2.55, pose: 'x25' }, { t: 3.0, pose: 'x50' }, { t: 3.45, pose: 'x75' }, { t: 3.9, pose: 'xb' }, { t: 4.05, pose: 'xbs' }, { t: 4.4, pose: 'x75' }, { t: 4.65, pose: 'x50' }, { t: 4.85, pose: 'x25' }, { t: 5.0, pose: 'top' },
  { t: 5.35, pose: 'u75' }, { t: 5.7, pose: 'u50' }, { t: 6.0, pose: 'u25' }, { t: 6.3, pose: 'lie' }, { t: 7.0, pose: 'lie' }];
const ex = H.assemble(m, { contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const elbowOf = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const Wl = L.fk(poses.lie, contacts), Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.xbs, contacts);
H.kin(ex, {
  'Hip extension': [`Hip ≈${Math.round(poses.lie.ch.hip_r.flex)}° flexed lying`, `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}° in the bridge, hip joint +${r1(Wt.hip_r.p[1] - Wl.hip_r.p[1])} cm`],
  'Elbow flexion': [`≈${Math.round(elbowOf(Wt))}° (arms straight up)`, `≈${Math.round(elbowOf(Wb))}° at the bottom, dumbbells beside the head`],
  'Upper arm': ['Perpendicular to the trunk lying', 'Vertical over the shoulders and held still in the bridge'],
  Tempo: ['Lying 0.8 s', '1.3 s bridge up, 1.8 s lower, 1.1 s extend, 1.3 s hips down, 0.7 s rest'],
});
H.finish(ex, m, { pad: 2, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr) }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 || armErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
