// Kettlebell Forward Lunge and Press:
// stand tall with one kettlebell racked at the right shoulder (handle in
// the palm, bell on the back of the forearm, elbow tucked) and the left hand on the hip. Take a long step forward with the
// right foot into a lunge (back heel rolls up onto the ball, back knee just above the floor); at the bottom press the bell
// overhead to a nearly straight arm, lower it back to the rack, then push off the front foot back to standing. Body: the
// forward lunge (author-forward-lunge.js, captured: step, lower, push-back keys); the right arm carries the rack through
// the lunge and the press keys are solved on the bottom pose (b4-shoulders2 pressKeys, as in
// author-dumbbell-rear-lunge-to-single-arm-shoulders-press.js); kettlebell in the rack grip. Authored right (the player
// mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const X = require('./families/b8-38');
const S2 = require('./families/b4-shoulders2');
const H15 = require('./families/b7-15');

const muscles = { target: ['quads_r', 'glute_max_r', 'ant_deltoid_r', 'lat_deltoid_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'triceps_r', 'upper_traps_r', 'serratus_r', 'quads_l'], stabilizer: ['glute_med_r', 'core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r'], lengthened: ['hip_flexors_l'] };
const P = X.phased([
  ['setup', 'Stand, bell in the rack', 0.8, 'natural', 0.2, 'Stand tall with the kettlebell racked at the right shoulder, bell on the back of the forearm, elbow tucked; left hand on the hip.'],
  ['step', 'Step forward', 0.8, 'inhale', 0.4, 'Take a long step forward with the right foot, landing heel first.'],
  ['lower', 'Lower', 1.3, 'inhale', 0.7, 'Lower until the front knee is about 90 degrees and the back knee is just above the floor; bell stays in the rack.'],
  ['press', 'Press at the bottom', 1.1, 'exhale', 0.9, 'Hold the bottom of the lunge, brace and press the bell straight up to a nearly straight arm.'],
  ['lowerPress', 'Back to the rack', 1.3, 'inhale', 0.6, 'Lower the bell back to the rack under control, still in the lunge.'],
  ['rise', 'Push back to standing', 1.6, 'exhale', 0.85, 'Push off the front foot and step back to standing.'],
  ['reset', 'Stand, reset', 0.8, 'natural', 0.2, 'Stand tall and reset; switch sides after the set.'],
], muscles, { quads: 0.72, ant_deltoid: 0.75 });
const meta = X.mkMeta('forward-lunge', {
  id: 'kettlebell-forward-lunge-and-press', name: 'Kettlebell Forward Lunge and Press', url: X.GV(10535, 'kettlebell-forward-lunge-and-press-female', true),
  aliases: ['Kettlebell lunge press', 'Forward lunge with kettlebell press', 'KB lunge and overhead press'],
  exercise: { muscles, bodyPart: 'Hips and thighs', secondaryBodyParts: ['Shoulders (deltoids)', 'Upper arms (triceps)', 'Core'], equipment: ['Kettlebell (one)'], mechanics: 'Compound (forward lunge plus overhead press)', laterality: 'Unilateral (switch sides)', difficulty: 'Intermediate', authoredSide: 'right' },
  cues: P.cues, timeline: P.timeline, activation: P.activation,
  mistakes: [
    ['Leaning to the side on the press', 'Brace the trunk, ribs down; use a lighter bell.'],
    ['Front knee caving in', 'Keep the front knee over the middle toes.'],
    ['Back knee crashing into the floor', 'Lower under control; stop just above the floor.'],
    ['Arching the back to press', 'Squeeze the glute of the back leg and keep the ribs down.'],
    ['Bell flopping onto the wrist', 'Keep the wrist straight and the handle deep in the palm.'],
  ],
  kinematics: [
    { measure: 'Step length', setup: '', peak: '', norm: 'Long enough that the front shin stays near vertical (common coaching)', sources: [] },
    { measure: 'Front knee', setup: '', peak: '', norm: 'About 90 degrees at the bottom (common coaching)', sources: [] },
    { measure: 'Back knee', setup: '', peak: '', norm: 'Just above the floor (common coaching)', sources: [] },
    { measure: 'Shoulder elevation', setup: '', peak: '', norm: 'Pressed to a nearly straight arm overhead (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled lunge; press about 1 s up, 1-1.5 s down (clinical opinion)', sources: [] },
  ],
  muscleNotes: {
    quads_r: 'Front-leg knee extensor in the lunge (clinical opinion).', glute_max_r: 'Front-leg hip extensor (clinical opinion).', ant_deltoid_r: 'Main shoulder flexor in the press (clinical opinion).', lat_deltoid_r: 'Assists the press (clinical opinion).',
    hamstrings_r: 'Help extend the front hip (clinical opinion).', adductors_r: 'Help extend the front hip from the bottom (clinical opinion).', calves_r: 'Steady the front ankle (clinical opinion).', triceps_r: 'Straightens the elbow at the top of the press (clinical opinion).',
    upper_traps_r: 'Rotates the shoulder blade up in the press (clinical opinion).', serratus_r: 'Rotates the shoulder blade up in the press (clinical opinion).', quads_l: 'The back leg helps push back to standing (clinical opinion).',
    glute_med_r: 'Keeps the front knee over the toes and the pelvis level (clinical opinion).', core: 'Braces the trunk under the one-arm load (clinical opinion).', obliques_r: 'Resist the side lean of a one-arm load (clinical opinion).', obliques_l: 'Resist the side lean of a one-arm load (clinical opinion).',
    spinal_extensors_r: 'Hold the trunk tall (clinical opinion).', spinal_extensors_l: 'Hold the trunk tall (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', hip_flexors_l: 'Lengthen on the back leg at the bottom (clinical opinion).',
  },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: [], plantedContacts: ['leg_l', 'ball_l'], measure: { name: 'kneeFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
  safety: { cautions: ['Choose a bell you can press without leaning or arching.', 'Stop if sharp knee, hip or shoulder pain occurs.'], modify: ['Shoulder pain: skip the press and hold the bell in the rack.'], regressions: ['Forward lunge with the bell in the rack (no press).', 'Half-kneeling kettlebell press.'], progressions: ['Heavier bell.', 'Two presses at the bottom of each lunge.', 'Walking lunge and press.'] },
});
const ex = X.rebase(X.runAuthor('forward-lunge'), meta);
// press keys on the bottom pose; the rack arm (press bottom) rides with the trunk through the lunge
const keys = S2.pressKeys(clone(ex.poses.bottom), { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
for (const p of Object.values(ex.poses)) H15.copyArm(p, keys.poses.bottom, 'r');
for (const k of ['p25', 'p50', 'p75', 'top']) ex.poses[`pr_${k}`] = H15.withArms(ex.poses.bottom, { r: keys.poses[k] });
ex.poses.pr_hold = clone(ex.poses.pr_top); ex.poses.pr_hold.ch.elbow_r.flex = r1(ex.poses.pr_top.ch.elbow_r.flex + 2);
// timeline: base keys up to the bottom, then the press, then the base push-back keys shifted
const base = ex.keyframes, tB = 2.9, ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const before = base.filter((k) => k.t <= tB), after = base.filter((k) => k.t > tB);
const shift = ph.rise.start - tB, a = ph.press.start, b = ph.press.end, c = ph.lowerPress.end;
const lerpT = (t0, t1, f) => +(t0 + (t1 - t0) * f).toFixed(3);
const pressK = [['pr_p25', a, b, 0.25], ['pr_p50', a, b, 0.5], ['pr_p75', a, b, 0.75], ['pr_top', a, b, 1]].map(([pose, t0, t1, f]) => ({ t: lerpT(t0, t1, f), pose }));
const lowK = [['pr_hold', b, c, 0.15], ['pr_p75', b, c, 0.4], ['pr_p50', b, c, 0.6], ['pr_p25', b, c, 0.8], ['bottom', b, c, 1]].map(([pose, t0, t1, f]) => ({ t: lerpT(t0, t1, f), pose }));
const sc = (ph.reset.end - ph.rise.start) / (6.0 - tB);
ex.keyframes = [...before, ...pressK, ...lowK, ...after.map((k) => ({ t: +(ph.rise.start + (k.t - tB) * sc).toFixed(3), pose: k.pose }))];
// base keys up to the bottom pause (2.9 s) match this meta's setup, step and lower phases; keep strictly increasing times
for (let i = 1; i < ex.keyframes.length; i++) if (ex.keyframes[i].t <= ex.keyframes[i - 1].t) ex.keyframes[i].t = +(ex.keyframes[i - 1].t + 0.02).toFixed(3);
ex.keyframes[ex.keyframes.length - 1].t = meta.timeline.duration;
ex.props = (ex.props || []).filter((p) => p.kind !== 'dumbbell').concat([X.kb('r', 'kbR', 'rack')]);
const Ws = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts), Wp = L.fk(ex.poses.pr_top, ex.contacts), F = require('./families/hips');
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${Math.round(Wb.ankle_r.p[0] - Wb.ankle_l.p[0])} cm between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Shoulder elevation', 'setup', `≈${Math.round(S2.humElev(Ws))}° in the rack`); set('Shoulder elevation', 'peak', `≈${Math.round(S2.humElev(Wp))}° at the top of the press`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step 0.8 s, lower 1.3 s, press 1.1 s, lower to the rack 1.3 s, push back 1.6 s');
X.measureRange(ex, meta, { pad: 6 });
// the racked bell rests on the back of the forearm against the upper arm and shoulder: those right-arm shapes are skipped
const rep = X.check(ex, { planted: ['leg_l'], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_r$/ }] });
rep.pressErr = keys.err.top;
X.finish(ex, rep, 'Kettlebell Forward Lunge and Press');
