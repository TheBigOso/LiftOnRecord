// Lunge Twist: stand tall with both arms reaching straight forward at chest
// height; step forward with the right foot into a lunge (left heel rolls up onto the ball of the foot) and, at the bottom,
// rotate the trunk and arms toward the front (right) leg; turn back to the centre, push off the front foot and step back
// to standing. Built on the forward-lunge keys (author-forward-lunge.js) with the arms and trunk rotation laid on top.
// Authored right leg stepping (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const M = require('./families/b7-32');
const meta = M.meta({
  id: 'lunge-twist', name: 'Lunge Twist', url: '',
  aliases: ['Forward lunge with rotation', 'Lunge with torso twist'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core (obliques)'], equipment: ['Body weight'],
  side: 'alternating',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'obliques_r', 'obliques_l'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensors absorb the step and drive the push back.', glute_max_r: 'Front-leg hip extensor, hardest out of the bottom.', adductors_r: 'Adductor magnus assists hip extension.', hamstrings_r: 'Assist hip extension and steady the knee.', calves_r: 'Front calf steadies the shin; back calf holds the heel up.', obliques: 'Turn the trunk toward the front leg and bring it back to the centre.', glute_med_r: 'Keeps the pelvis level and the knee over the toes while the trunk turns.', core: 'Holds the pelvis square while the chest rotates.', spinal_extensors: 'Keep the trunk tall during the turn.', ant_deltoid: 'Hold the straight arms out in front.', hip_flexors_l: 'Rear-leg hip flexors lengthen at the bottom.' },
  breathing: { pattern: 'Inhale as you step and lower, exhale as you turn; inhale back to the centre, exhale as you push back.', cadence: 'About 1.8 s step and lower, 0.6 s turn and back, 1.6 s up and back' },
  rx: { reps: '8-10 per leg', progression: 'Hold a medicine ball or plate at arm length' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall, feet hip width, arms straight out in front at chest height.', w: 0.1 },
    { id: 'step', label: 'Step forward', end: 1.6, breath: 'inhale', cue: 'Take a long step forward with the right foot and land heel first.', w: 0.4 },
    { id: 'lower', label: 'Lower', end: 2.3, breath: 'inhale', cue: 'Lower until the front knee is about 90 degrees and the back knee is just above the floor.', w: 0.75 },
    { id: 'twist', label: 'Twist to the front leg', end: 3.3, breath: 'exhale', cue: 'Turn the chest and arms toward the front leg, hips square, then back to the centre.', w: 1 },
    { id: 'rise', label: 'Push back', end: 4.5, breath: 'exhale', cue: 'Push off the front foot and step back to standing.', w: 0.6 },
    { id: 'reset', label: 'Stand, reset', end: 6.0, cue: 'Stand tall; alternate legs.', w: 0.1 },
  ],
  mistakes: [['Twisting from the knee', 'Keep the front knee pointing over the toes; the turn comes from the trunk.'], ['Hips turning with the chest', 'Keep the pelvis square to the front.'], ['Rushing the turn', 'Rotate slowly and pause at the end.'], ['Short step', 'Step far enough that the front shin stays near vertical.']],
  kin: [['Step length', 'Front knee over the foot at the bottom; a step about one leg length (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Trunk rotation', 'About 30-45 degrees toward the front leg, pelvis square (clinical opinion)', []], ['Tempo', 'Controlled step and lower, slow turn (clinical opinion)', []]],
  sources: ['lunge2015', 'farrokhi2008'],
  safety: { cautions: ['Low-back pain with rotation: keep the turn small or skip it.'], modify: ['Balance concerns: turn with the hands on the chest instead of the arms out.', 'Knee pain: shorten the range.'], regressions: ['Split squat with a twist (no stepping).', 'Forward lunge.'], progressions: ['Hold a medicine ball or plate at arm length.', 'Walking lunge with a twist.'] },
  act: { quads_r: [0.1, 0.85], glute_max_r: [0.08, 0.8], adductors_r: [0.06, 0.45], hamstrings_r: [0.06, 0.35], calves_r: [0.12, 0.35], obliques: [0.08, 0.6], glute_med_r: [0.1, 0.45], core: [0.15, 0.5], spinal_extensors: [0.1, 0.35], ant_deltoid: [0.15, 0.3] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.6, label: 'Step forward' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: [], plantedContacts: ['leg_l', 'ball_l', 'leg_r'], measure: { name: 'kneeFlexion', min: 85, max: 105 } },
});
const F = makeFamily({ toe: 6, half: 9 });
const STEP = 80, BACK = r1(BALL_SHIFT); // right ankle lands 80 cm ahead; the left rolls onto its ball (ankle moves 7.8 cm forward)
const S = F.split('r', STEP, BACK, { backKneeY: 14 }); // back knee 14 cm up: the rig v2 legs (thigh 40.6, shank 42.9) would bend it past 105 at 13
const P = (s) => F.pose(clone(s));
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
// single-leg stance on the left (flat) while the right swings
const onLeft = (rf, x, knee, pitch = -4, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
// Root and pitch part-way between two specs (for the heel-roll keys)
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
const SP = {
  reach: onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -6),
  heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
  unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6),
  rollDown: onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -8),
};
const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
const poses = {
  stand: P(stand),
  lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)),
  reach: P(SP.reach),
  up16: roll(SP.reach, SP.heel, 0.25, 16, 59, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 66, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 73, 1.6),
  heel: P(SP.heel),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(SP.unload),
  dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 74, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 70, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 66, 4.3),
  rollDown: P(SP.rollDown), // back heel down before the weight passes back over it
  swingBack: P(onLeft({ c: 'flat', x: 36, lift: 7, w: 0 }, 6, 12, -6)),
  preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)),
  land: P(stand),
};
// arms straight out in front at chest height the whole loop; the trunk turns toward the front (right) leg at the bottom
const TW = 38;
for (const k of Object.keys(poses)) poses[k] = M.armsFK(poses[k], { plane: 84, elev: 82, elbow: 6, sc: { protract: 8, elevate: 4 } });
poses.twist = M.twist(poses.bottom, TW); poses.twist50 = M.twist(poses.bottom, TW / 2);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.2, pose: 'reach' }, { t: 1.265, pose: 'up16' }, { t: 1.33, pose: 'up32' }, { t: 1.395, pose: 'up48' }, { t: 1.46, pose: 'heel' }, { t: 1.6, pose: 'top' },
  { t: 1.85, pose: 'd33' }, { t: 2.15, pose: 'd66' }, { t: 2.3, pose: 'bottom' }, { t: 2.5, pose: 'twist50' }, { t: 2.75, pose: 'twist' }, { t: 2.95, pose: 'twist' }, { t: 3.1, pose: 'twist50' }, { t: 3.3, pose: 'bottom' }, { t: 3.5, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.8, pose: 'unload' }, { t: 3.85, pose: 'dn48' }, { t: 3.9, pose: 'dn32' }, { t: 3.95, pose: 'dn16' }, { t: 4.0, pose: 'rollDown' }, { t: 4.15, pose: 'swingBack' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'land' }, { t: 6.0, pose: 'stand' }];
delete poses.settle;
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm forward (${r1(STEP - BACK)} cm between ankle centres once the back heel is up)`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Trunk rotation', 'setup', 'Facing forward'); set('Trunk rotation', 'peak', `≈${TW}° toward the front leg (spine channels), pelvis square`);
set('Tempo', 'peak', 'Step 0.8 s, 0.7 s down, 1.0 s turn and back, 0.35 s up, step back 0.85 s');
console.log(`Lunge Twist: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
