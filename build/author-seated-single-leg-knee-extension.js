// Seated Single Leg Knee Extension: seated tall at the end of a flat bench
// (chair height), hands on the bench beside the hips, left foot flat on the floor. Straighten the right knee until the leg
// is almost straight (thigh stays on the seat), squeeze the quadriceps for a moment, and lower the foot slowly back toward
// the floor. Body weight of the shank only (a common knee rehab exercise). Authored on the right; seat base from
// gear-g3attach.js (seatedBase, the same seat as author-cable-seated-leg-extension.js, without the cable).
const M = require('./families/b7-32');
const { L, H } = M;
const { r1, clone } = L;
const G = require('./families/gear-g3attach');

const meta = M.meta({
  id: 'seated-single-leg-knee-extension', name: 'Seated Single Leg Knee Extension', url: '',
  aliases: ['Seated knee extension (no weight)', 'Sitting leg straightening', 'Long arc quad'], bodyPart: 'Thighs (quadriceps)', equipment: ['Body weight', 'Bench or chair'],
  mechanics: 'Isolation (knee extension)', cam: 'side',
  muscles: { target: ['quads_r'], synergist: ['hip_flexors_r'], stabilizer: ['core'], lengthened: ['hamstrings_r'] },
  notes: { quads_r: 'Open-chain knee extension isolates the quadriceps; the load is highest near full extension (Escamilla 1998).', hip_flexors_r: 'Rectus femoris also crosses the hip and helps hold the thigh down while the knee straightens (clinical opinion).', core: 'Keeps the trunk still on the seat.', hamstrings_r: 'Lengthen as the knee straightens.' },
  breathing: { pattern: 'Exhale as the knee straightens, inhale as it bends.', cadence: 'About 1.2 s up, 1 s hold, 1.8 s down' },
  rx: { reps: '10-20 per leg', tempo: '1-1-2-0', progression: 'Longer hold at the top, then an ankle weight or band' },
  phases: [
    { id: 'setup', label: 'Seated', end: 0.8, cue: 'Sit tall at the front of the seat, both feet flat, hands on the seat beside you.', w: 0.1 },
    { id: 'up', label: 'Straighten the knee', end: 2.0, breath: 'exhale', cue: 'Breathe out and straighten the right knee, toes pulled up.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 3.0, cue: 'Hold with the knee almost straight and squeeze the thigh; thigh stays on the seat.', w: 1 },
    { id: 'down', label: 'Lower slowly', end: 4.8, breath: 'inhale', cue: 'Breathe in and bend the knee slowly back down.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.5, cue: 'Foot just off the floor; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Lifting the thigh off the seat', 'Only the knee moves; keep the thigh down.'], ['Kicking the leg up', 'Straighten smoothly and hold.'], ['Leaning back', 'Sit tall; the hands just steady you.'], ['Dropping the foot', 'Lower over about 2 s.']],
  kin: [['Knee flexion', 'From about 90 degrees to 5-15 degrees (clinical opinion); open-chain extension loads the quadriceps most near extension (Escamilla 1998)', ['escamilla1998']], ['Hip', 'About 90 degrees, thigh on the seat (standard setup)', []], ['Tempo', 'Controlled, hold at the top, slower down (clinical opinion)', []]],
  safety: { cautions: ['Pain at the front of the knee: shorten the range near full extension.'], modify: ['After knee surgery follow the range your clinician sets.'], regressions: ['Smaller range (from 90 to 45 degrees).'], progressions: ['Ankle weight.', 'Cable or lever leg extension.'] },
  act: { quads_r: [0.06, 0.55], hip_flexors_r: [0.05, 0.18], core: [0.06, 0.12] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Shin swings up' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [5, 15], label: 'Knee almost straight' }],
  checks: { stillJoints: ['pelvis', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const K0 = 86, K1 = 8;
const S = G.seatedBase({ half: 11, toe: 4, hipAbd: 3, pitch: 2, handBack: 4, handZ: 22, benchLen: 70 });
const contacts = [...S.contacts.arms, S.contacts.legs[1]];
function poseAt(f) {
  let p = clone(S.pose);
  p.ik = { leg_l: { target: S.FOOT.l.slice(), weight: 1 } };
  p = H.fitLeg(p, 'l', S.contacts.legs[1], S.FOOT.l, { rot: -4 });
  p.ch.hip_r = { flex: 88, abd: 3, rot: -4 }; p.ch.knee_r = { flex: r1(K0 + (K1 - K0) * f) }; p.ch.ankle_r = { dorsi: r1(2 + 8 * f) };
  return G.handsOn(p, S.contacts.arms, S.HAND, { protract: 0, elevate: -4 });
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 2.0, hold: 3.0, back: 4.8, end: 5.5 });
const ex = M.module_(meta, contacts, poses, keyframes);
ex.props = [S.bench.prop];
let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Hip', 'setup', `≈${poses.rest.ch.hip_r.flex}° flexion, seat ${S.bench.prop.size[1]} cm high`); set('Hip', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Seated 0.8 s'); set('Tempo', 'peak', '1.2 s up, 1.0 s hold, 1.8 s down');
ex.checks.measure = { name: 'kneeFlexion', min: K0 - 4, max: K0 + 4 };
console.log(`Seated Single Leg Knee Extension: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands or foot slide'); process.exitCode = 1; }
if (footMin < 0.5) { console.error('FAIL: moving foot scuffs the floor'); process.exitCode = 1; }
