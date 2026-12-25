// Dumbbell Lying Supination on Floor:
// lying on the left side on a mat, hips and knees bent and stacked, the bottom (left) hand under the side
// of the head (the side-lying base of author-side-lying-external-rotation.js, b6-06 sideLie). The right upper arm rests
// along the side of the trunk, the elbow bent 90 degrees and the forearm pointing straight forward, level with the floor.
// A light dumbbell in the right hand starts with the palm turned toward the feet (pronated); the forearm rotates about its
// own axis, through the palm facing the floor, until the palm faces the head (supinated), then turns back slowly. Only the
// forearm turns (wrist pron channel); the upper arm and elbow stay still. Authored on the right (the player mirrors).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/b6-06');
const GM = require('./families/g3-meta');
const B = require('./families/b7-14');
const ID = 'dumbbell-lying-supination-on-floor';

const meta = GM.write({
  id: ID, name: 'Dumbbell Lying Supination on Floor', aliases: ['Side-lying dumbbell supination', 'Lying forearm supination', 'Dumbbell supination on the floor'],
  ref: ['', '', 'Dumbbell Lying Supination on Floor', false],
  bodyPart: 'Forearms (supinators)', secondary: ['Biceps'], equipment: ['Dumbbell', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (forearm supination)', plane: 'Transverse', laterality: 'Unilateral (authored on the right)', side: 'right',
  muscles: { target: ['biceps_r', 'forearm_extensors_r'], synergist: ['forearm_flexors_r'], stabilizer: ['infraspinatus_r', 'obliques*', 'core'] },
  notes: { biceps_r: 'Strong supinator of the forearm when the elbow is bent about 90 degrees (clinical anatomy).', forearm_extensors_r: 'Stands in for the supinator muscle on the back of the forearm, which turns the palm up.', forearm_flexors_r: 'Grip the dumbbell.', infraspinatus_r: 'Keeps the upper arm from rolling with the forearm (clinical opinion).' },
  breathing: ['Breathe out as the palm turns up toward the head, breathe in as it turns back.', 'About 1.5 s each way, short pause at each end'],
  rx: ['2-3', '12-20 per side', '1.5-0.3-2-0.3 (up-pause-down-pause, seconds)', '2-3 times a week', 'Hold the dumbbell nearer one end to lengthen the lever, then a heavier dumbbell'],
  phases: [
    ['setup', 'Side-lying, palm toward the feet', 0, 0.6, 'natural', 0.15, 'Lie on the left side, knees bent, head on the left hand. Right upper arm along the side, elbow bent 90 degrees, forearm pointing forward level with the floor; light dumbbell in the hand, palm turned toward the feet.'],
    ['supinate', 'Turn the palm up', 0.6, 2.1, 'exhale', 1, 'Keep the elbow on the ribs and turn the forearm so the palm rolls through facing the floor to facing the head.'],
    ['top', 'Hold', 2.1, 2.4, 'hold', 1, 'Brief pause with the palm toward the head; wrist straight.'],
    ['pronate', 'Turn back', 2.4, 4.4, 'inhale', 0.5, 'Turn the forearm back slowly until the palm faces the feet again.'],
    ['reset', 'Reset', 4.4, 4.8, 'natural', 0.15, 'Relax the grip a little and repeat.'],
  ],
  mistakes: [['Moving the upper arm or elbow to turn further', 'Keep the elbow on the ribs; only the forearm rotates.'], ['Bending the wrist', 'Keep the wrist straight and turn the whole forearm.'], ['Too heavy a weight', 'Start light; the forearm rotators are small muscles.'], ['Rushing the return', 'Turn back over about 2 s.']],
  kin: [['Forearm rotation', 'From pronated to supinated, about 150 degrees in total (normal forearm range is about 75-85 degrees each way; clinical anatomy)'], ['Elbow position', 'Elbow bent 90 degrees, upper arm along the side (clinical opinion)'], ['Body position', 'Side-lying, knees bent, head supported (clinical opinion)'], ['Tempo', 'Slow and controlled (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'The dumbbell load is user-chosen: pick a weight you can control for every rep.', 'Elbow or wrist pain: reduce the range and the load.'], modify: ['Smaller range of rotation.'], regressions: ['No weight, or a very light dumbbell.'], progressions: ['Grip the dumbbell nearer one end.', 'Slower 3 s return.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -120, pitch: 30, label: '3/4' } }, measure: 'trunkFlexion',
});

const LIFT = 0.32;
const side = G.sideLie();
const base = side.pose;
base.ch.sc_r = { protract: 0, elevate: 0 };
const W0 = L.fk(base);
const down = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), fwd = Q.rot(W0.spine_t6.q, [1, 0, 0]);
const uaDir = V.norm(V.add(down, V.scale([0, 1, 0], LIFT)));
const E = V.add(W0.shoulder_r.p, V.scale(uaDir, L.UA - 0.05));
const f0 = V.norm(V.sub(fwd, V.scale(uaDir, V.dot(fwd, uaDir))));
let s0 = V.norm(V.cross(uaDir, f0)); if (s0[1] < 0) s0 = V.scale(s0, -1);
const D2R = Math.PI / 180;
const d = (ph) => V.add(V.scale(f0, Math.cos(ph * D2R)), V.scale(s0, Math.sin(ph * D2R)));
const palm = (ph) => V.add(V.scale(s0, -Math.cos(ph * D2R)), V.scale(f0, Math.sin(ph * D2R)));
const PHI = +(process.env.PHI ?? 8);
const rk = G.rotKeys(base, E, d, palm, PHI, [PHI], { guess: { plane: 10, elev: 20, axial: 0, flex: 90, pron: 90 } });
const N0 = rk.poses.r0.ch.wrist_r.pron, PRO = +(process.env.PRO ?? 75), SUP = +(process.env.SUP ?? 75);
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {};
FS.forEach((f, i) => { const q = clone(rk.poses.r0); q.ch.wrist_r = { pron: r1(N0 + PRO - (PRO + SUP) * f), flex: 0, dev: 0 }; poses[`s${i}`] = q; });
const kf = B.seqFrames(meta, [['setup', []], ['supinate', ['s1', 's2', 's3', 's4']], ['top', []], ['pronate', ['s3', 's2', 's1', 's0']], ['reset', []]], 's0');
const ex = H.module_(meta, [], poses, kf);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0] - 4), 0, r1(W0.pelvis.p[2])], size: [190, 0.6, 62] }, B.dbProp('r', [26, 10, 10])];
ex.checks.stillJoints = ['pelvis', 'elbow_r'];
const Wa = L.fk(poses.s0), Wb = L.fk(poses.s4);
B.kin(ex, {
  'Forearm rotation': [`Palm toward the feet (pron ${poses.s0.ch.wrist_r.pron}, thumb-up neutral at ${N0})`, `Palm toward the head (pron ${poses.s4.ch.wrist_r.pron}): ${PRO + SUP}° of rotation`],
  'Elbow position': [`Elbow ${B.deg(B.elbowAng(Wa))}, upper arm resting on the ribs`, 'Unchanged (only the forearm turns)'],
  'Body position': [`On the left side, hips ${G.deg(base.ch.hip_l.flex)}, knees ${G.deg(base.ch.knee_l.flex)}, left hand under the head`, 'Unchanged'],
  Tempo: ['Pause 0.6 s', '1.5 s up, 0.3 s hold, 2.0 s back'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [26, 10] }], planted: [], log: { err: rk.err, n0: N0 } });
