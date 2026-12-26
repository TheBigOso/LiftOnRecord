// Hands Out Sumo Squat on a Chair:
// standing in front of a chair, feet very wide and toes turned well out (sumo stance), arms straight out in
// front at shoulder height. Sit the hips down and back until the buttocks touch the front of the chair seat lightly,
// knees pushing out over the toes, then stand. Both feet planted. Bilateral. Squat solver: squat.js (F.author); the seat
// top is placed at the lowest point of the buttocks at the bottom.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const H = require('./families/hips');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'hands-out-sumo-squat-on-a-chair', name: 'Hands Out Sumo Squat on a Chair', url: '',
  aliases: ['Sumo chair squat', 'Wide-stance sit-to-chair squat', 'Sumo squat to chair, arms forward'], bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (gluteus maximus)'], equipment: ['Chair'],
  mechanics: 'Compound (hip and knee extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['quads_r', 'quads_l', 'adductors_r', 'adductors_l'], synergist: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'glute_med_r', 'glute_med_l', 'calves_r', 'calves_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { quads_r: 'Straighten the knee (Escamilla 1998).', quads_l: 'Straighten the knee (Escamilla 1998).', adductors_r: 'Work hard in the wide, toes-out stance (clinical opinion).', adductors_l: 'Work hard in the wide, toes-out stance (clinical opinion).', glute_max_r: 'Extends the hip (Contreras 2015).', glute_max_l: 'Extends the hip (Contreras 2015).', hamstrings_r: 'Assist hip extension.', hamstrings_l: 'Assist hip extension.', spinal_extensors_r: 'Hold the chest up.', spinal_extensors_l: 'Hold the chest up.', core: 'Braces the trunk.', glute_med_r: 'Keeps the knees out over the toes.', glute_med_l: 'Keeps the knees out over the toes.', calves_r: 'Steady the ankle.', calves_l: 'Steady the ankle.', ant_deltoid_r: 'Hold the arms out in front.', ant_deltoid_l: 'Hold the arms out in front.' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you stand.', cadence: 'About 2 s down, 0.5 s touch, 1.2 s up' },
  rx: { sets: '2-3', reps: '10-15', tempo: '2-0.5-1-0', progression: 'Lighter touch, then hold a dumbbell between the legs' },
  phases: [
    { id: 'setup', label: 'Sumo stance', end: 0.8, cue: 'Stand in front of a sturdy chair, feet very wide, toes turned out, arms straight out in front.', w: 0.15 },
    { id: 'down', label: 'Sit down and back', end: 2.8, breath: 'inhale', cue: 'Breathe in and sit the hips down and back, knees pushing out over the toes.', w: 0.7 },
    { id: 'touch', label: 'Touch the seat', end: 3.4, cue: 'Touch the seat lightly; chest up.', w: 0.8 },
    { id: 'up', label: 'Stand', end: 4.6, breath: 'exhale', cue: 'Breathe out and stand up through the heels.', w: 1 },
    { id: 'reset', label: 'Stand tall', end: 5.6, cue: 'Squeeze the glutes; repeat.', w: 0.15 },
  ],
  mistakes: [['Knees caving in', 'Push the knees out in line with the toes.'], ['Plopping onto the seat', 'Touch lightly and stay braced.'], ['Arms dropping', 'Keep the arms at shoulder height for balance.'], ['Leaning far forward', 'Keep the chest up; the wide stance lets the hips sit down.']],
  kin: [['Stance width', 'Feet about twice shoulder width, toes out 30-45 degrees (clinical opinion)', []], ['Knee flexion', 'About 90-100 degrees at the seat (clinical opinion; Escamilla 1998)', ['escamilla1998']], ['Trunk inclination', 'About 20-30 degrees forward, more upright than a narrow squat (clinical opinion)', []], ['Tempo', 'Controlled down, light touch, drive up (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair against a wall so it cannot slide.', 'Groin or knee pain: narrow the stance.'], modify: ['Narrower stance.'], regressions: ['Hands assisted sit to stand.'], progressions: ['Dumbbell sumo squat.', 'Pause just above the seat.'] },
  act: { quads_r: [0.08, 0.58], quads_l: [0.08, 0.58], adductors_r: [0.06, 0.5], adductors_l: [0.06, 0.5], glute_max_r: [0.08, 0.5], glute_max_l: [0.08, 0.5], hamstrings_r: [0.05, 0.25], hamstrings_l: [0.05, 0.25], spinal_extensors_r: [0.12, 0.3], spinal_extensors_l: [0.12, 0.3], core: [0.12, 0.28], glute_med_r: [0.08, 0.25], glute_med_l: [0.08, 0.25], calves_r: [0.1, 0.2], calves_l: [0.1, 0.2], ant_deltoid_r: [0.15, 0.22], ant_deltoid_l: [0.15, 0.22] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Hips down and back' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const STANCE = 30, TOE = 30;
const { contacts, poses, report: r } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 4, kneeBottom: 96, pitchBottom: -24, backBottom: -14, kneeOut: 1.5,
  spine: { l5: -3, t12: -2, t6: 1 }, arms: 'forward', lead: 1.4, settle: 0.4,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, l92: 0.92, bottom: 1, rise50: 0.5 }, keyframes: [],
}, m);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.6, pose: 'l92' }, { t: 2.8, pose: 'bottom' },
  { t: 3.1, pose: 'bottomSettle' }, { t: 3.4, pose: 'bottom' }, { t: 4.0, pose: 'rise50' }, { t: 4.6, pose: 'stand' }, { t: 5.6, pose: 'stand' }];
const Wb = L.fk(poses.bottomSettle, contacts), Wt = L.fk(poses.stand, contacts);
const seatY = r1(Math.min(H.bottomOf(Wb, 'buttock_r'), H.bottomOf(Wb, 'buttock_l'))), bx = H.lowPoint(Wb, 'buttock_r')[0];
const chair = C.chair({ frontX: r1(bx + 8), seatY });
C.finish({
  meta: m, contacts, poses, keyframes, props: chair, planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion', label: 'hands-out-sumo-squat-on-a-chair',
  boxes: [{ box: chair[0], skip: C.SEAT_SKIP }, { box: chair[1] }], kin: (set) => {
    set('Stance width', 'setup', `${2 * STANCE} cm between the ankles (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
    set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}° with the buttocks on the seat (${seatY} cm)`);
    set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
    set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.6 s touch, 1.2 s up, 1.0 s reset');
  },
});
console.log('  seat', seatY, 'chair', JSON.stringify(chair[0]));
