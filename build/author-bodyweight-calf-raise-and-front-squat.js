// Bodyweight Calf Raise and Front Squat: feet hip width, arms straight out in
// front at shoulder height (the bodyweight "front squat" arm position). Squat down until the thighs are about parallel,
// stand back up, then rise onto the balls of the feet in a calf raise, pause, and lower the heels. The feet stay planted
// (they roll about the balls of the feet in the raise). Bilateral.
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');

const meta = M.meta({
  id: 'bodyweight-calf-raise-and-front-squat', name: 'Bodyweight Calf Raise and Front Squat', url: '',
  aliases: ['Squat to calf raise', 'Front squat with heel raise'], bodyPart: 'Thighs (quadriceps)', secondary: ['Calves', 'Hips (glutes)'], equipment: ['Body weight'],
  side: 'bilateral',
  muscles: { target: ['quads_r', 'quads_l', 'calves_r', 'calves_l'], synergist: ['glute_max_r', 'glute_max_l', 'adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { quads: 'Knee extensors lower and raise the body in the squat.', calves: 'Plantar flexors lift the body onto the balls of the feet; straight-knee raises bias the gastrocnemius (Hébert-Losier 2012).', glute_max: 'Hip extensors drive out of the squat.', adductors: 'Adductor magnus assists hip extension.', hamstrings: 'Co-contract to steady the knees.', core: 'Keeps the trunk braced over the feet.', spinal_extensors: 'Hold the chest up in the squat.', ant_deltoid: 'Hold the arms out in front.' },
  breathing: { pattern: 'Inhale down, exhale up; exhale again as you rise onto the toes.', cadence: 'About 1.8 s down, 1.2 s up, 1 s up on the toes, 1 s heels down' },
  rx: { reps: '10-15', progression: 'Hold dumbbells at the shoulders (front squat), or pause on the toes' },
  phases: [
    { id: 'setup', label: 'Stand, arms forward', end: 0.8, cue: 'Stand tall, feet hip width, arms straight out in front at shoulder height.', w: 0.12 },
    { id: 'lower', label: 'Squat down', end: 2.6, breath: 'inhale', cue: 'Sit down between the heels until the thighs are about parallel, chest up.', w: 0.7 },
    { id: 'rise', label: 'Stand up', end: 3.9, breath: 'exhale', cue: 'Drive through the whole foot back to standing.', w: 0.8 },
    { id: 'raise', label: 'Calf raise', end: 4.9, breath: 'exhale', cue: 'Rise onto the balls of the feet as high as you can.', w: 1 },
    { id: 'heels', label: 'Heels down', end: 5.9, breath: 'inhale', cue: 'Lower the heels slowly.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 6.4, cue: 'Stand tall; repeat.', w: 0.12 },
  ],
  mistakes: [['Heels lifting in the squat', 'Sit back and keep the whole foot down until you stand.'], ['Rolling to the outside of the feet in the raise', 'Push through the big toes.'], ['Arms dropping', 'Keep the arms level.'], ['Dropping the heels', 'Lower over about 1 s.']],
  kin: [['Knee flexion', 'Thighs about parallel, about 90-100 degrees (Straub 2024)', ['straub2024']], ['Trunk inclination', 'Fairly upright with the arms forward (clinical opinion)', []], ['Calf raise', 'Heels as high as possible with straight knees (Hébert-Losier 2012)', ['heberlosier2012']], ['Tempo', 'Controlled squat, 1 s raise and lower (clinical opinion)', []]],
  safety: { modify: ['Knee pain: squat only as deep as is pain free.', 'Balance concerns: hold a support for the calf raise.'], regressions: ['Squat to a box, then the calf raise.'], progressions: ['Dumbbells at the shoulders.', 'Pause 2 s on the toes.'] },
  act: { quads: [0.1, 0.75], calves: [0.12, 0.8], glute_max: [0.08, 0.6], adductors: [0.06, 0.35], hamstrings: [0.06, 0.3], core: [0.12, 0.35], spinal_extensors: [0.1, 0.35], ant_deltoid: [0.15, 0.25] },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 100], label: 'Thighs about parallel' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 90, max: 110 } },
});

const F = makeSingle({ toe: 8, half: 10 });
const arms = (p) => M.armsFK(p, { plane: 84, elev: 84, elbow: 6, sc: { protract: 8, elevate: 4 } });
const KB = +(process.env.KB || 100);
const key = (knee, heel, pitch, comX, spine) => M.squatKey(F, { knee, heel, pitch, comX, spine, arms, half: 10 });
const sp = (f) => ({ l5: r1(-4 * f), t12: r1(-2 * f), t6: r1(2 * f) });
const poses = {
  stand: key(4, 0, 0, 4), s33: key(35, 0, -10, 5, sp(0.33)), s66: key(70, 0, -24, 3.5, sp(0.66)), bottom: key(KB, 0, -36, 2, sp(1)), settle: key(KB - 1.5, 0, -36, 2, sp(1)),
  h12: key(4, 12, 0, 8), h24: key(4, 24, 0, 10), h36: key(4, 36, 0, 12),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.4, pose: 's33' }, { t: 2.0, pose: 's66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' },
  { t: 3.35, pose: 's66' }, { t: 3.65, pose: 's33' }, { t: 3.9, pose: 'stand' }, { t: 4.2, pose: 'h12' }, { t: 4.5, pose: 'h24' }, { t: 4.8, pose: 'h36' }, { t: 5.1, pose: 'h36' },
  { t: 5.4, pose: 'h24' }, { t: 5.65, pose: 'h12' }, { t: 5.9, pose: 'stand' }, { t: 6.4, pose: 'stand' }];
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wh = F.fk(poses.h36);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°, ankle dorsiflexion ≈${Math.round(dorsiOf(Wb, 'r'))}°`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° at the bottom`);
set('Calf raise', 'setup', 'Heels down'); set('Calf raise', 'peak', `Feet rolled 36° onto the balls, ankles ${r1(Wh.ankle_r.p[1] - Ws.ankle_r.p[1])} cm higher`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.0 s up, 0.9 s raise, 0.3 s hold, 0.8 s down');
console.log(`Bodyweight Calf Raise and Front Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} dorsiB ${r1(dorsiOf(Wb, 'r'))} comB ${com(Wb).map(r1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
