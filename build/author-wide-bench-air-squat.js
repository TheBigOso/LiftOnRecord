// Wide Bench Air Squat:
// bodyweight squat straddling a flat bench that runs front to back under the body: feet wide (well outside the shoulders),
// toes turned out about 25 degrees, arms reaching forward. Sit the hips back and down until the buttocks touch the bench
// top lightly, then stand. Both feet planted. Bilateral. Squat solver: build/families/squat.js (F.author); the bench top is
// placed at the lowest point of the buttocks at the bottom (rig v2 shapes match the body).
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const H = require('./families/hips');
const D = require('./families/dumbbell');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'wide-bench-air-squat', name: 'Wide Bench Air Squat', url: '',
  aliases: ['Wide-stance bench straddle squat', 'Bench straddle air squat', 'Wide squat to bench'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Thighs (quadriceps, adductors)'], equipment: ['Flat bench'],
  mechanics: 'Compound (hip and knee extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'glute_med_r', 'glute_med_l', 'calves_r', 'calves_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { glute_max_r: 'Extends the hip out of the squat (Contreras 2015).', glute_max_l: 'Extends the hip out of the squat (Contreras 2015).', quads_r: 'Straighten the knee (Escamilla 1998).', quads_l: 'Straighten the knee (Escamilla 1998).', adductors_r: 'Assist hip extension in the wide stance (clinical opinion).', adductors_l: 'Assist hip extension in the wide stance (clinical opinion).', hamstrings_r: 'Assist hip extension.', hamstrings_l: 'Assist hip extension.', spinal_extensors_r: 'Hold the back flat.', spinal_extensors_l: 'Hold the back flat.', core: 'Braces the trunk.', glute_med_r: 'Keeps the knee tracking over the toes.', glute_med_l: 'Keeps the knee tracking over the toes.', calves_r: 'Steady the ankle.', calves_l: 'Steady the ankle.', ant_deltoid_r: 'Hold the arms forward.', ant_deltoid_l: 'Hold the arms forward.' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you stand.', cadence: 'About 2 s down, 0.5 s touch, 1.2 s up' },
  rx: { sets: '2-4', reps: '10-15', tempo: '2-0.5-1-0', progression: 'Pause on the bench, then hold a dumbbell (goblet)' },
  phases: [
    { id: 'setup', label: 'Straddle the bench', end: 0.8, cue: 'Stand over a flat bench, feet wide on each side of it, toes turned out, arms forward.', w: 0.15 },
    { id: 'down', label: 'Sit back and down', end: 2.8, breath: 'inhale', cue: 'Breathe in, push the hips back and bend the knees out over the toes.', w: 0.7 },
    { id: 'touch', label: 'Touch the bench', end: 3.4, cue: 'Touch the bench lightly; stay braced, do not sit down heavily.', w: 0.8 },
    { id: 'up', label: 'Stand', end: 4.6, breath: 'exhale', cue: 'Breathe out and drive up through the whole foot.', w: 1 },
    { id: 'reset', label: 'Stand tall', end: 5.6, cue: 'Squeeze the glutes at the top; repeat.', w: 0.15 },
  ],
  mistakes: [['Dropping onto the bench', 'Touch lightly and stay tight.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Heels lifting', 'Keep the weight over the mid-foot.'], ['Rounding the back', 'Chest up, back flat.']],
  kin: [['Stance width', 'Feet about 1.5-2 times shoulder width, toes out 20-30 degrees (clinical opinion)', []], ['Knee flexion', 'About 95-105 degrees at the bench (clinical opinion; Escamilla 1998)', ['escamilla1998']], ['Trunk inclination', 'About 30-40 degrees forward at the bottom (clinical opinion)', ['contreras2015']], ['Tempo', 'Controlled down, light touch, drive up (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench that cannot tip or slide.', 'Knee pain: use a higher bench.'], modify: ['Higher bench.'], regressions: ['Box squat to a higher box.'], progressions: ['Goblet squat to the bench.', 'Pause on the bench.'] },
  act: { glute_max_r: [0.08, 0.62], glute_max_l: [0.08, 0.62], quads_r: [0.08, 0.6], quads_l: [0.08, 0.6], adductors_r: [0.05, 0.4], adductors_l: [0.05, 0.4], hamstrings_r: [0.05, 0.3], hamstrings_l: [0.05, 0.3], spinal_extensors_r: [0.12, 0.35], spinal_extensors_l: [0.12, 0.35], core: [0.12, 0.3], glute_med_r: [0.08, 0.25], glute_med_l: [0.08, 0.25], calves_r: [0.1, 0.2], calves_l: [0.1, 0.2], ant_deltoid_r: [0.12, 0.18], ant_deltoid_l: [0.12, 0.18] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Hips back and down' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const STANCE = 32, TOE = 25;
const { contacts, poses, report: r } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 4, kneeBottom: 100, pitchBottom: -34, backBottom: -18, kneeOut: 1.5,
  spine: { l5: -3, t12: -2, t6: 1 }, arms: 'forward', lead: 1.4, settle: 0.4,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, l92: 0.92, bottom: 1, rise50: 0.5 }, keyframes: [],
}, m);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.6, pose: 'l92' }, { t: 2.8, pose: 'bottom' },
  { t: 3.1, pose: 'bottomSettle' }, { t: 3.4, pose: 'bottom' }, { t: 4.0, pose: 'rise50' }, { t: 4.6, pose: 'stand' }, { t: 5.6, pose: 'stand' }];
const Wb = L.fk(poses.bottomSettle, contacts), Wt = L.fk(poses.stand, contacts);
const seatY = r1(Math.min(H.bottomOf(Wb, 'buttock_r'), H.bottomOf(Wb, 'buttock_l'))), bx = r1(H.lowPoint(Wb, 'buttock_r')[0]);
const bench = D.bench({ x: r1(bx - 20), seat: 50, height: seatY, width: 28, angle: 0, back: 70, side: 1 }).prop; // pad runs from 45 cm behind the buttocks to 75 cm in front
bench.center[0] = r1(bx - 5);
C.finish({
  meta: m, contacts, poses, keyframes, props: [bench], planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion', label: 'wide-bench-air-squat',
  boxes: [], kin: (set) => {
    set('Stance width', 'setup', `${2 * STANCE} cm between the ankles (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
    set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}° with the buttocks on the bench (${seatY} cm top)`);
    set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
    set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.6 s touch, 1.2 s up, 1.0 s reset');
  },
});
console.log('  bench', JSON.stringify(bench), 'thigh inner z at bottom', r1(Wb.knee_r.p[2]));
