// Dumbbell Lying Oblique V-up: lying on the left side on a mat, legs straight
// and stacked, the right (top) hand holding a dumbbell with the arm long beside the trunk, the left arm reaching forward on
// the mat. Side-bend to lift the trunk and both legs together (the legs rise from the hips while the trunk side-bends up
// toward them), the dumbbell sliding toward the hip; pause, lower both ends under control. Authored lying on the left side
// (right obliques working); the player mirrors. Side-lying frame as in author-hip-abduction.js (root yaw -90, roll -90).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-lying-oblique-v-up', name: 'Dumbbell Lying Oblique V-up', url: '',
  aliases: ['Weighted side V-up', 'Side-lying dumbbell V-up', 'Dumbbell lateral V-up'],
  bodyPart: 'Waist (obliques)', secondary: ['Hips (abductors)', 'Core'], equipment: ['Dumbbell (one)', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk lateral flexion with a leg lift)', plane: 'Frontal', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['obliques_r', 'core'], synergist: ['glute_med_r', 'glute_med_l', 'spinal_extensors_r', 'hip_flexors_r'], stabilizer: ['lat_deltoid_r', 'forearm_flexors_r', 'adductors*', 'obliques_l'] },
  notes: { obliques_r: 'The top-side obliques side-bend the trunk up toward the legs (McGill 1996 on quadratus lumborum and side-lying tasks; clinical opinion).', core: 'Braces the trunk (clinical opinion).',
    glute_med_r: 'Lifts the top leg; the bottom leg is drawn up with it by the adductors (clinical opinion).', spinal_extensors_r: 'Quadratus lumborum and lateral erector work in side-bending (McGill 1996).' },
  breathing: ['Breathe out as you lift, in as you lower.', 'About 1 s up, short pause, 1.5 s down'],
  rx: ['3', '8-12 each side', '1-1-2-0', '2-3 times a week', 'Light dumbbell; add reps first. Bodyweight first if you cannot keep the legs together.'],
  phases: [['setup', 'Side-lying, dumbbell at the side', 0, 0.6, 'natural', 0.15, 'Lie on the left side, legs straight and stacked, dumbbell in the right hand along the side.'],
    ['lift', 'Lift trunk and legs', 0.6, 1.7, 'exhale', 0.9, 'Side-bend to lift the shoulders and both legs off the mat together.'],
    ['top', 'Pause', 1.7, 2.0, 'hold', 1, 'Balance on the hip, squeeze the side of the waist.'],
    ['lower', 'Lower', 2.0, 3.5, 'inhale', 0.5, 'Lower the trunk and legs back to the mat.'],
    ['reset', 'Reset', 3.5, 4.1, 'natural', 0.15, 'Rest briefly, stay stacked.']],
  mistakes: [['Rolling onto the back', 'Keep the hips and shoulders stacked; move straight sideways.'], ['Legs splitting apart', 'Squeeze the legs together so they rise as one.'],
    ['Pulling with the neck', 'Keep the head in line with the trunk.'], ['Dropping back down', 'Lower over about 1.5 s.']],
  kin: [['Trunk lateral flexion', 'A short range of side-bending (clinical opinion; McGill 1996)', ['mcgill1996ql']], ['Legs', 'Straight and together, lifted from the hips (common coaching)', []],
    ['Tempo', 'About 1 s up, 1.5 s down (clinical opinion)', []]],
  sources: ['mcgill1996ql', 'escamilla2016'],
  safety: { cautions: ['Low back pain with side-bending: stop.'], regressions: ['Side-lying leg raise.', 'Side-lying oblique crunch without the dumbbell.'], progressions: ['Heavier dumbbell.', 'Longer pause at the top.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 12, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 22, label: '3/4' } },
  guides: [{ id: 'shoulderPath', kind: 'path', joint: 'shoulder_r', from: 0.6, to: 1.7, label: 'Shoulders up toward the legs' }],
  planted: [], still: [], measure: 'trunkFlexion',
});

const SPLIT = { spine_l5: 0.42, spine_t12: 0.33, spine_t6: 0.25 };
// u = 0 lying, 1 top: legs up LEG degrees (hip abduction of the top leg, adduction of the bottom one), spine side-bent LAT more
const LEG = 18, LAT = 25;
let SAG = 0; // resting side-bend that lets the pelvis and the shoulder both rest on the mat (solved below)
function body(u) {
  const lat = SAG * 3 + LAT * u;
  const p = { root: { pos: [0, 20, 0], rot: { yaw: -90, roll: -90 } }, ch: {
    spine_l5: { rot: 0, flex: 0, latFlex: r1(lat * SPLIT.spine_l5) }, spine_t12: { rot: 0, flex: 0, latFlex: r1(lat * SPLIT.spine_t12) }, spine_t6: { rot: 0, flex: 0, latFlex: r1(lat * SPLIT.spine_t6) },
    neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 },
    sc_r: { protract: 4, elevate: r1(-4 * u) }, sc_l: { protract: 10, elevate: 6 },
    shoulder_r: { plane: 45, elev: 34, axial: 0 }, elbow_r: { flex: 6 }, wrist_r: { pron: 90, flex: 0, dev: 0 },
    shoulder_l: { plane: 90, elev: r1(78 - 10 * u), axial: 0 }, elbow_l: { flex: 14 }, wrist_l: { pron: 90, flex: 0, dev: 0 },
    hip_r: { flex: 2, abd: r1(-3 + LEG * u), rot: 0 }, hip_l: { flex: 2, abd: r1(3 - LEG * u), rot: 0 }, knee_r: { flex: 3 }, knee_l: { flex: 3 }, ankle_r: { dorsi: -12 }, ankle_l: { dorsi: -12 } } };
  return L.groundPose(p);
}
{ const HP = require('./families/hips'); let a = -12, b = 12;
  for (let i = 0; i < 30; i++) { SAG = (a + b) / 2; const W = L.fk(body(0)); if (HP.bottomOf(W, 'pelvis') > HP.bottomOf(W, 'deltoid_l') + 0.8) a = SAG; else b = SAG; } SAG = r1(SAG); }
const poses = {};
for (const [k, u] of [['lie', 0], ['u25', 0.25], ['u50', 0.5], ['u75', 0.75], ['top', 1], ['hold', 1.03], ['d60', 0.6], ['d25', 0.25], ['touch', 0.04]]) poses[k] = body(u);
// keep the pelvis contact point fixed in x/z: shift each key so the lowest point of the pelvis/buttock stays put
const pivot = (p) => { const W = L.fk(p); return W.hip_l.p; };
const P0 = pivot(poses.lie);
for (const k in poses) { const d = V.sub(P0, pivot(poses[k])); poses[k].root.pos[0] = r1(poses[k].root.pos[0] + d[0]); poses[k].root.pos[2] = r1(poses[k].root.pos[2] + d[2]); }
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.6, pose: 'lie' }, { t: 0.9, pose: 'u25' }, { t: 1.15, pose: 'u50' }, { t: 1.4, pose: 'u75' }, { t: 1.7, pose: 'top' }, { t: 1.85, pose: 'hold' }, { t: 2.0, pose: 'top' },
  { t: 2.6, pose: 'd60' }, { t: 3.1, pose: 'd25' }, { t: 3.4, pose: 'touch' }, { t: 3.5, pose: 'lie' }, { t: 4.1, pose: 'lie' }];
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [B.heldProp('r')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }], planted: [] });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.top);
const elevOf = (W, j) => r1(W[j].p[1]);
H.kin(ex, {
  'Trunk lateral flexion': ['0° (lying straight)', `≈${LAT}° side-bend in the spine; shoulders up ${r1(elevOf(Wt, 'shoulder_r') - elevOf(Wl, 'shoulder_r'))} cm`],
  Legs: ['Straight, stacked on the mat', `Lifted together ≈${LEG}° (ankles ${r1(Wt.ankle_l.p[1])} cm off the mat)`],
  Tempo: ['Lying 0.6 s', '1.1 s up, 0.3 s pause, 1.5 s down, 0.6 s rest'],
});
H.finish(ex, m, { pad: 3, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, roots: [poses.lie.root.pos, poses.top.root.pos] }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 ? ['dumbbell clearance'] : [] });
