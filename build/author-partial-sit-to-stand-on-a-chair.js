// Partial Sit To Stand on a Chair:
// sitting on the front of a sturdy chair, feet hip width, arms reaching forward. Lean forward and push through
// the feet until the hips lift off the seat and the thighs are about halfway to standing, pause, then lower back to the
// seat with control: a part-range sit to stand that stays in the bottom half. Both feet planted; bilateral. Built on the squat family (build/families/squat.js); the seat height is taken
// from the rig buttocks at the bottom pose so the athlete sits on the seat top.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const SQ = require('./families/squat');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'partial-sit-to-stand-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Partial Sit To Stand on a Chair', url: '',
  aliases: ['Half sit to stand', 'Chair hover lift-off', 'Partial chair stand'], bodyPart: 'Thighs (quadriceps and glutes)', secondary: ['Hamstrings', 'Core'], equipment: ['Chair'],
  mechanics: 'Compound (knee and hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...G.both('quads', 'glute_max')], synergist: G.both('hamstrings', 'adductors'), stabilizer: ['core', ...G.both('spinal_extensors', 'calves', 'ant_deltoid')], lengthened: [] },
  notes: { quads_r: 'Straighten the knees to stand (Escamilla 1998).', quads_l: 'Straighten the knees to stand (Escamilla 1998).', glute_max_r: 'Extends the hip to stand up (Neto 2020).', glute_max_l: 'Extends the hip to stand up (Neto 2020).', hamstrings_r: 'Help extend the hip (clinical opinion).', hamstrings_l: 'Help extend the hip (clinical opinion).', adductors_r: 'Help extend the hip from the bottom (clinical opinion).', adductors_l: 'Help extend the hip from the bottom (clinical opinion).', core: 'Braces the trunk (clinical opinion).', spinal_extensors_r: 'Keep the back flat in the forward lean (clinical opinion).', spinal_extensors_l: 'Keep the back flat in the forward lean (clinical opinion).', calves_r: 'Balance over the feet (clinical opinion).', calves_l: 'Balance over the feet (clinical opinion).', ant_deltoid_r: 'Hold the arms forward as a counterweight (clinical opinion).', ant_deltoid_l: 'Hold the arms forward as a counterweight (clinical opinion).' },
  sources: ['neto2020'],
  breathing: { pattern: 'Breathe out as the hips lift, breathe in as you lower back to the seat.', cadence: 'About 1.2 s up, 0.4 s pause, 1.4 s down' },
  rx: { reps: '8-15', tempo: '1-0-1-1', load: 'Bodyweight', progression: 'Longer pause off the seat, then full sit to stand' },
  phases: [
    { id: 'setup', label: 'Sit at the front of the seat', end: 0.8, cue: 'Sit near the front of the chair, feet hip width and a little behind the knees, arms reaching forward.', w: 0.2 },
    { id: 'up', label: 'Lift off halfway', end: 2.0, breath: 'exhale', cue: 'Lean forward, nose over toes, and breathe out as the hips lift off the seat about halfway up.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.4, breath: 'hold', cue: 'Pause with the weight in the whole foot.', w: 1 },
    { id: 'down', label: 'Lower to the seat', end: 3.8, breath: 'inhale', cue: 'Breathe in and lower slowly back to the seat.', w: 0.3 },
    { id: 'reset', label: 'Seated', end: 4.4, cue: 'Touch down lightly; repeat.', w: 0.2 },
  ],
  mistakes: [['Dropping onto the seat', 'Lower slowly all the way down.'], ['Knees caving in', 'Push the knees out in line with the toes.'], ['Rocking back to build momentum', 'Lean forward first, then stand.'], ['Heels lifting', 'Keep the whole foot on the floor.']],
  kin: [['Knee flexion', 'From about 90-105 degrees seated to about 60-75 degrees at the top of the partial range (clinical opinion)', ['escamilla1998']], ['Trunk inclination', 'About 30-45 degrees forward as the hips leave the seat (clinical opinion)', []], ['Seat height', 'Standard chair, about 43-48 cm', []], ['Tempo', 'About 1.2 s up, 0.4 s pause, 1.4 s down (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot slide; put its back against a wall.', 'Dizziness on standing: pause before walking away.'], modify: ['Use the hands on the thighs or armrests to help.'], regressions: ['Higher seat (cushion on the chair).', 'Partial sit to stand.'], progressions: ['Lower seat.', 'Hold a weight at the chest.', 'Single-leg sit to stand.'] },
  act: { quads_r: [0.05, 0.65], quads_l: [0.05, 0.65], glute_max_r: [0.05, 0.6], glute_max_l: [0.05, 0.6], hamstrings_r: [0.05, 0.3], hamstrings_l: [0.05, 0.3], adductors_r: [0.05, 0.3], adductors_l: [0.05, 0.3], core: [0.1, 0.3], spinal_extensors_r: [0.1, 0.35], spinal_extensors_l: [0.1, 0.35], calves_r: [0.1, 0.2], calves_l: [0.1, 0.2], ant_deltoid_r: [0.15, 0.25], ant_deltoid_l: [0.15, 0.25] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.0, label: 'Hips lift off the seat' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const KB = +(process.env.KB || 102);
const { ex: e0, report: r, contacts, poses } = SQ.author({
  stance: 12, toe: 10, kneeTop: 4, kneeBottom: KB, pitchBottom: -36, backBottom: -26, kneeOut: 1, spine: { l5: -2, t12: -1, t6: 1 }, arms: 'forward', lead: 1.4, settle: 0.6,
  topPose: 'half', depths: { stand: 0, bottom: 1, b90: 0.9, b75: 0.75, b60: 0.6, half: 0.48, half2: 0.47 },
  keyframes: [{ t: 0, pose: 'bottomSettle' }, { t: 0.6, pose: 'bottomSettle' }, { t: 0.8, pose: 'bottom' }, { t: 1.1, pose: 'b90' }, { t: 1.4, pose: 'b75' }, { t: 1.7, pose: 'b60' }, { t: 2.0, pose: 'half' }, { t: 2.4, pose: 'half2' },
    { t: 2.8, pose: 'b60' }, { t: 3.15, pose: 'b75' }, { t: 3.5, pose: 'b90' }, { t: 3.8, pose: 'bottom' }, { t: 4.1, pose: 'bottomSettle' }, { t: 4.4, pose: 'bottomSettle' }],
}, meta);
const ex = H.module_(meta, contacts, poses, e0.keyframes);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.half, contacts);
const SEAT_Y = r1(Math.min(H.bottomOf(Wb, 'buttock_r'), H.bottomOf(Wb, 'buttock_l'))), lp = H.lowPoint(Wb, 'buttock_r');
const chair = F.chair({ axis: 'x', backX: r1(lp[0] - 22), seatH: SEAT_Y, depth: 34, width: 44, backTop: 88 }); ex.props = chair;
const rep = F.scan(ex, { planted: ['leg_r', 'leg_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|calf|shank)/ });
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${r.knee[1]}° seated`); set('Knee flexion', 'peak', `≈${Math.round(SQ.kneeOf(Wt, 'r'))}° at the top of the partial range`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkBottom)}° forward at lift-off`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkTop)}° at the top of the partial range`);
set('Seat height', 'setup', `${SEAT_Y} cm seat (top under the buttocks at the bottom)`); set('Seat height', 'peak', 'Buttocks on the seat');
set('Tempo', 'setup', 'Seated 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s pause, 1.4 s down');
ex.checks.measure = { name: 'kneeFlexion', min: KB - 8, max: KB + 10 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ knee: r.knee, feet: r.feet, dorsi: r.dorsi, floor: r.floor })} seat ${SEAT_Y} ${JSON.stringify(rep)}`);
F.report(ID, rep, [rep.box.d < -1.5 && `body into the chair ${JSON.stringify(rep.box)}`, r.feet > 0.05 && 'feet move']);
