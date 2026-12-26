// Lean Planche: the planche lean.
// From a high plank (hands about shoulder width, fingers turned out, arms locked, body in one line on the balls of the
// feet), shift the whole body forward until the shoulders are well ahead of the hands, the ankles pointing as the feet
// roll onto the toes; shoulders protracted and depressed, glutes and abdominals tight. Hold, then ease back to the plank.
// Bilateral. Hands planted (arm contacts, constant targets); the legs are FK with the toe joints (balls of the feet) held
// on one floor point while the ankles plantarflex. Each key solves root x / y / pitch, the hip line and the ankle angle
// for straight arms and the wanted shoulder lean (b8-64 solveHold).
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b8-64');
const ID = 'lean-planche';
const both = P.M.both;
const meta = P.meta({
  id: ID, name: 'Lean Planche', url: '',
  aliases: ['Planche lean', 'Pseudo planche lean', 'Straight-arm plank lean'],
  bodyPart: 'Waist (core) and shoulders', secondary: ['Front shoulders', 'Chest', 'Upper back (serratus)', 'Wrists and forearms'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound isometric (straight-arm shoulder flexion hold in a forward-leaning plank)', plane: 'Sagittal', side: 'bilateral',
  muscles: { target: ['core', ...both('ant_deltoid', 'serratus')], synergist: both('pec', 'biceps', 'triceps'), stabilizer: both('forearm_flexors', 'glute_max', 'quads', 'obliques', 'lats') },
  notes: { core: 'Holds the hollow body line (clinical opinion).', ant_deltoid: 'Holds the shoulders forward of the hands (clinical opinion).', serratus: 'Holds the shoulder blades protracted (clinical opinion).', pec: 'Helps hold the arms forward (clinical opinion).', biceps: 'Loaded along the straight arm; build up gradually (clinical opinion).', triceps: 'Keep the elbows locked (clinical opinion).', forearm_flexors: 'Grip the floor through the fingers as the wrists take the lean (clinical opinion).', glute_max: 'Keep the hips extended (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', obliques: 'Keep the body from twisting (clinical opinion).', lats: 'Keep the shoulders depressed (clinical opinion).' },
  breathing: { pattern: 'Brace and breathe shallowly through the hold.', cadence: 'About 1 s lean in, 3 s hold, 1 s back' },
  rx: { sets: '3-5', reps: '1 hold', tempo: 'Holds of 10-30 s', rest: '90-120 s', progression: 'Lean further forward, then tuck planche', frequency: '2-3 times a week' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.8, cue: 'High plank: hands about shoulder width, fingers turned out, arms locked, body in one line.', w: 0.5 },
    { id: 'lean', label: 'Lean forward', end: 2.0, breath: 'exhale', cue: 'Shift the whole body forward until the shoulders are well past the hands; let the feet roll onto the toes.', w: 0.9 },
    { id: 'hold', label: 'Hold', end: 5.0, breath: 'hold', cue: 'Arms locked, shoulders pushed away from the floor, glutes and abdominals tight; breathe shallowly.', w: 1 },
    { id: 'back', label: 'Ease back', end: 6.2, breath: 'inhale', cue: 'Shift back to the plank with control.', w: 0.6 },
    { id: 'reset', label: 'Plank', end: 6.8, cue: 'Hold the plank briefly, then lean again.', w: 0.5 },
  ],
  mistakes: [['Bending the elbows', 'Lock the arms; lean only as far as you can with straight arms.'], ['Hips sagging', 'Squeeze the glutes and tuck the pelvis slightly (hollow body).'], ['Shrugging or sinking between the shoulders', 'Push the floor away and keep the shoulder blades spread.'], ['Leaning too far too soon', 'Increase the lean a few centimetres at a time.']],
  kin: [['Shoulder lean', 'Shoulders well ahead of the hands, more with training (clinical opinion)', []], ['Body line', 'Straight from shoulders to heels (clinical opinion)', []], ['Arms', 'Straight, elbows locked (clinical opinion)', []], ['Feet', 'Rolled onto the toes as the body leans (clinical opinion)', []], ['Tempo', 'Holds of 10-30 s (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: lean less, warm the wrists up first, or use parallettes (clinical opinion).', 'Stop at any sharp wrist, elbow or shoulder pain.'], modify: ['Smaller lean.', 'Parallettes or fists to ease the wrists.'], regressions: ['High plank hold.', 'Scapular push-up.'], progressions: ['Deeper lean.', 'Pseudo planche push-up.', 'Tuck planche.'] },
  act: { core: [0.4, 0.75], ant_deltoid: [0.35, 0.85], serratus: [0.35, 0.7], pec: [0.2, 0.45], biceps: [0.12, 0.3], triceps: [0.2, 0.4], forearm_flexors: [0.3, 0.55], glute_max: [0.2, 0.4], quads: [0.15, 0.3], obliques: [0.15, 0.3], lats: [0.1, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [-45, 0, 0], size: [190, 0.6, 66] }], cam: 'side',
  guides: [{ id: 'sh', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.0, label: 'Shoulders move ahead of the hands' }],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l'], measure: { name: 'rootTravel', min: 0, max: 0 } },
});
const HZ = 21, YAW = -30;
const WR = [0, 2.6, HZ], WL = [0, 2.6, -HZ];
const contacts = P.holdContacts(YAW, [-1, 0.1, 0.35]);
const TOE = [+(process.env.TX || -114), 1.6];
const LEAN = +(process.env.LEAN || 17);
const key = (lean, prot) => P.solveHold({ WR, WL, contacts, legs: { hip: 0, abd: 0, knee: 0, dorsi: 0 }, toe: TOE, lean, sc: { protract: prot, elevate: -2 }, spine: { l5: 3, t12: 2, t6: 1 }, armD: L.reach(2), root0: [-30, 45, 0], pitch0: -72 });
const f = (u) => ({ lean: 2 + (LEAN - 2) * u, prot: 10 + 12 * u });
const at = (u) => { const g = f(u); return key(g.lean, g.prot); };
const poses = { plank: at(0), l25: at(0.25), l50: at(0.5), l75: at(0.75), full: at(1), fullH: at(1.03) };
const keyframes = [[0, 'plank'], [0.8, 'plank'], [1.1, 'l25'], [1.4, 'l50'], [1.7, 'l75'], [2.0, 'full'], [3.5, 'fullH'], [5.0, 'full'], [5.3, 'l75'], [5.6, 'l50'], [5.9, 'l25'], [6.2, 'plank'], [6.8, 'plank']].map(([t, pose]) => ({ t, pose }));
const ex = P.M.module_(meta, contacts, poses, keyframes);
P.setMeasure(ex, 'rootTravel', 2);
// toe drift over the loop (FK legs) and planted hands
let toeDrift = 0;
const rep = P.M.H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { toeDrift = Math.max(toeDrift, Math.abs(W.toe_r.p[0] - TOE[0])); } });
const Wp = L.fk(poses.plank, contacts), Wf = L.fk(poses.full, contacts);
const armV = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]));
const set = P.M.setKin(ex);
set('Shoulder lean', 'setup', `Shoulders ${r1(Wp.shoulder_r.p[0] - WR[0])} cm ahead of the wrists (plank)`); set('Shoulder lean', 'peak', `${r1(Wf.shoulder_r.p[0] - WR[0])} cm ahead, arms ${armV(Wf)}° from vertical`);
set('Body line', 'setup', `Hip ${r1(poses.plank.ch.hip_r.flex)}° (straight line)`); set('Body line', 'peak', `Hip ${r1(poses.full.ch.hip_r.flex)}°`);
set('Arms', 'setup', `Elbows ≈${Math.round(poses.plank.ch.elbow_r.flex)}°, fingers turned ${-YAW}° out`); set('Arms', 'peak', `Elbows ≈${Math.round(poses.full.ch.elbow_r.flex)}°`);
set('Feet', 'setup', `On the balls of the feet (ankle ${r1(poses.plank.ch.ankle_r.dorsi)}°)`); set('Feet', 'peak', `Rolled onto the toes (ankle ${r1(poses.full.ch.ankle_r.dorsi)}°)`);
set('Tempo', 'setup', 'Plank 0.8 s'); set('Tempo', 'peak', '1.2 s lean, 3 s hold, 1.2 s back');
console.log(`Lean Planche: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, toeDrift: r1(toeDrift), solve: Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, [p.root.rot.pitch, p.ch.hip_r.flex, p.ch.ankle_r.dorsi, p.ch.elbow_r.flex]])), lim: P.limits(poses) })}`);
P.fail(ID, [rep.slide > 0.05 && 'hands slide', rep.floor < -0.5 && 'below the floor', toeDrift > 1.5 && 'toes drift', P.limits(poses).length && 'limits']);
