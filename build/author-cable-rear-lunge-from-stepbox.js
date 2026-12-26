// Cable Rear Lunge from Stepbox: a deficit reverse lunge
// holding two D-handles from low pulleys in front. Standing tall on a low step box (10 cm), a handle in each hand with the
// arms long at the sides, the athlete steps the left foot back off the box onto the ball of the foot on the floor, lowers
// straight down until the back knee is just above the floor (the front foot stays flat on the box: planted contact), then
// drives up through the front heel and steps back up onto the box. Authored on the right (front) leg; the player mirrors.
// Lunge build from author-dumbbell-reverse-lunge-from-deficit.js (build/families/lunge.js); cable checks from
// build/families/b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');
const G = require('./families/g3-meta');
const KC = require('./families/b7-06');

const URL = '';
const m = G.build({
  id: 'cable-rear-lunge-from-stepbox', name: 'Cable Rear Lunge from Stepbox', ref: ['8194', URL, 'Cable Rear Lunge from Stepbox', false],
  aliases: ['Cable deficit reverse lunge', 'Low-pulley reverse lunge off a step', 'Cable rear lunge from a box'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hamstrings', 'Forearms (grip)'], equipment: ['Cable machine (two low pulleys)', 'D-handles', 'Step box (10 cm)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral (alternate legs)', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'quads_l', 'glute_max_l'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors*', 'forearm_flexors*', 'ant_deltoid*'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensor; the deficit deepens the front knee and hip (clinical opinion; lunge2015 for reverse lunge moments).', glute_max_r: 'Front-leg hip extensor, loaded more by the deeper hip flexion from the step (clinical opinion).',
    glute_med_r: 'Holds the pelvis level over the front foot (clinical opinion).', hip_flexors_l: 'The back hip extends and the hip flexors lengthen (clinical opinion).', ant_deltoid: 'The cables pull the hands forward: hold the arms at the sides (clinical opinion).' },
  breathing: ['Breathe in as you step back and lower, breathe out as you drive up.', 'Step back 0.8 s, about 1 s down, 0.75 s up'],
  rx: ['3', '8-10 each leg', '2-0-1-0', '2 times a week', 'Heavier stack or a higher step (up to about 15 cm). The load is user-chosen.'],
  phases: [['setup', 'Stand on the step', 0, 0.8, 'natural', 0.15, 'Stand on a low step facing two low pulleys, a handle in each hand, arms long at the sides.'],
    ['step', 'Step back off the step', 0.8, 1.6, 'inhale', 0.35, 'Step the left foot back off the step and land softly on its ball.'],
    ['lower', 'Lower', 1.6, 2.6, 'inhale', 0.7, 'Lower straight down until the back knee is just above the floor, chest tall.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.75, 'Front knee over the foot, front heel down, back knee just off the floor.'],
    ['rise', 'Drive up', 2.9, 3.65, 'exhale', 1, 'Drive through the front heel and stand up.'],
    ['return', 'Step back up', 3.65, 4.5, 'exhale', 0.35, 'Bring the left foot back up onto the step.'],
    ['reset', 'Reset', 4.5, 6.0, 'natural', 0.15, 'Stand tall on the step and reset.']],
  mistakes: [['Front heel lifting', 'Keep the weight through the whole front foot; step back far enough.'], ['Dropping onto the back knee', 'Lower under control and stop just above the floor.'],
    ['Letting the cables pull you forward', 'Keep the arms at the sides and the chest tall.'], ['Step too high', 'Start around 5-10 cm; the knee should not pass about 110 degrees.']],
  kin: [['Step length', 'Long enough for the front shin to stay near vertical (common coaching)', []], ['Front knee', 'Around 90-110 degrees at the bottom (clinical opinion; lunge2015 for reverse lunge joint moments)', ['lunge2015']],
    ['Back knee', 'Just above the floor (common coaching)', []], ['Trunk inclination', 'Slight forward lean increases the hip demand (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, about 1 s down and 1 s up (clinical opinion)', []]],
  sources: ['lunge2015', 'farrokhi2008', 'hiplunge2009'],
  safety: { cautions: ['Check the cables, clips and handles before the set.', 'Stop if sharp pain occurs.'], modify: ['Knee pain: drop the step and lunge from the floor.'], regressions: ['Cable reverse lunge from the floor.', 'Bodyweight deficit reverse lunge.'], progressions: ['Heavier stack.', 'Higher step (up to about 15 cm).'] },
  camera: 'side', cameraOver: { side: { yaw: -10, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Front knee about 100' }],
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const STEP_H = 10, BACK = -84;
const box = { id: 'step', kind: 'box', center: [3, 0, 0], size: [42, STEP_H, 60] };  // spans x -18..24: the front foot sits on it, the back foot steps off
const arms = (p) => { const q = KC.setArm(clone(p), 'r', { plane: 25, elev: 9, axial: 0, flex: 12, pron: 0, sc: [2, -2] }); return KC.mirrorArm(q); };
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const FR = { c: 'flat', x: 0, lift: STEP_H };
// split stance: right foot flat on the step, left on its ball on the floor
const base = (pitch) => ({ root: [r1(BACK / 2 + 3), 85, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: FR, l: { c: 'ball', x: BACK } } });
const top = F.solveRoot(base(-12), { knee: 26, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 30) * 0.5]] });
const bottom = F.solveRoot(base(-14), { knee: 104, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - 14) * 0.5]] });
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bottom.root[i] - v) * f)); s.pitch = r1(top.pitch + (bottom.pitch - top.pitch) * f); return s; };
const stand = F.stand({ r: FR, l: { c: 'flat', x: 0, lift: STEP_H } }, { knee: 4 });
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 95, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: FR, l: lf } }, knee, 'r');
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: STEP_H + 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -58, lift: 7, w: 0 }, r1(top.root[0] * 0.6), 16, 1, -10)),
  touch: P(Object.assign(clone(top), { feet: { r: FR, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(top), d33: P(at(0.33)), d66: P(at(0.66)), bottom: P(bottom), settle: P(at(0.99)), r50: P(at(0.5)),
  unload: P(Object.assign(clone(top), { root: [r1(top.root[0] + 4), top.root[1], 0], feet: { r: FR, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -36, lift: STEP_H + 9, w: 0, pitch: 6 }, -6, 13, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: STEP_H + 1.2, w: 0, pitch: 0 }, -1, 6)),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.25, pose: 'reach' }, { t: 1.45, pose: 'touch' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.85, pose: 'unload' }, { t: 4.1, pose: 'swingIn' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'stand' }, { t: 6.0, pose: 'stand' }];
const AR = [62, 8, 42], AL = [62, 8, -42];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [box, KC.tower(AR, [8, 14], 'tower_r'), KC.tower(AL, [8, -14], 'tower_l'), KC.handle(AR, 'r'), KC.handle(AL, 'l')] });
const crep = KC.check(ex.exercise.id, Object.assign(clone(ex), { checks: Object.assign(clone(ex.checks), { measure: undefined }) }), { minLine: 1, items: [KC.handleClear('r'), KC.handleClear('l')], jumpJoints: [] });
const lrep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
// left foot vs the step: the swinging/landing foot must stay above the step top while over it
const tl = L.R.buildTimeline(ex); let footBox = 1e9;
for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 600) * 6), ex.contacts); for (const [j, h] of [['ankle_l', 6.8], ['toe_l', 0.7]]) { const p = W[j].p; if (p[0] > -18 && p[0] < 24) footBox = Math.min(footBox, p[1] - STEP_H - h); } }
H.kin(ex, {
  'Step length': ['Feet together on the step', `${-BACK} cm back between ankle centres, the back foot ${STEP_H} cm lower`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°, front hip ≈${Math.round(poses.bottom.ch.hip_r.flex)}°`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  'Trunk inclination': [`≈${Math.round(F.trunkLean(Ws))}°`, `≈${Math.round(F.trunkLean(Wb))}°`],
  Tempo: ['Stand 0.8 s', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step up 0.85 s'],
});
H.finish(ex, m, { pad: 6, extra: { lines: crep.lines, item: crep.item, jump: crep.jump, footAboveStep: r1(footBox), back: lrep.kneeYmin }, fails: footBox < -0.4 ? ['foot through the step'] : [] });
