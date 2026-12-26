// Seated Alternate Knee Extension on Chair:
// sitting tall on the front half of a chair, hands on the seat beside the hips, feet flat. Straighten the right
// knee until the leg is nearly straight and level with the thigh, squeeze the front of the thigh for a moment, lower the
// foot back to the floor, then do the left. The thigh stays on the seat (hip angle unchanged). Both sides in one loop.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'seated-alternate-knee-extension-on-chair';
const meta = G.meta({
  id: ID, name: 'Seated Alternate Knee Extension on Chair', url: '',
  aliases: ['Seated leg extension on a chair', 'Chair knee extension', 'Seated alternating leg straightening'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors'], equipment: ['Chair'],
  mechanics: 'Isolation (knee extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: G.both('quads'), synergist: G.both('hip_flexors'), stabilizer: ['core', ...G.both('forearm_flexors')], lengthened: G.both('hamstrings') },
  notes: { quads_r: 'Straightens the knee; works hardest near full extension in open-chain knee extension (Escamilla 1998).', quads_l: 'Straightens the knee (Escamilla 1998).', hip_flexors_r: 'Hold the thigh down on the seat as the shin rises (clinical opinion).', hip_flexors_l: 'Hold the thigh in place (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', forearm_flexors_r: 'Light grip on the seat (clinical opinion).', forearm_flexors_l: 'Light grip on the seat (clinical opinion).', hamstrings_r: 'Lengthen as the knee straightens (clinical opinion).', hamstrings_l: 'Lengthen as the knee straightens (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the leg straightens, breathe in as the foot comes down.', cadence: 'About 1 s up, 0.5 s squeeze, 1.2 s down per leg' },
  rx: { reps: '10-15 per leg', tempo: '1-1-2-0', load: 'Bodyweight; an ankle weight makes it harder', progression: 'Longer squeeze at the top, then an ankle weight' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall on the front half of a sturdy chair, hands on the seat, feet flat and hip width apart.', w: 0.05 },
    { id: 'rightUp', label: 'Right knee straightens', end: 1.6, breath: 'exhale', cue: 'Breathe out and straighten the right knee until the leg is nearly level with the thigh.', w: 1 },
    { id: 'rightHold', label: 'Squeeze', end: 2.1, breath: 'hold', cue: 'Squeeze the front of the thigh; toes point up, thigh stays on the seat.', w: 1 },
    { id: 'rightDown', label: 'Lower the right foot', end: 3.3, breath: 'inhale', cue: 'Breathe in and lower the foot slowly back to the floor.', w: 0.05 },
    { id: 'leftUp', label: 'Left knee straightens', end: 4.3, breath: 'exhale', cue: 'Now straighten the left knee the same way.', w: 1 },
    { id: 'leftHold', label: 'Squeeze', end: 4.8, breath: 'hold', cue: 'Squeeze and hold the trunk still.', w: 1 },
    { id: 'leftDown', label: 'Lower the left foot', end: 6.0, breath: 'inhale', cue: 'Lower the left foot slowly; keep alternating.', w: 0.05 },
  ],
  mistakes: [['Leaning back to lift the leg', 'Stay tall; lift only as high as the knee straightens.'], ['Kicking the leg up fast', 'Straighten under control and pause.'], ['Lifting the thigh off the seat', 'Keep the thigh down; only the shin moves.'], ['Dropping the foot', 'Lower it slowly.']],
  kin: [['Knee flexion', 'From about 75-90 degrees seated to near straight (0-15 degrees) (clinical opinion)', ['escamilla1998']], ['Hip flexion', 'Unchanged, about 80-90 degrees (thigh on the seat)', []], ['Trunk', 'Tall, no backward lean (clinical opinion)', []], ['Tempo', 'About 1 s up, 0.5 s hold, 1.2 s down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Knee pain: shorten the range near full extension (clinical opinion).'], modify: ['Smaller range if the knee is sore.'], regressions: ['Partial knee extension.'], progressions: ['Ankle weight.', 'Longer hold at the top.'] },
  act: { quads_r: [0.06, 0.6], quads_l: [0.06, 0.6], hip_flexors_r: [0.05, 0.25], hip_flexors_l: [0.05, 0.25], core: [0.1, 0.18], forearm_flexors_r: [0.08, 0.12], forearm_flexors_l: [0.08, 0.12] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.6, label: 'Right foot rises as the knee straightens' }],
  checks: { stillJoints: ['pelvis', 'wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});

const S = F.seated({ lean: 0 });
const { pose: base, HAND } = F.handsOnSeat(S.pose, S);
const L0 = F.legOf(base, 'r'), KNEE1 = 8;
const at = (f) => { const p = clone(base); F.leg(p, 'r', L0.hip.flex, L0.knee + (KNEE1 - L0.knee) * f, { dorsi: L0.ankle.dorsi + (8 - L0.ankle.dorsi) * f }); return p; };
const poses = { rest: base, top: at(1), hold: at(1.02) };
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const kf = [{ t: 0, pose: 'rest' }, { t: ph('setup').end, pose: 'rest' }];
const up = F.sweep(at, 'u', ph('rightUp').start, ph('rightUp').end, 4), dn = F.sweep(at, 'd', ph('rightDown').start, ph('rightDown').end, 4, { from: 1, to: 0 });
Object.assign(poses, up.poses, dn.poses);
kf.push(...up.kf, { t: +((ph('rightHold').start + ph('rightHold').end) / 2).toFixed(2), pose: 'hold' }, { t: ph('rightHold').end, pose: 'top' }, ...dn.kf);
for (const k of Object.keys(poses)) if (k !== 'rest') poses[`m_${k}`] = F.mirror(poses[k]);
const shift = ph('leftUp').start - ph('rightUp').start;
kf.push(...kf.filter((k) => k.t > ph('setup').end && k.pose !== 'rest').map((k) => ({ t: +(k.t + shift).toFixed(3), pose: `m_${k.pose}` })));
kf.push({ t: meta.timeline.duration, pose: 'rest' });
kf.sort((a, b) => a.t - b.t);
// the last right-down key is the rest pose; use rest itself there
for (const k of kf) if (k.pose === 'd4' || k.pose === 'm_d4') k.pose = 'rest';
delete poses.d4; delete poses.m_d4;
const ex = H.module_(meta, F.ARMS, poses, kf);
for (const p of Object.values(ex.poses)) p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
const chair = F.seatChair(S); ex.props = chair;
const rep = F.scan(ex, { planted: ['arm_r', 'arm_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|hand|thumb|forearm)/ });
const Wt = L.fk(poses.top, F.ARMS), W0 = L.fk(base, F.ARMS);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° seated`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° (foot ${Math.round(Wt.ankle_r.p[1] - W0.ankle_r.p[1])} cm up)`);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}°`); set('Hip flexion', 'peak', 'Unchanged');
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Upright');
set('Tempo', 'setup', `${ph('setup').end} s set`); set('Tempo', 'peak', '1.0 s up, 0.5 s squeeze, 1.2 s down, then the other leg');
ex.checks.measure = { name: 'kneeFlexion', min: 65, max: 90 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`]);
