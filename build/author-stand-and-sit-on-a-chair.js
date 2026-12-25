// Stand and Sit on a Chair:
// standing in front of a sturdy chair, feet hip width, arms reaching forward. Push the hips back and bend the knees to
// sit down on the chair with control, settle onto the seat for a moment, then lean forward ("nose over toes") and stand
// back up. Both feet planted; bilateral. Built on the squat family (build/families/squat.js); the seat height is taken
// from the rig buttocks at the bottom pose so the athlete sits on the seat top.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const SQ = require('./families/squat');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'stand-and-sit-on-a-chair';
const meta = G.meta({
  id: ID, name: 'Stand and Sit on a Chair', url: '',
  aliases: ['Chair sit-to-stand', 'Sit to stand', 'Chair stand'], bodyPart: 'Thighs (quadriceps and glutes)', secondary: ['Hamstrings', 'Core'], equipment: ['Chair'],
  mechanics: 'Compound (knee and hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...G.both('quads', 'glute_max')], synergist: G.both('hamstrings', 'adductors'), stabilizer: ['core', ...G.both('spinal_extensors', 'calves', 'ant_deltoid')], lengthened: [] },
  notes: { quads_r: 'Straighten the knees to stand (Escamilla 1998).', quads_l: 'Straighten the knees to stand (Escamilla 1998).', glute_max_r: 'Extends the hip to stand up (Neto 2020).', glute_max_l: 'Extends the hip to stand up (Neto 2020).', hamstrings_r: 'Help extend the hip (clinical opinion).', hamstrings_l: 'Help extend the hip (clinical opinion).', adductors_r: 'Help extend the hip from the bottom (clinical opinion).', adductors_l: 'Help extend the hip from the bottom (clinical opinion).', core: 'Braces the trunk (clinical opinion).', spinal_extensors_r: 'Keep the back flat in the forward lean (clinical opinion).', spinal_extensors_l: 'Keep the back flat in the forward lean (clinical opinion).', calves_r: 'Balance over the feet (clinical opinion).', calves_l: 'Balance over the feet (clinical opinion).', ant_deltoid_r: 'Hold the arms forward as a counterweight (clinical opinion).', ant_deltoid_l: 'Hold the arms forward as a counterweight (clinical opinion).' },
  sources: ['neto2020'],
  breathing: { pattern: 'Breathe in as you sit down, breathe out as you stand up.', cadence: 'About 2 s down, 1.3 s up' },
  rx: { reps: '8-15', tempo: '2-1-1-0', load: 'Bodyweight; hold a weight at the chest to progress', progression: 'Slower lowering, then no arm help, then a lower chair or a held weight' },
  phases: [
    { id: 'setup', label: 'Stand in front of the chair', end: 0.8, cue: 'Stand with the chair just behind the calves, feet hip width, arms reaching forward.', w: 0.05 },
    { id: 'down', label: 'Sit down slowly', end: 2.8, breath: 'inhale', cue: 'Breathe in, push the hips back and bend the knees to lower onto the seat with control.', w: 0.8 },
    { id: 'sit', label: 'Sit', end: 3.6, breath: 'hold', cue: 'Settle on the seat for a moment without slumping.', w: 0.3 },
    { id: 'up', label: 'Stand up', end: 4.9, breath: 'exhale', cue: 'Lean forward, nose over toes, and breathe out as you drive through the feet to stand tall.', w: 1 },
    { id: 'reset', label: 'Stand tall', end: 5.6, cue: 'Stand tall, squeeze the glutes; repeat.', w: 0.05 },
  ],
  mistakes: [['Dropping onto the seat', 'Lower slowly all the way down.'], ['Knees caving in', 'Push the knees out in line with the toes.'], ['Rocking back to build momentum', 'Lean forward first, then stand.'], ['Heels lifting', 'Keep the whole foot on the floor.']],
  kin: [['Knee flexion', 'About 90-105 degrees on a standard 45 cm chair (clinical opinion)', ['escamilla1998']], ['Trunk inclination', 'About 30-45 degrees forward as the hips leave the seat (clinical opinion)', []], ['Seat height', 'Standard chair, about 43-48 cm', []], ['Tempo', 'About 2 s down, 1.3 s up (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot slide; put its back against a wall.', 'Dizziness on standing: pause before walking away.'], modify: ['Use the hands on the thighs or armrests to help.'], regressions: ['Higher seat (cushion on the chair).', 'Partial sit to stand.'], progressions: ['Lower seat.', 'Hold a weight at the chest.', 'Single-leg sit to stand.'] },
  act: { quads_r: [0.05, 0.65], quads_l: [0.05, 0.65], glute_max_r: [0.05, 0.6], glute_max_l: [0.05, 0.6], hamstrings_r: [0.05, 0.3], hamstrings_l: [0.05, 0.3], adductors_r: [0.05, 0.3], adductors_l: [0.05, 0.3], core: [0.1, 0.3], spinal_extensors_r: [0.1, 0.35], spinal_extensors_l: [0.1, 0.35], calves_r: [0.1, 0.2], calves_l: [0.1, 0.2], ant_deltoid_r: [0.15, 0.25], ant_deltoid_l: [0.15, 0.25] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Hips back and down to the seat' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const KB = +(process.env.KB || 102);
const { ex: e0, report: r, contacts, poses } = SQ.author({
  stance: 12, toe: 10, kneeTop: 4, kneeBottom: KB, pitchBottom: -36, backBottom: -26, kneeOut: 1, spine: { l5: -2, t12: -1, t6: 1 }, arms: 'forward', lead: 1.4, settle: 0.6,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, l92: 0.92, bottom: 1, rise60: 0.6, rise25: 0.25 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.6, pose: 'l92' }, { t: 2.8, pose: 'bottom' },
    { t: 3.2, pose: 'bottomSettle' }, { t: 3.6, pose: 'bottom' }, { t: 4.1, pose: 'rise60' }, { t: 4.5, pose: 'rise25' }, { t: 4.9, pose: 'stand' }, { t: 5.6, pose: 'stand' }],
}, meta);
const ex = H.module_(meta, contacts, poses, e0.keyframes);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.stand, contacts);
const SEAT_Y = r1(Math.min(H.bottomOf(Wb, 'buttock_r'), H.bottomOf(Wb, 'buttock_l'))), lp = H.lowPoint(Wb, 'buttock_r');
const chair = F.chair({ axis: 'x', backX: r1(lp[0] - 22), seatH: SEAT_Y, depth: 34, width: 44, backTop: 88 }); ex.props = chair;
const rep = F.scan(ex, { planted: ['leg_r', 'leg_l'], boxes: chair, skip: /^(buttock|thigh|quad|pelvis|calf|shank)/ });
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(SQ.kneeOf(Wt, 'r'))}° standing`); set('Knee flexion', 'peak', `≈${r.knee[1]}° seated`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward at the seat`);
set('Seat height', 'setup', `${SEAT_Y} cm seat (top under the buttocks at the bottom)`); set('Seat height', 'peak', 'Buttocks on the seat');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.8 s seated, 1.3 s up, 0.7 s stand');
ex.checks.measure = { name: 'kneeFlexion', min: KB - 8, max: KB + 10 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ knee: r.knee, feet: r.feet, dorsi: r.dorsi, floor: r.floor })} seat ${SEAT_Y} ${JSON.stringify(rep)}`);
F.report(ID, rep, [rep.box.d < -1.5 && `body into the chair ${JSON.stringify(rep.box)}`, r.feet > 0.05 && 'feet move']);
