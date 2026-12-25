// Dumbbell Lying Straight Arm Press on Floor:
// lying on the mat, knees bent and feet flat (planted leg contacts),
// a dumbbell in each hand held over the shoulders on straight arms, palms toward the feet. With the elbows kept straight the
// dumbbells are pushed toward the ceiling by spreading the shoulder blades apart (protraction, about 6 degrees back to 22
// forward at the clavicle), held, then lowered by letting the blades sink back to the floor. Bilateral. Lying base from
// b4-floorpush.js, straight-arm key from b6-04.js pressPathAx; only the shoulder blades move.
const L = require('./lib');
const { V, r1, clone } = L;
const FP = require('./families/b4-floorpush');
const C = require('./families/b3-chest');
const H = require('./families/hips');
const P = require('./families/b6-04');
const G = require('./families/gear-g3attach');
const { GV } = require('./families/b8-18');
const meta = G.meta({
  id: 'dumbbell-lying-straight-arm-press-on-floor', name: 'Dumbbell Lying Straight Arm Press on Floor', url: GV(20490, 'dumbbell-lying-straight-arm-press-on-floor-female'),
  aliases: ['Dumbbell serratus press on the floor', 'Lying dumbbell punch', 'Supine scapular protraction with dumbbells'],
  bodyPart: 'Chest (serratus anterior)', secondary: ['Front of the shoulders', 'Chest'], equipment: ['Dumbbell', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (scapular protraction)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: G.both('serratus'), synergist: G.both('pec', 'ant_deltoid'), stabilizer: [...G.both('triceps', 'forearm_flexors', 'infraspinatus'), 'core'], lengthened: G.both('rhomboids_midtrap') },
  notes: { serratus_r: 'Pulls the shoulder blade forward around the ribs to push the dumbbell up (Ekstrom 2003 rated supine scapular protraction among the better serratus exercises).', serratus_l: 'Pulls the shoulder blade forward around the ribs to push the dumbbell up (Ekstrom 2003).', pec_r: 'The lower fibres help protract the shoulder girdle.', pec_l: 'The lower fibres help protract the shoulder girdle.', ant_deltoid_r: 'Holds the arm vertical.', ant_deltoid_l: 'Holds the arm vertical.', triceps_r: 'Keeps the elbow straight.', triceps_l: 'Keeps the elbow straight.', forearm_flexors_r: 'Grip the handle.', forearm_flexors_l: 'Grip the handle.', infraspinatus_r: 'Centres the head of the upper arm.', infraspinatus_l: 'Centres the head of the upper arm.', core: 'Keeps the ribs down and the back flat.', rhomboids_midtrap_r: 'Lengthen as the blade slides forward; control the return.', rhomboids_midtrap_l: 'Lengthen as the blade slides forward; control the return.' },
  breathing: { pattern: 'Exhale as you push up, inhale as the shoulder blades sink back.', cadence: 'About 1 s up, 0.6 s hold, 1.4 s down' },
  rx: { reps: '12-20', tempo: '1-1-1.5-0', progression: 'Heavier dumbbells, then a 2 s hold at the top' },
  phases: [
    { id: 'setup', label: 'Arms straight up', end: 0.8, cue: 'Lie on the mat, knees bent and feet flat. Hold the dumbbells straight up over the shoulders, palms toward the feet, shoulder blades resting on the floor.', w: 0.15 },
    { id: 'push', label: 'Punch to the ceiling', end: 1.9, breath: 'exhale', cue: 'Breathe out and push the dumbbells toward the ceiling by lifting the shoulder blades off the floor; elbows stay straight.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.5, cue: 'Hold the reach for a moment; neck relaxed.', w: 1 },
    { id: 'lower', label: 'Sink back', end: 3.9, breath: 'inhale', cue: 'Breathe in and let the shoulder blades sink slowly back to the floor, arms still straight.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 4.5, cue: 'Shoulder blades flat on the floor; repeat.', w: 0.15 },
  ],
  mistakes: [['Bending the elbows', 'Keep the arms locked straight; the movement comes from the shoulder blades only.'], ['Shrugging toward the ears', 'Push straight up toward the ceiling, shoulders away from the ears.'], ['Arching the low back', 'Keep the ribs down and the back flat on the mat.'], ['Dropping back down', 'Lower the shoulder blades slowly.']],
  kin: [['Scapular protraction', 'Shoulder blades slide forward around the ribs; supine protraction excited the serratus anterior strongly (Ekstrom 2003); push-up plus style protraction raises serratus activity (Ludewig 2004)', ['ekstrom2003', 'ludewig2004']], ['Dumbbell rise', 'A short range: a few centimetres (clinical opinion)', []], ['Elbow flexion', 'Elbows straight throughout (clinical opinion)', []], ['Knee flexion (feet planted)', 'Feet flat, knees bent about 80 degrees (clinical opinion)', []], ['Tempo', 'Controlled, short hold at the top (clinical opinion)', []]],
  safety: { cautions: ['Get into position safely: sit with the dumbbells on the thighs and roll back with them held at the chest.'], modify: ['Shoulder discomfort: lighter dumbbells or a neutral grip.'], regressions: ['Same movement without dumbbells.'], progressions: ['Push-up plus.', 'Single-arm version with a heavier dumbbell.'] },
  act: { serratus_r: [0.15, 0.75], serratus_l: [0.15, 0.75], pec_r: [0.1, 0.3], pec_l: [0.1, 0.3], ant_deltoid_r: [0.2, 0.3], ant_deltoid_l: [0.2, 0.3], triceps_r: [0.15, 0.2], triceps_l: [0.15, 0.2], forearm_flexors_r: [0.15, 0.2], forearm_flexors_l: [0.15, 0.2], infraspinatus_r: [0.1, 0.15], infraspinatus_l: [0.1, 0.15], core: [0.1, 0.15], rhomboids_midtrap_r: [0.08, 0.05], rhomboids_midtrap_l: [0.08, 0.05] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }, { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } }],
  guides: [{ id: 'dbRise', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.9, label: 'Short punch upward' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});
const PR0 = -6, PR1 = +(process.env.PR1 ?? 22);
const { base: b0, contacts, foot } = FP.lieFloor();
// arms re-solved for each shoulder-blade position so they stay vertical (the arm channels ride on the clavicle)
function poseAt(f) {
  const b = clone(b0), pr = r1(PR0 + (PR1 - PR0) * f); b.ch.sc_r = { protract: pr, elevate: r1(-2 + 4 * f) }; b.ch.sc_l = clone(b.ch.sc_r);
  const q = C.mirrorArm(C.strip(P.pressPathAx(b, { flare: 45, dip: 10, topDir: [0.0, 1, +(process.env.TZ2 ?? 0.1)], axAt: P.AX.pronated, n: 1 })[1].pose));
  q.ik = clone(b0.ik); return q;
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 1.9, hold: 2.5, back: 3.9, end: 4.5 });
const ex = H.module_(meta, contacts, poses, keyframes);
const sw = FP.floorSweep(ex, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] });
const Wb = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const dbB = C.dbAt(Wb, 'r'), dbT = C.dbAt(Wt, 'r');
set('Scapular protraction', 'setup', `Shoulder blades on the floor (clavicle ${PR0}°)`); set('Scapular protraction', 'peak', `Clavicle protracted to ${PR1}°`);
set('Dumbbell rise', 'setup', `Dumbbell centres ${r1(dbB.c[1])} cm above the floor`); set('Dumbbell rise', 'peak', `Rise ${r1(dbT.c[1] - dbB.c[1])} cm`);
set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wb))}`); set('Elbow flexion', 'peak', 'Unchanged (arms straight)');
set('Knee flexion', 'setup', `${d(H.kneeOf(Wb, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', 'Arms up 0.8 s'); set('Tempo', 'peak', '1.1 s up, 0.6 s hold, 1.4 s down, 0.6 s reset');
const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Dumbbell Lying Straight Arm Press on Floor: wrote ${L.write(ex)}\n  elbow ${r1(C.elbowFlexOf(Wb))} rise ${r1(dbT.c[1] - dbB.c[1])} gap ${r1(2 * dbB.c[2] - 32)}\n  sweep ${JSON.stringify(sw)}`);
if (sw.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (sw.floor < -0.5 || sw.dbFloor < 0 || sw.dbBody > 0.5) { console.error('FAIL: floor or dumbbell collision'); process.exitCode = 1; }
