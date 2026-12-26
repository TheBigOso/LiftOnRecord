// Seated Single Leg Hugging Knee Flexion: seated tall at the front of a bench
// (chair height), left foot flat. Lift the right thigh toward the chest and hold it with both hands clasped under the thigh
// just above the knee; with the thigh held still, straighten the knee to lift the foot forward, then bend it back as far as
// is comfortable and repeat. The hands keep the hip still so the knee works alone through its range. Authored on the right.
const M = require('./families/b7-32');
const { L, H } = M;
const { V, r1, clone } = L;
const G = require('./families/gear-g3attach');

const meta = M.meta({
  id: 'seated-single-leg-hugging-knee-flexion', name: 'Seated Single Leg Hugging Knee Flexion', url: '',
  aliases: ['Seated knee bends with the thigh held', 'Thigh-hug knee extension and flexion'], bodyPart: 'Thighs (quadriceps, hamstrings)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Bench or chair'],
  mechanics: 'Isolation (knee flexion and extension)', cam: 'side',
  muscles: { target: ['quads_r', 'hamstrings_r'], synergist: ['hip_flexors_r', 'biceps_r', 'biceps_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { quads_r: 'Straighten the knee against the weight of the shank with the thigh held up (clinical opinion).', hamstrings_r: 'Bend the knee back under control at the end of each rep (clinical opinion).', hip_flexors_r: 'Help hold the thigh up toward the chest.', biceps: 'The hands hug the thigh up.', core: 'Keeps the trunk steady on the seat.', spinal_extensors: 'Keep the back tall while hugging the thigh.' },
  breathing: { pattern: 'Exhale as the knee straightens, inhale as it bends.', cadence: 'About 1.2 s out, 0.5 s hold, 1.5 s back' },
  rx: { reps: '10-15 per leg', tempo: '1-0.5-1.5-0', progression: 'Longer hold with the knee straight, then an ankle weight' },
  phases: [
    { id: 'setup', label: 'Hug the thigh', end: 0.8, cue: 'Sit tall, lift the right thigh and clasp the hands under it just above the knee.', w: 0.2 },
    { id: 'up', label: 'Straighten the knee', end: 2.0, breath: 'exhale', cue: 'Breathe out and straighten the knee, thigh held still.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.5, cue: 'Hold the knee almost straight.', w: 1 },
    { id: 'down', label: 'Bend back', end: 4.0, breath: 'inhale', cue: 'Breathe in and bend the knee back as far as is comfortable.', w: 0.35 },
    { id: 'reset', label: 'Reset', end: 4.8, cue: 'Keep hugging the thigh; repeat, then switch legs.', w: 0.2 },
  ],
  mistakes: [['Letting the thigh drop', 'Keep hugging it toward the chest.'], ['Rounding the back', 'Sit tall and bring the thigh up to you.'], ['Kicking the foot', 'Move smoothly both ways.'], ['Forcing the bend', 'Bend only as far as is comfortable.']],
  kin: [['Knee flexion', 'From about 100 degrees bent to nearly straight (clinical opinion)', []], ['Hip', 'Thigh held up toward the chest, about 110-120 degrees of flexion (clinical opinion)', []], ['Tempo', 'Controlled both ways (clinical opinion)', []]],
  sources: ['escamilla1998'],
  safety: { cautions: ['After knee surgery follow the range your clinician sets.'], modify: ['Hamstring tightness: let the knee stay a little bent at the top.'], regressions: ['Seated knee extension with the thigh on the seat.'], progressions: ['Ankle weight.'] },
  act: { quads_r: [0.06, 0.45], hamstrings_r: [0.12, 0.08], hip_flexors_r: [0.2, 0.3], biceps: [0.12, 0.15], core: [0.08, 0.12], spinal_extensors: [0.1, 0.14] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Foot swings forward' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [5, 20], label: 'Knee almost straight' }],
  checks: { stillJoints: ['pelvis', 'ankle_l', 'knee_r'], plantedContacts: ['leg_l'] },
});

const K0 = +(process.env.K0 || 100), K1 = 12;
const S = G.seatedBase({ half: 11, toe: 4, hipAbd: 3, pitch: -8, handBack: 14, benchLen: 70 });
const contacts = [S.contacts.legs[1]];
let base = clone(S.pose);
base.ik = { leg_l: { target: S.FOOT.l.slice(), weight: 1 } };
base = H.fitLeg(base, 'l', S.contacts.legs[1], S.FOOT.l, { rot: -4 });
base.ch.hip_r = { flex: 118, abd: 6, rot: -4 };
base.ch.spine_t12 = { rot: 0, flex: 6, latFlex: 0 }; base.ch.spine_t6 = { rot: 0, flex: 6, latFlex: 0 };
base.ch.sc_r = { protract: 10, elevate: 0 }; base.ch.sc_l = { protract: 10, elevate: 0 };
// hands clasped under the thigh just above the knee (solved once; the thigh does not move)
const Wb = L.fk(base, contacts), thighPt = V.lerp(Wb.hip_r.p, Wb.knee_r.p, 0.78);
const under = [thighPt[0] - 1, thighPt[1] - 9.5, thighPt[2]];
base = M.armR(base, [under[0] - 2, under[1], under[2] + 7], { wrist: { pron: 80, flex: 10, dev: 0 }, guess: [60, 50, 0] });
base = M.armL(base, [under[0] + 2, under[1] - 1, under[2] - 5], { wrist: { pron: 80, flex: 10, dev: 0 }, guess: [60, 50, 0] });
const Wh = L.fk(base, contacts);
const handErr = [V.len(V.sub(Wh.wrist_r.p, [under[0] - 2, under[1], under[2] + 7])), V.len(V.sub(Wh.wrist_l.p, [under[0] + 2, under[1] - 1, under[2] - 5]))].map(r1);
function poseAt(f) {
  const p = clone(base);
  p.ch.knee_r = { flex: r1(K0 + (K1 - K0) * f) }; p.ch.ankle_r = { dorsi: r1(-15 + 20 * f) };
  return p;
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 2.0, hold: 2.5, back: 4.0, end: 4.8 });
const ex = M.module_(meta, contacts, poses, keyframes);
ex.props = [S.bench.prop];
// the swinging foot must stay clear of the seat (front edge and top) and the floor
const bp = S.bench.prop, front = bp.center[0] + bp.size[0] / 2, top = bp.size[1];
let footMin = 1e9, seatGap = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_l'], probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); for (const j of ['ankle_r', 'toe_r']) { const q = W[j].p; if (q[1] < top + 6) seatGap = Math.min(seatGap, q[0] - front); } } });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Hip', 'setup', `≈${base.ch.hip_r.flex}° (joint channel), thigh hugged`); set('Hip', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Hug 0.8 s'); set('Tempo', 'peak', '1.2 s out, 0.5 s hold, 1.5 s back');
ex.checks.measure = { name: 'kneeFlexion', min: K0 - 4, max: K0 + 4 };
console.log(`Seated Single Leg Hugging Knee Flexion: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} seatGap ${r1(seatGap)} handErr ${handErr}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (footMin < 0.5 || seatGap < 1) { console.error('FAIL: moving foot hits the floor or the seat'); process.exitCode = 1; }
if (Math.max(...handErr) > 2) { console.error('FAIL: hands not on the thigh'); process.exitCode = 1; }
