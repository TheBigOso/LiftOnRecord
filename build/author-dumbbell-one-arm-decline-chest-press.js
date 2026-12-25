// Dumbbell One Arm Decline Chest Press.
// Lying on a 25-degree decline bench (gear pack decline_bench, head low, feet hooked under the roller). One
// dumbbell in the right hand beside the lower chest, overhand grip (palm toward the feet), forearm vertical, elbow about 50
// degrees from the trunk; the left hand rests on the stomach. Press straight up until the arm is straight over the
// shoulder, then lower under control. Built by g3-benches.declineArms (both arms solved, then the left arm is set to rest
// on the stomach and its dumbbell removed). Authored on the right.
const L = require('./lib');
const { V, R, r1, clone } = L;
const G = require('./families/g3-benches');
const B = require('./families/b8-43');
const { S, H } = B;

const meta = B.meta({
  id: 'dumbbell-one-arm-decline-chest-press', name: 'Dumbbell One Arm Decline Chest Press', url: '',
  aliases: ['Single-arm decline dumbbell press', 'One-arm decline dumbbell bench press'],
  bodyPart: 'Chest (lower pectoralis)', secondary: ['Upper arms (triceps)', 'Shoulders (front deltoid)', 'Core (obliques)'], equipment: ['Dumbbell (one)', 'Decline bench'],
  difficulty: 'Intermediate', mechanics: 'Compound (horizontal press)', plane: 'Transverse', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['triceps_r', 'ant_deltoid_r'], stabilizer: ['obliques*', 'core', 'serratus_r', 'infraspinatus_r'] },
  notes: { pec_r: 'Main mover; the decline angle favours the lower (sternal) fibres in bench press EMG (Rodriguez-Ridao 2020 tested inclinations).', triceps_r: 'Straightens the elbow at the top.', ant_deltoid_r: 'Assists shoulder flexion and horizontal adduction.',
    'obliques*': 'Resist the trunk rolling toward the loaded side (clinical opinion; one-arm pressing raises trunk demand, Saeterbakken 2012).', core: 'Keeps the trunk flat on the decline.', serratus_r: 'Protracts the shoulder blade at the top.', infraspinatus_r: 'Rotator cuff: steadies the shoulder.' },
  breathing: ['Breathe in as the dumbbell lowers, breathe out as you press.', 'About 2 s down, 1.2 s up'],
  rx: ['3', '8-12 each arm', 'Controlled, about 2 s down and 1 s up', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Arm straight up', 0, 0.6, 'inhale', 0.3, 'Lie on the decline bench with your feet hooked. Dumbbell straight up over the right shoulder, palm toward your feet; left hand on your stomach.'],
    ['lower', 'Lower beside the chest', 0.6, 2.6, 'inhale', 0.7, 'Lower the dumbbell beside the lower chest, elbow about 45-60 degrees from the body, forearm vertical.'],
    ['bottom', 'Bottom', 2.6, 2.8, 'hold', 0.8, 'Brief pause; shoulders stay on the bench.'],
    ['press', 'Press', 2.8, 4.0, 'exhale', 1, 'Press straight up until the arm is straight over the shoulder.'],
    ['reset', 'Reset', 4.0, 4.6, 'hold', 0.3, 'Brief pause and repeat; switch arms after the set.']],
  mistakes: [['Rolling toward the dumbbell', 'Brace the trunk and keep both shoulders on the bench.'], ['Elbow flared straight out to the side', 'Keep the elbow about 45-60 degrees from the body.'], ['Bouncing at the bottom', 'Pause briefly, then press.']],
  kin: [['Elbow flexion', 'From about 90 degrees at the bottom to straight (clinical opinion)'], ['Bench angle', 'Decline about 15-30 degrees (Rodriguez-Ridao 2020)', ['rodriguez2020']], ['Elbow position', 'About 45-60 degrees from the trunk (clinical opinion)']],
  sources: ['rodriguez2020', 'saeterbakken2012'],
  safety: { cautions: ['Get into and out of the decline with the dumbbell held against the chest; have a spotter for heavy loads.', 'Head-down positions are not advised with uncontrolled high blood pressure or glaucoma.'], modify: ['Use a flat bench.'], regressions: ['One-arm flat dumbbell press.', 'Two-arm decline dumbbell press.'], progressions: ['Slower lowering.', 'Alternating arms.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 2.8, to: 4.0, label: 'Press' }],
});
// match the decline family's meta conventions (contacts / checks are set by declineArms through meta.checks)
const FS = [0, 0.25, 0.5, 0.75, 1], names = FS.map((f, i) => `k${i}`);
const keys = (c) => {
  const out = {}, up = c.up, Z = c.Z, head = c.head, rf = c.gripReach(0) - L.UA;
  const eDir = V.norm(V.add(V.add(V.scale(c.n, -0.55), V.scale(Z, 0.72)), V.scale(head, -0.42)));
  const E0 = V.add(c.S, V.scale(eDir, L.UA)), g0 = V.add(E0, V.scale(up, rf)), g1 = V.add(c.S, V.add(V.scale(up, c.gripReach(6)), [0, 0, -2]));
  FS.forEach((f, i) => {
    const k = B.ss(1 - f), g = V.lerp(g1, g0, 1 - k);
    const E = f > 0.01 ? B.F.elbowFor(c.S, V.sub(g, V.scale(up, 7)), eDir) : B.F.elbowFor(c.S, V.sub(g, V.scale(up, 7)), V.add(up, V.scale(Z, 0.3)));
    out[names[i]] = { g, palm: V.scale(head, -1), thumb: [0, 0, -1], elbow: E, wElbow: f > 0.01 ? 1 : 0.3 };
  });
  return out;
};
// keys: k0 = top (arm straight) ... k4 = bottom; kfDownUp goes k0 -> k4 over 'lower' and back over 'press'
const ex = G.declineArms(meta, { item: 'dumbbells', keys, kf: G.kfDownUp(meta, names, FS, { down: 'lower', bottom: 'bottom', up: 'press' }) });
// one arm: drop the left dumbbell, left hand on the stomach (solved on the board pose, constant)
ex.props = ex.props.filter((p) => p.id !== 'dbL');
const p0 = ex.poses.k0, W0 = L.fk(p0, ex.contacts);
const u = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), nrmUp = V.norm(V.cross(u, [0, 0, 1])); // body up (chest normal)
const nUp = nrmUp[1] > 0 ? nrmUp : V.scale(nrmUp, -1);
const belly = B.extreme(W0, 'abdomen', nUp);
const rest = B.leftRest(p0, V.add(V.add(belly, V.scale(nUp, 3.5)), [0, 0, -7]).map(r1), V.scale(nUp, -1), { plane: 60, elev: 40, axial: 0, flex: 80, pron: 90 });
const restErr = rest.__err; delete rest.__err;
for (const n in ex.poses) for (const j of ['shoulder', 'elbow', 'wrist']) ex.poses[n].ch[`${j}_l`] = clone(rest.ch[`${j}_l`]);
const rep = S.scan(ex, { planted: ex.checks.plantedContacts, sides: ['r'] });
B.F.gate(meta.exercise.id, rep);
const Wt = L.fk(ex.poses.k0, ex.contacts), Wb = L.fk(ex.poses.k4, ex.contacts), set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wt))}° at the top`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wb))}° beside the chest`);
set('Bench angle', 'setup', '25° decline, head low'); set('Bench angle', 'peak', 'unchanged');
set('Elbow position', 'setup', 'over the shoulder'); set('Elbow position', 'peak', `≈${Math.round(S.humElev(Wb))}° from the trunk axis`);
console.log(`  one-arm: ${JSON.stringify({ restErr, clear: rep.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })}`);
L.write(ex);
