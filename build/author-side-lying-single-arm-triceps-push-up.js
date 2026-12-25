// Side Lying Single Arm Triceps Push-up:
// lie on the left side, legs straight and stacked, the bottom (left) arm reaching
// forward and up past the head, the top (right) hand flat on the floor in front of the chest, fingers toward the head, elbow
// bent and pointing up. Press the hand into the floor and straighten the right elbow to lift the upper body off the floor
// (the trunk side-bends up; the hips stay down), pause, lower under control. Authored right arm (the player mirrors).
// Original construction: built lying on the right side with the left arm working (root yaw -90, roll about 90), each key
// solved for the root so the hips stay on the mat at a set side bend, the working hand planted (arm contact, channels
// fitted), then mirrored left-right.
const K = require('./families/b8-24');
const { L, R, V, Q, rig, r1, clone, both } = K;
const P = require('./families/prone');
const ID = 'side-lying-single-arm-triceps-push-up';
const meta = K.meta({
  id: ID, name: 'Side Lying Single Arm Triceps Push-up', url: '',
  aliases: ['Side-lying triceps press-up', 'One-arm side triceps push-up', 'Lying side triceps extension push-up'], bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Waist (obliques)'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Isolation (elbow extension against body weight)', plane: 'Frontal', side: 'right', laterality: 'Unilateral (right arm; switch sides)', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: -60, pitch: 25, label: '3/4' }, front: { yaw: -90, pitch: 15, label: 'Front' } },
  muscles: { target: ['triceps_r'], synergist: ['pec_r', 'ant_deltoid_r'], stabilizer: ['obliques_r', 'obliques_l', 'serratus_r', 'forearm_flexors_r'] },
  act: { triceps_r: [0.05, 0.75], pec_r: [0.05, 0.3], ant_deltoid_r: [0.05, 0.3], obliques_r: [0.05, 0.3], obliques_l: [0.05, 0.2], serratus_r: [0.05, 0.25], forearm_flexors_r: [0.05, 0.15] },
  notes: { triceps_r: 'Straightens the elbow to press the upper body up; the main mover (elbow extension under body weight; Boehler 2011 for triceps exercises).', pec_r: 'Steadies the shoulder as the hand pushes.', ant_deltoid_r: 'Steadies the shoulder.', obliques_r: 'The top-side obliques help side-bend the trunk up.', obliques_l: 'Control the lowering.', serratus_r: 'Holds the shoulder blade on the ribs.', forearm_flexors_r: 'Steady the wrist on the floor.' },
  breathing: { pattern: 'Breathe out as you press up, in as you lower.', cadence: 'About 1 s up, 0.4 s pause, 1.4 s down' },
  rx: { reps: '8-15 each side', tempo: '1-0-2-0', progression: 'Slower lowering, then less help from the bottom arm, then a kneeling close-grip push-up' },
  phases: [
    { id: 'setup', label: 'Lie on the side', end: 0.6, cue: 'Lie on the left side, legs stacked, left arm forward past the head, right hand flat on the floor in front of the chest.', w: 0.05 },
    { id: 'press', label: 'Press up', end: 1.6, breath: 'exhale', cue: 'Push the right hand into the floor and straighten the elbow, lifting the upper body; hips stay down.', w: 1 },
    { id: 'top', label: 'Pause', end: 2.0, breath: 'hold', cue: 'Arm nearly straight, shoulder down away from the ear.', w: 0.9 },
    { id: 'lower', label: 'Lower', end: 3.4, breath: 'inhale', cue: 'Bend the elbow and lower slowly to the floor.', w: 0.35 },
    { id: 'rest', label: 'Rest', end: 4.0, cue: 'Rest; repeat, then switch sides.', w: 0.05 },
  ],
  mistakes: [['Pushing with the bottom arm', 'Let the top arm do the work.'], ['Elbow flaring toward the feet', 'Keep the elbow pointing up.'], ['Rolling onto the front', 'Stay stacked on the side.'], ['Dropping back down', 'Lower under control.']],
  kin: [['Elbow flexion', 'From deeply bent to nearly straight (clinical opinion)', ['boehler2011']], ['Trunk lift', 'Upper body side-bends up off the floor; hips stay down (clinical opinion)'], ['Hand position', 'Flat on the floor in front of the chest (clinical opinion)'], ['Tempo', 'About 1 s up, 1.4 s down (clinical opinion)']],
  sources: ['boehler2011', 'ace2011'],
  safety: { cautions: ['Elbow pain: shorten the range.', 'Shoulder pain on the bottom side: put a cushion under the head and arm.'], modify: ['Place the hand closer to the body.', 'Smaller lift.'], regressions: ['Bench dip with the feet close.'], progressions: ['Slower lowering.', 'Close-grip push-up.'] },
  props: [{ id: 'mat', kind: 'mat', center: [-15, 0, 0], size: [200, 0.6, 80] }],
  checks: { plantedContacts: ['arm_r'] },
});
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const ROLL0 = 92;
// built lying on the right side (left arm working), mirrored at the end
const base = { root: { pos: [0, 20, 0], rot: { yaw: -90, pitch: 0, roll: ROLL0 } }, ch: {
  spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 },
  hip_r: { flex: 8, abd: 0, rot: 0 }, hip_l: { flex: 8, abd: -3, rot: 0 }, knee_r: { flex: 8 }, knee_l: { flex: 8 }, ankle_r: { dorsi: -10 }, ankle_l: { dorsi: -10 },
  sc_r: { protract: 0, elevate: 14 }, sc_l: { protract: 16, elevate: -4 },
  shoulder_r: { plane: 100, elev: 120, axial: 0 }, elbow_r: { flex: 70 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
  shoulder_l: { plane: 90, elev: 60, axial: 0 }, elbow_l: { flex: 100 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
const NOT_ARMS = rig.shapes.map((x) => x.id).filter((id) => !/^(deltoid|upperarm|biceps|forearm|hand|thumb)_l$/.test(id));
const HIPS = ['pelvis', 'buttock_r', 'thigh_r'];
const lowOf = (W, ids) => Math.min(...ids.map((id) => P.bottomOf(W, id)));
// lift: total side bend (degrees, negative = up toward the top side); root y / roll keep the hips on the mat and the body off it
function bodyKey(lift) {
  const p = clone(base); p.root.rot.roll = ROLL0;
  const sp = { spine_l5: 0.42, spine_t12: 0.33, spine_t6: 0.25 };
  for (const j in sp) p.ch[j] = { rot: 0, flex: 0, latFlex: r1(-lift * sp[j]) };
  const W = L.fk(p); p.root.pos[1] = r1(p.root.pos[1] - (lowOf(W, NOT_ARMS) - 0.2));
  return p;
}
let HT = null;
const rest0 = bodyKey(+(process.env.L0 || 16));
const Wr = L.fk(rest0);
// working (left, top) hand: flat on the floor in front of the bottom shoulder, fingers toward the head
const Sb = Wr.shoulder_r.p;
HT = [r1(Sb[0] + +(process.env.HX || 12)), P.PALM, r1(Sb[2] + +(process.env.HZ || 11))];
const HAND = Q.fromBasis([0, -1, 0], [1, 0, 0], V.cross([0, -1, 0], [1, 0, 0])); // palm down, fingers toward -X (the head)
const armC = Object.assign(L.handContact('l'), { label: 'Left hand (floor)', pole: [0.2, 1, 0.3], handRot: K.H.qArr(HAND) });
function key(lift) {
  let q = bodyKey(lift);
  q.ik = { arm_l: { target: HT.slice(), weight: 1 } };
  q = K.H.fitArm(q, 'l', armC, HT, [{ shoulder_l: { plane: 90, elev: 60, axial: 0 }, elbow_l: { flex: 100 }, wrist_l: { pron: 0, flex: -60, dev: 0 } }, { shoulder_l: { plane: 70, elev: 40, axial: -60 }, elbow_l: { flex: 90 }, wrist_l: { pron: 80, flex: -60, dev: 0 } }]); delete q.__cost;
  q.ik = { arm_l: { target: HT.slice(), weight: 1 } };
  return q;
}
const LIFT = +(process.env.LIFT || 24), E0 = +(process.env.E0 || 85), E1 = +(process.env.E1 || 15);
const L0 = +(process.env.L0 || 16);
const kk = (f) => key(L0 + LIFT * f);
const raw = { rest: kk(0), u25: kk(0.25), u50: kk(0.5), u75: kk(0.78), top: kk(1), topH: kk(1.03) };
const poses = {}; for (const [n, p] of Object.entries(raw)) poses[n] = K.F39.mirrorPose(p);
const armR = Object.assign(L.handContact('r'), { label: 'Right hand (floor)', pole: [0.2, 1, -0.3], handRot: K.H.qArr(Q.mirrorZ(HAND)) });
const contacts = [armR];
const ph = K.F38.phaseEnds(meta);
const keyframes = [[0, 'rest'], [ph.setup, 'rest'], [ph.setup + 0.25, 'u25'], [ph.setup + 0.5, 'u50'], [ph.setup + 0.75, 'u75'], [ph.press, 'top'], [ph.top, 'topH'], [ph.top + 0.4, 'u75'], [ph.top + 0.8, 'u50'], [ph.top + 1.1, 'u25'], [ph.lower, 'rest'], [ph.rest, 'rest']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = K.H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(K.elbowOf(W0, 'r'))} lying down`, `${K.deg(K.elbowOf(Wt, 'r'))} at the top`);
set('Trunk lift', `Bottom shoulder on the floor (${r1(W0.shoulder_l.p[1])} cm)`, `Bottom shoulder ${r1(Wt.shoulder_l.p[1])} cm up, side bend ${K.deg(LIFT)}; hips ${r1(lowOf(Wt, ['pelvis', 'buttock_l', 'thigh_l']))} cm off the mat`);
set('Hand position', `Flat ${Math.round(Math.abs(HT[2] - Sb[2]))} cm in front of the bottom shoulder`, 'Planted');
set('Tempo', '0.6 s rest', '1 s up, 0.4 s pause, 1.4 s down');
K.done(ex, ID, { measure: 'trunkFlexion', fns: { hips: (W) => lowOf(W, ['pelvis', 'buttock_l', 'thigh_l']), arm: (W) => Math.min(P.bottomOf(W, 'upperarm_l'), P.bottomOf(W, 'forearm_l')) }, bad: (rep) => [rep.hips[1] > 3 && 'hips lift off the mat'] });
console.log('  elbow', K.elbowOf(W0, 'r').toFixed(0), '->', K.elbowOf(Wt, 'r').toFixed(0), 'rest root', JSON.stringify(raw.rest.root), 'top root', JSON.stringify(raw.top.root), 'HT', HT);
