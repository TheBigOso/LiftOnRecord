// Straddle Planche: on the floor,
// hands planted a little wider than the shoulders with the fingers turned out, arms locked straight, shoulders protracted
// and depressed and leaning well ahead of the hands; the body is held horizontal with the legs straight and spread wide
// (straddle), toes pointed, feet off the floor, the centre of mass over the hands. Set up, lean into the full position
// and brace, hold, ease out. Bilateral. Hands planted (arm contacts); legs by FK. Each key solves the root so the arms
// are straight, the centre of mass sits over the wrists and the hips are level with the shoulders (b8-64 solveHold).
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b8-64');
const ID = 'straddle-planche';
const both = P.M.both;
const meta = P.meta({
  id: ID, name: 'Straddle Planche', url: '',
  aliases: ['Floor straddle planche', 'Straddle planche hold', 'Straddle planche on the floor'],
  bodyPart: 'Waist (core) and shoulders', secondary: ['Front shoulders', 'Chest', 'Arms (triceps, biceps)', 'Upper back (serratus)'], equipment: ['Body weight', 'Mat'], difficulty: 'Advanced',
  mechanics: 'Compound isometric (straight-arm shoulder flexion hold with a horizontal body)', plane: 'Sagittal', side: 'bilateral',
  muscles: { target: ['core', ...both('ant_deltoid', 'serratus')], synergist: both('pec', 'biceps', 'triceps', 'glute_max'), stabilizer: both('forearm_flexors', 'lats', 'spinal_extensors', 'obliques', 'quads', 'adductors'), lengthened: both('adductors') },
  notes: { core: 'Holds the trunk straight and level against the long lever (clinical opinion).', ant_deltoid: 'Holds the shoulders flexed and forward of the hands (clinical opinion).', serratus: 'Holds the shoulder blades protracted (clinical opinion).', pec: 'Helps hold the arms forward (clinical opinion).', biceps: 'Loaded along the straight arm; build tendon tolerance slowly (clinical opinion).', triceps: 'Keep the elbows locked (clinical opinion).', glute_max: 'Keep the hips extended (clinical opinion).', forearm_flexors: 'Grip the floor through the fingers (clinical opinion).', lats: 'Keep the shoulders depressed (clinical opinion).', spinal_extensors: 'Stop the hips from piking (clinical opinion).', obliques: 'Keep the body from twisting (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', adductors: 'Lengthened and holding the wide straddle (clinical opinion).' },
  breathing: { pattern: 'Brace and breathe shallowly through the hold; do not hold the breath for long.', cadence: 'Holds of a few seconds' },
  rx: { sets: '4-6', reps: '1 hold', tempo: 'Holds of 3-10 s', rest: '2-3 min', progression: 'Tuck, advanced tuck, then straddle; narrow the straddle over time', frequency: '2-3 times a week' },
  phases: [
    { id: 'setup', label: 'Set up', end: 0.8, cue: 'Hands a little wider than the shoulders, fingers turned out, arms locked, shoulders pushed away from the floor.', w: 0.6 },
    { id: 'lean', label: 'Lean and lift', end: 1.6, breath: 'exhale', cue: 'Lean the shoulders forward over the fingers until the straddled legs float level with the shoulders.', w: 0.9 },
    { id: 'hold', label: 'Hold', end: 5.6, breath: 'hold', cue: 'Body horizontal, legs straight and wide, toes pointed, arms locked; breathe shallowly.', w: 1 },
    { id: 'release', label: 'Ease out', end: 6.4, breath: 'inhale', cue: 'Ease the hips down and come out of the hold under control.', w: 0.6 },
  ],
  mistakes: [['Bent elbows', 'Lock the arms; bent-arm planche is a different (easier) skill.'], ['Hips sagging or piking', 'Squeeze the glutes and keep the hips level with the shoulders.'], ['Shoulders not far enough forward', 'Lean until the centre of mass is over the hands.'], ['Shrugging', 'Push the floor away and keep the shoulders down and protracted.']],
  kin: [['Body line', 'Horizontal, hips level with the shoulders (clinical opinion)', []], ['Shoulder lean', 'Shoulders well ahead of the hands, centre of mass over the hands (clinical opinion)', []], ['Straddle', 'Legs straight and wide apart (clinical opinion)', []], ['Arms', 'Straight, elbows locked (clinical opinion)', []], ['Tempo', 'Holds of a few seconds (clinical opinion)', []]],
  safety: { cautions: ['Very demanding on the wrists, elbows and shoulders: build up with planche leans and tuck planches over months (clinical opinion).', 'Stop at any sharp wrist, elbow or shoulder pain.'], modify: ['Use parallettes to ease the wrists.', 'Advanced tuck planche.'], regressions: ['Tuck planche.', 'Lean planche.'], progressions: ['Narrower straddle.', 'Full planche.', 'Straddle planche push-up.'] },
  act: { core: [0.5, 0.85], ant_deltoid: [0.5, 0.9], serratus: [0.4, 0.75], pec: [0.25, 0.5], biceps: [0.2, 0.4], triceps: [0.25, 0.45], glute_max: [0.25, 0.45], forearm_flexors: [0.35, 0.55], lats: [0.15, 0.3], spinal_extensors: [0.2, 0.4], obliques: [0.2, 0.35], quads: [0.2, 0.3], adductors: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [-20, 0, 0], size: [190, 0.6, 110] }], cam: 'threeQuarter',
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.8, to: 1.6, label: 'Hips rise level' }],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l'], measure: { name: 'rootTravel', min: 0, max: 0 } },
});
const HZ = 23, YAW = -45;
const WR = [0, 2.6, HZ], WL = [0, 2.6, -HZ];
const contacts = P.holdContacts(YAW, [-1, 0.1, 0.35]);
const legs = { hip: 0, abd: +(process.env.ABD || 38), knee: 0, dorsi: -40 };
const key = (hipDy, prot, spine = { l5: 3, t12: 3, t6: 1 }) => P.solveHold({ WR, WL, contacts, legs, hipDy, sc: { protract: prot, elevate: -2 }, spine, armD: L.reach(2) });
const poses = { set: key(-12, 16), mid: key(-6, 19), full: key(0, 22), fullH: key(0.6, 22.5) };
const keyframes = [[0, 'set'], [0.8, 'set'], [1.2, 'mid'], [1.6, 'full'], [3.6, 'fullH'], [5.6, 'full'], [6.0, 'mid'], [6.4, 'set']].map(([t, pose]) => ({ t, pose }));
const ex = P.M.module_(meta, contacts, poses, keyframes);
P.setMeasure(ex, 'rootTravel', 2);
const rep = P.M.H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const Wf = L.fk(poses.full, contacts), Ws = L.fk(poses.set, contacts);
const feetUp = (W) => Math.min(P.footShapeMinY(W), W.knee_r.p[1]);
const lineDeg = (W) => r1(Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) * 180 / Math.PI);
const armV = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]));
const set = P.M.setKin(ex);
set('Body line', 'setup', `Hips ${r1(Ws.hip_r.p[1] - Ws.shoulder_r.p[1])} cm relative to the shoulders while setting up`); set('Body line', 'peak', `Hips level with the shoulders (pelvis-to-neck line ${lineDeg(Wf)}° from horizontal), feet ${Math.round(feetUp(Wf))} cm off the floor`);
set('Shoulder lean', 'setup', `Shoulders ${r1(Ws.shoulder_r.p[0] - WR[0])} cm ahead of the wrists`); set('Shoulder lean', 'peak', `Shoulders ${r1(Wf.shoulder_r.p[0] - WR[0])} cm ahead, arms ${armV(Wf)}° from vertical; centre of mass over the wrists`);
set('Straddle', 'setup', `Each leg ${legs.abd}° out from the midline`); set('Straddle', 'peak', `Ankles ${Math.round(Wf.ankle_r.p[2] - Wf.ankle_l.p[2])} cm apart`);
set('Arms', 'setup', `Elbows ≈${Math.round(poses.set.ch.elbow_r.flex)}°, fingers turned ${-YAW}° out`); set('Arms', 'peak', `Elbows ≈${Math.round(poses.full.ch.elbow_r.flex)}°`);
set('Tempo', 'setup', '0.8 s set-up'); set('Tempo', 'peak', '0.8 s lean, 4 s hold, 0.8 s ease out');
const minFree = Math.min(...Object.values(poses).map((p) => feetUp(L.fk(p, contacts))));
console.log(`Straddle Planche: wrote ${L.write(ex)}\n  ${JSON.stringify({ rep: { slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt }, solve: Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, +(p.__solve || 0).toFixed(4)])), minFree: r1(minFree), sh: poses.full.ch.shoulder_r, el: poses.full.ch.elbow_r, lim: P.limits(poses) })}`);
P.fail(ID, [rep.slide > 0.05 && 'hands slide', rep.floor < -0.5 && 'below the floor', minFree < 3 && 'feet touch the floor', P.limits(poses).length && 'limits']);
