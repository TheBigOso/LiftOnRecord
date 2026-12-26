// Dumbbell Around Pullover:
// lying along a flat bench, head near its end, glutes on the seat, feet planted
// (leg contacts). A light dumbbell in each hand, palms up, arms long (soft fixed elbows) out beside the thighs just below the
// level of the bench. The arms sweep out to the sides in a wide half circle, about level with the back, and on past the
// head until the dumbbells nearly meet behind it (the pullover position), then sweep back the same way to the thighs.
// Bilateral. Bench base from b3-chest.js benchBase; arm keys solved with b3-shoulders.js solveArm from upper-arm
// directions in the trunk frame; left arm mirrored.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const P = require('./families/b4-benchpress');
const F3 = require('./families/b3-shoulders');
const G = require('./families/gear-g3attach');
const { GV } = require('./families/b8-18');
const meta = require('./families/b8-18').gmeta({
  id: 'dumbbell-around-pullover', name: 'Dumbbell Around Pullover', url: GV(1354, 'dumbbell-around-pullover'),
  aliases: ['Lying dumbbell around the world', 'Around-the-world pullover', 'Bench around the world with dumbbells'],
  bodyPart: 'Chest', secondary: ['Shoulders (deltoids)', 'Back (latissimus dorsi)'], equipment: ['Dumbbell', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder)', plane: 'Frontal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 30, label: '3/4' }, top: { yaw: 10, pitch: 72, label: 'Top' } },
  muscles: { target: G.both('pec', 'lat_deltoid'), synergist: G.both('ant_deltoid', 'lats', 'serratus', 'infraspinatus'), stabilizer: [...G.both('triceps', 'forearm_flexors'), 'core'], lengthened: G.both('pec', 'lats') },
  notes: { pec_r: 'Brings the arm back in toward the body at both ends of the arc (clinical opinion).', pec_l: 'Brings the arm back in toward the body at both ends of the arc (clinical opinion).', lat_deltoid_r: 'Carries the arm through the middle of the arc (clinical opinion).', lat_deltoid_l: 'Carries the arm through the middle of the arc (clinical opinion).', ant_deltoid_r: 'Works with the palm up as the arm passes the head.', ant_deltoid_l: 'Works with the palm up as the arm passes the head.', lats_r: 'Stretched overhead; pulls the arm back down from the pullover position (clinical opinion).', lats_l: 'Stretched overhead; pulls the arm back down from the pullover position (clinical opinion).', serratus_r: 'Holds the shoulder blade on the ribs overhead.', serratus_l: 'Holds the shoulder blade on the ribs overhead.', infraspinatus_r: 'Turns the arm out so the palm stays up.', infraspinatus_l: 'Turns the arm out so the palm stays up.', triceps_r: 'Keeps the elbow long.', triceps_l: 'Keeps the elbow long.', forearm_flexors_r: 'Grip the handle.', forearm_flexors_l: 'Grip the handle.', core: 'Keeps the ribs down and the low back on the bench as the arms go overhead.' },
  breathing: { pattern: 'Breathe in as the arms sweep overhead, out as they come back to the thighs.', cadence: 'About 2.4 s each way' },
  rx: { reps: '8-12', tempo: '2-1-2-1', progression: 'Slightly heavier dumbbells, keeping the arc smooth' },
  phases: [
    { id: 'setup', label: 'Arms by the thighs', end: 0.8, cue: 'Lie along a flat bench, head near the end, feet planted. Light dumbbells beside the thighs, palms up, arms long with soft elbows.', w: 0.15 },
    { id: 'around', label: 'Sweep overhead', end: 3.2, breath: 'inhale', cue: 'Breathe in and sweep the arms out to the sides in a wide half circle, about level with the bench, and on past the head.', w: 0.8 },
    { id: 'stretch', label: 'Behind the head', end: 3.7, cue: 'Dumbbells nearly meet behind the head; ribs down, low back on the bench.', w: 0.7 },
    { id: 'back', label: 'Sweep back', end: 6.1, breath: 'exhale', cue: 'Breathe out and sweep the arms back the same way to the thighs.', w: 0.6 },
    { id: 'reset', label: 'Reset', end: 6.7, cue: 'Arms by the thighs, elbows still soft; repeat.', w: 0.15 },
  ],
  mistakes: [['Letting the arms drop far below the bench', 'Keep the arms about level with the back; only light dumbbells.'], ['Bending the elbows to make it easier', 'Keep the same soft elbow bend all the way round.'], ['Arching the low back overhead', 'Brace the abs and keep the ribs down; shorten the arc if needed.'], ['Rushing the arc', 'Move slowly and evenly, about 2 s each way.']],
  kin: [['Shoulder abduction (arc)', 'From about 20 degrees (arms by the thighs) to about 165 degrees overhead; healthy adults have roughly 170-180 degrees of shoulder elevation (Soucie 2011)', ['soucie2011']], ['Arm level', 'Arms about level with the back, a little below the bench top (clinical opinion)', []], ['Elbow flexion', 'Soft and constant, about 5-15 degrees (clinical opinion)', []], ['Knee flexion (feet planted)', 'Feet flat, knees about 85-90 degrees (clinical opinion)', []], ['Tempo', 'Slow and smooth, about 2-2.5 s each way (clinical opinion)', []]],
  safety: { cautions: ['Use light dumbbells: the long lever loads the front of the shoulder strongly at the sides and overhead.', 'Shoulder pain or instability: shorten the arc or skip.'], modify: ['Stop the arc at shoulder level.'], regressions: ['Lying around the world without dumbbells.'], progressions: ['Slightly heavier dumbbells.', 'Dumbbell pullover.'] },
  act: { pec_r: [0.1, 0.5], pec_l: [0.1, 0.5], lat_deltoid_r: [0.1, 0.55], lat_deltoid_l: [0.1, 0.55], ant_deltoid_r: [0.1, 0.5], ant_deltoid_l: [0.1, 0.5], lats_r: [0.05, 0.45], lats_l: [0.05, 0.45], serratus_r: [0.08, 0.35], serratus_l: [0.08, 0.35], infraspinatus_r: [0.08, 0.3], infraspinatus_l: [0.08, 0.3], triceps_r: [0.1, 0.2], triceps_l: [0.1, 0.2], forearm_flexors_r: [0.15, 0.2], forearm_flexors_l: [0.15, 0.2], core: [0.1, 0.35] },
  props: [{ id: 'bench', kind: 'bench', center: [20, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 }, { id: 'dbR', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_l', grip: 'handle' } }],
  guides: [{ id: 'arc', kind: 'path', joint: 'wrist_r', from: 0.8, to: 3.2, label: 'Wide half circle' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});
const ELBOW = 10, A0 = +(process.env.A0 ?? 22), A1 = +(process.env.A1 ?? 162), DIP = +(process.env.DIP ?? 6), N = 8;
const T = { rest: 0.8, top: 3.2, hold: 3.7, back: 6.1, end: 6.7 };
const bb = C.benchBase(0, { hipX: 2 }), { B, contacts, foot } = bb, base = bb.base;
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0);
let g = { plane: 0, elev: 25, axial: 60, flex: ELBOW, pron: 0 };
function poseAt(f) {
  const a = (A0 + (A1 - A0) * f) * R.DEG, dip = (DIP - 4 * Math.sin(Math.PI * f)) * R.DEG;
  const p = clone(base); p.ch.sc_r = { protract: r1(C.SC.protract + 4 * Math.sin(Math.PI * f)), elevate: r1(-2 + 26 * f * f) };
  const Sh = L.fk(p, contacts).shoulder_r.p;
  const d = V.norm(V.add(V.add(V.scale(F.u, -Math.cos(a) * Math.cos(dip)), V.scale(F.w, Math.sin(a) * Math.cos(dip))), V.scale(F.v, -Math.sin(dip))));
  const wrist = V.add(Sh, V.scale(d, L.reach(ELBOW))), elbow = V.add(Sh, V.scale(V.norm(V.add(d, V.scale(F.v, -0.04))), L.UA));
  const q = F3.solveArm(p, { wrist, elbow, wElbow: 1, palm: F.v, wPalm: 4, guess: g });
  g = F3.armGuess(q); delete q.__err;
  return C.mirrorArm(q);
}
const { poses, keyframes } = G.repDense(poseAt, T, N);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props.find((p) => p.id === 'bench').center = B.prop.center;
let ab = [999, -999], el = [999, -999];
const abOf = (W) => { const F2 = C.trunkFrame(W), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.atan2(V.dot(ua, F2.w), -V.dot(ua, F2.u)) / R.DEG; };
const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }], probe: (W) => { const s = abOf(W), e = C.elbowFlexOf(W); ab = [Math.min(ab[0], s), Math.max(ab[1], s)]; el = [Math.min(el[0], e), Math.max(el[1], e)]; } });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex), d = P.d0, dbT = C.dbAt(Wt, 'r'), dbR0 = C.dbAt(Wr, 'r');
set('Shoulder abduction', 'setup', `${d(abOf(Wr))} (arms beside the thighs)`); set('Shoulder abduction', 'peak', `${d(abOf(Wt))} overhead; ${r1(ab[0])}-${r1(ab[1])}° through the arc`);
set('Arm level', 'setup', `Upper arm ${d(C.armDip(Wr))} below the back plane; dumbbell ${r1(dbR0.c[1])} cm above the floor`); set('Arm level', 'peak', `${d(C.armDip(Wt))} below the back plane overhead; dumbbell centres ${r1(2 * dbT.c[2])} cm apart behind the head`);
set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wr))}`); set('Elbow flexion', 'peak', `${r1(el[0])}-${r1(el[1])}° through the arc`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', 'Arms by the thighs 0.8 s'); set('Tempo', 'peak', '2.4 s round, 0.5 s behind the head, 2.4 s back, 0.6 s reset');
P.finish(ex, 'Dumbbell Around Pullover', { W0, sw, fit: C.benchFit(B, W0) }, `abd ${ab.map(r1)} elbow ${el.map(r1)}`);
