// Deep Sumo Squat Pulse: wide stance
// (ankle centres about 60 cm apart), toes out 30 degrees, hands clasped in front of the chest. Sit down between the heels
// into a deep sumo squat (thighs just below parallel, knees out over the toes, trunk fairly upright), then pulse: four small
// bounces of a few cm up and back down without standing, then stand. Both feet planted. Bilateral. Squat family
// (build/families/squat.js) with the b6-12 chest clasp for the arms.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/squat');
const C = require('./families/b6-12');
const H = require('./families/hips');
const B = require('./families/b7-30');
const ID = 'deep-sumo-squat-pulse';

const meta = B.meta({
  id: ID, name: 'Deep Sumo Squat Pulse', aliases: ['Sumo squat pulses', 'Plie squat pulse', 'Wide squat pulse'],
  bodyPart: 'Hips (glutes, adductors)', secondary: ['Thighs (quadriceps)'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (hip and knee extension in a wide stance, partial-range pulses)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['quads*', 'glute_max*', 'adductors*'], synergist: ['hamstrings*', 'glute_med*', 'calves*'], stabilizer: ['core', 'spinal_extensors*'] },
  notes: { 'adductors*': 'The wide, turned-out stance loads the adductors as hip extensors at the bottom (clinical opinion; stance width effects in Larsen 2021).', 'glute_max*': 'Gluteus maximus extends the hips out of the deep position (clinical opinion).', 'quads*': 'Quadriceps work hard holding the deep knee bend through the pulses (clinical opinion).' },
  breathing: ['Breathe in on the way down, short breaths through the pulses, breathe out as you stand.', 'About 1.6 s down, four 0.5 s pulses, 1.2 s up'],
  rx: ['2-3', '8-12 (each with 4 pulses)', '1.6 s down, 4 pulses, 1.2 s up', '2-3 times a week', 'More pulses per rep, then hold a dumbbell or kettlebell'],
  phases: [
    ['setup', 'Wide stance', 0, 0.6, 'natural', 0.1, 'Feet wide, toes turned out, hands clasped at the chest, chest tall.'],
    ['lower', 'Sit down deep', 0.6, 2.2, 'inhale', 0.7, 'Sit straight down between the heels, knees pushed out over the toes, to just below parallel.'],
    ['pulse', 'Pulse x4', 2.2, 4.4, 'natural', 1, 'Pulse up a few cm and back down four times; stay low and keep the knees out.'],
    ['rise', 'Stand', 4.4, 5.6, 'exhale', 0.7, 'Drive through the whole foot and stand tall, squeezing the glutes.'],
    ['reset', 'Reset', 5.6, 6.2, 'natural', 0.1, 'Reset and repeat.'],
  ],
  mistakes: [['Knees caving in', 'Push the knees out in line with the toes.'], ['Leaning far forward', 'Chest up; sit down between the heels.'], ['Heels lifting', 'Weight through the whole foot; narrow the stance a little if needed.'], ['Pulses too big (standing up between them)', 'Keep the pulses small and stay in the bottom range.']],
  kin: [['Stance width', 'About 1.5-2 times shoulder width, toes out about 30 degrees (Larsen 2021; Lorenzetti 2018)', ['larsen2021', 'lorenzetti2018']], ['Knee flexion', 'Thighs to about parallel or a little below (clinical opinion)', []], ['Pulse range', 'A few cm of rise at the bottom (clinical opinion)', []], ['Trunk lean', 'Fairly upright in the wide stance (clinical opinion)', []], ['Tempo', 'Slow down, quick small pulses (clinical opinion)', []]],
  sources: ['larsen2021', 'lorenzetti2018'],
  safety: { cautions: ['Knee pain in the deep position: pulse higher (above parallel).', 'Groin discomfort: narrow the stance and reduce the toe-out.'], modify: ['Hold a chair back for balance.'], regressions: ['Sumo squat to parallel without pulses.', 'Sumo squat to a box.'], progressions: ['Goblet hold with a dumbbell or kettlebell.', 'Longer pulse sets.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 45, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});

let armCh = null;
const armsFn = (p) => { if (!armCh) { const a = C.claspArms(p); armCh = {}; for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) for (const s of ['r', 'l']) armCh[`${j}_${s}`] = clone(a.ch[`${j}_${s}`]); } Object.assign(p.ch, clone(armCh)); return p; };
const PU = 0.88; // pulse top: depth fraction (a few cm up)
const kf = [[0, 'stand'], [0.6, 'stand'], [1.0, 'l25'], [1.4, 'l50'], [1.8, 'l75'], [2.2, 'bottom']];
for (let i = 0; i < 4; i++) { const t0 = 2.2 + i * 0.55; kf.push([+(t0 + 0.27).toFixed(2), 'pulse'], [+(t0 + 0.55).toFixed(2), 'bottom']); }
kf.push([5.0, 'r50'], [5.6, 'stand'], [6.2, 'stand']);
const { ex, report: r, contacts, poses } = F.author({
  stance: 30, toe: 30, kneeTop: 4, kneeBottom: 118, pitchBottom: -30, backBottom: -16, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', armsFn, lead: 1.5,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, pulse: PU, r50: 0.5 },
  keyframes: kf.map(([t, pose]) => ({ t, pose })),
}, meta);
ex.props = meta.props;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), Wp = L.fk(poses.pulse, contacts);
const set = H.setKin(ex);
set('Stance width', 'setup', `60 cm between the ankles (≈${(60 / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out 30°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `${B.deg(F.kneeOf(Wt, 'r'))}`); set('Knee flexion', 'peak', `${B.deg(F.kneeOf(Wb, 'r'))} at the bottom`);
set('Pulse range', 'setup', '–'); set('Pulse range', 'peak', `Pelvis rises ${r1(Wp.pelvis.p[1] - Wb.pelvis.p[1])} cm per pulse (knee ${B.deg(F.kneeOf(Wp, 'r'))} at the pulse top)`);
set('Trunk lean', 'setup', `${B.deg(F.trunkLean(Wt))}`); set('Trunk lean', 'peak', `${B.deg(F.trunkLean(Wb))} from vertical`);
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1.6 s down, four 0.55 s pulses, 1.2 s up');
B.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ knee: r.knee, dorsi: r.dorsi, floor: rep.floor, slide: rep.slide, trunk: [r.trunkTop, r.trunkBottom], pulse: r1(Wp.pelvis.p[1] - Wb.pelvis.p[1]), lim: B.limits(poses), arms: armCh.shoulder_r })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', B.limits(poses).length && 'limits']);
