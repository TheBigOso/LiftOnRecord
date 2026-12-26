// Alternate Squat to Front Lunge:
// stand with the feet about hip width, hands clasped at the chest. Squat down to about parallel and stand up; then take a
// long step forward with the right foot into a front lunge (front knee about 90 degrees, back knee just above the floor,
// back heel up), push off the front foot and step back to standing. Squat again and lunge with the left leg. Planted feet
// keep their contacts; the stepping leg is channel-driven in the air. The left half of the loop is the mirror of the right
// half. Built from author-forward-lunge.js (lunge family split, heel roll, step keys) and the squat keys of
// author-squat-and-alternating-hip-extension.js.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const H = require('./families/hips');
const X = require('./families/b6-12');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'alternate-squat-to-front-lunge';
const meta = F7.meta({
  id: ID, name: 'Alternate Squat to Front Lunge', url: K.GV(21199, 'alternate-squat-to-front-lunge-female'), refTitle: 'Alternate Squat to Front Lunge (female)',
  aliases: ['Squat to forward lunge, alternating', 'Squat and front lunge combo', 'Bodyweight squat plus alternating forward lunge'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, adductors)', 'Calves', 'Waist (core)'],
  equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Compound (squat, then forward lunge)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } },
  muscles: { target: F7.both('quads', 'glute_max'), synergist: F7.both('adductors', 'hamstrings', 'calves'), stabilizer: ['core', ...F7.both('glute_med', 'spinal_extensors')], lengthened: [] },
  notes: { quads_r: 'Knee extension out of the squat and the lunge (front leg) (clinical opinion).', quads_l: 'Knee extension out of the squat and the lunge (front leg) (clinical opinion).', glute_max_r: 'Hip extension out of the squat and the lunge (clinical opinion).', glute_max_l: 'Hip extension out of the squat and the lunge (clinical opinion).', glute_med_r: 'Holds the knee over the foot in the lunge (clinical opinion).', glute_med_l: 'Holds the knee over the foot in the lunge (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down (squat and lunge), out on the way up.', cadence: 'About 5 s per side' },
  rx: { sets: '2-3', reps: '6-10 per side', tempo: 'Controlled', rest: '60 s', load: 'Bodyweight', progression: 'Hold dumbbells; add a pause at the bottom of each' },
  phases: [
    { id: 'setup', label: 'Stand', end: 0.5, cue: 'Feet hip width, hands clasped at the chest.', w: 0.1 },
    { id: 'squatR', label: 'Squat', end: 1.4, breath: 'inhale', cue: 'Sit the hips back and down to about parallel.', w: 0.8 },
    { id: 'bottomR', label: 'Bottom', end: 1.6, breath: 'hold', cue: 'Chest up, knees over the toes.', w: 1 },
    { id: 'upR', label: 'Stand up', end: 2.3, breath: 'exhale', cue: 'Stand tall.', w: 0.8 },
    { id: 'stepR', label: 'Step forward', end: 2.9, breath: 'inhale', cue: 'Take a long step forward with the right foot, heel first.', w: 0.5 },
    { id: 'lungeR', label: 'Lunge', end: 3.9, breath: 'inhale', cue: 'Lower until the front knee is about 90 degrees and the back knee is just above the floor.', w: 1 },
    { id: 'backR', label: 'Step back', end: 5.0, breath: 'exhale', cue: 'Push off the front foot and step back to standing.', w: 0.8 },
    { id: 'squatL', label: 'Squat', end: 5.9, breath: 'inhale', cue: 'Squat again.', w: 0.8 },
    { id: 'bottomL', label: 'Bottom', end: 6.1, breath: 'hold', cue: 'Chest up, knees over the toes.', w: 1 },
    { id: 'upL', label: 'Stand up', end: 6.8, breath: 'exhale', cue: 'Stand tall.', w: 0.8 },
    { id: 'stepL', label: 'Step forward', end: 7.4, breath: 'inhale', cue: 'Step forward with the left foot.', w: 0.5 },
    { id: 'lungeL', label: 'Lunge', end: 8.4, breath: 'inhale', cue: 'Lower into the lunge.', w: 1 },
    { id: 'backL', label: 'Step back', end: 9.5, breath: 'exhale', cue: 'Push back to standing and keep alternating.', w: 0.8 },
  ],
  mistakes: [['Knees caving in', 'Keep the knees over the toes in the squat and the lunge.'], ['Short lunge step', 'Step long enough that the front shin stays near vertical.'], ['Back knee slamming down', 'Lower under control to just above the floor.'], ['Leaning far forward', 'Chest tall in both movements.']],
  kin: [['Squat depth', 'About 100 degrees of knee flexion, thighs about parallel (clinical opinion)', []], ['Step length', 'About one leg length forward (clinical opinion)', []], ['Front knee', 'About 90 degrees at the bottom of the lunge (clinical opinion)', []], ['Back knee', 'Just above the floor, heel up (clinical opinion)', []], ['Tempo', 'About 0.9 s down and 0.7 s up in the squat; 0.6 s step, 1 s down, 1.1 s back in the lunge (clinical opinion)', []]],
  safety: { cautions: ['Knee pain: shallower squat and lunge.', 'Balance: hold a chair or wall beside you.'], modify: ['Shorter lunge step.'], regressions: ['Bodyweight squat; split squat in place.'], progressions: ['Dumbbells at the sides.', 'Jump squat to lunge.'] },
  act: Object.assign({ core: [0.08, 0.25] }, F7.act2({ quads: [0.05, 0.6], glute_max: [0.05, 0.55], adductors: [0.03, 0.3], hamstrings: [0.03, 0.25], calves: [0.05, 0.2], glute_med: [0.05, 0.3], spinal_extensors: [0.08, 0.25] })),
  cite: [],
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 2.3, to: 2.9, label: 'Right foot steps forward' }],
  checks: { plantedContacts: [], stillJoints: [] },
});
const F = makeFamily({ toe: 6, half: 9 });
const STEP = 78, BACK = r1(BALL_SHIFT);
const S = F.split('r', STEP, BACK, { backKneeY: 14 });
const clasp = (p) => X.claspArms(p);
const P = (s) => F.pose(Object.assign(clone(s), { arms: clasp }));
const flat = (x, s) => ({ c: 'flat', x, z: s === 'r' ? 9 : -9 });
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const squat = (knee, pitch, back) => F.rootY({ root: [r1(back), 80, 0], pitch: r1(pitch), spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } } }, knee, 'r');
const onLeft = (rf, x, knee, pitch = -4, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
const SP = {
  reach: onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -6),
  heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
  unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6),
  rollDown: onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -8),
};
const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
const KB = 100, PB = -32;
const R = {
  d1: P(squat(5 + (KB - 5) * 0.35, PB * 0.3, -6)), d2: P(squat(5 + (KB - 5) * 0.7, PB * 0.65, -12)), sq: P(squat(KB, PB, -16)), sqS: P(squat(KB + 1.5, PB - 1, -16.5)),
  lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)), reach: P(SP.reach),
  up16: roll(SP.reach, SP.heel, 0.25, 16, 59, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 66, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 73, 1.6),
  heel: P(SP.heel), top: P(S.top), l33: P(S.at(0.33)), l66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(SP.unload),
  dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 74, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 70, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 66, 4.3),
  rollDown: P(SP.rollDown), swingBack: P(onLeft({ c: 'flat', x: 36, lift: 7, w: 0 }, 6, 12, -6)), preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)),
};
void flat;
const poses = { stand: P(stand) };
for (const [n, p] of Object.entries(R)) { poses[`R_${n}`] = p; poses[`L_${n}`] = X.mirror(p); }
for (const p of Object.values(poses)) p.root.rot = { pitch: p.root.rot.pitch ?? 0, roll: p.root.rot.roll ?? 0 };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const at = (id, f) => +(ph[id].start + (ph[id].end - ph[id].start) * f).toFixed(3);
// step (0.6 s) and step back (1.1 s) use the forward-lunge key timing, scaled
const side = (s) => [
  [at(`squat${s}`, 0.35), 'd1'], [at(`squat${s}`, 0.7), 'd2'], [ph[`squat${s}`].end, 'sq'], [at(`bottom${s}`, 0.5), 'sqS'], [ph[`bottom${s}`].end, 'sq'],
  [at(`up${s}`, 0.3), 'd2'], [at(`up${s}`, 0.65), 'd1'], [at(`up${s}`, 0.95), null],
  [at(`step${s}`, 0.25), 'lift'], [at(`step${s}`, 0.5), 'reach'], [at(`step${s}`, 0.58), 'up16'], [at(`step${s}`, 0.66), 'up32'], [at(`step${s}`, 0.74), 'up48'], [at(`step${s}`, 0.82), 'heel'], [ph[`step${s}`].end, 'top'],
  [at(`lunge${s}`, 0.3), 'l33'], [at(`lunge${s}`, 0.6), 'l66'], [at(`lunge${s}`, 0.85), 'bottom'], [at(`lunge${s}`, 0.93), 'settle'], [ph[`lunge${s}`].end, 'bottom'],
  [at(`back${s}`, 0.3), 'r50'], [at(`back${s}`, 0.52), 'top'], [at(`back${s}`, 0.6), 'unload'], [at(`back${s}`, 0.635), 'dn48'], [at(`back${s}`, 0.67), 'dn32'], [at(`back${s}`, 0.705), 'dn16'], [at(`back${s}`, 0.74), 'rollDown'], [at(`back${s}`, 0.82), 'swingBack'], [at(`back${s}`, 0.92), 'preLand']]
  .map(([t, n]) => ({ t, pose: n ? `${s}_${n}` : 'stand' }));
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.setup.end, pose: 'stand' }, ...side('R'), { t: ph.backR.end, pose: 'stand' }, ...side('L'), { t: D, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
let airFoot = 1e9;
const rep = X.scan(ex, { planted: [], probe: (W, pz) => { for (const s of ['r', 'l']) if ((pz.ik[`leg_${s}`].weight ?? 1) < 0.5 && (pz.ik[`ball_${s}`].weight ?? 0) < 0.5 && pz.ik[`leg_${s}`].target[1] > L.ANKLE_H + 2) airFoot = Math.min(airFoot, H.bottomOf(W, `foot_${s}`)); } });
const Wq = F.fk(R.sq), Wb = F.fk(R.bottom), Ws = F.fk(poses.stand), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Squat depth', 'setup', d(F.kneeOf(Ws, 'r'))); set('Squat depth', 'peak', `${d(F.kneeOf(Wq, 'r'))}; trunk ${d(F.trunkLean(Wq))} forward`);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm forward`);
set('Front knee', 'setup', '–'); set('Front knee', 'peak', d(F.kneeOf(Wb, 'r')));
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `${d(F.kneeOf(Wb, 'l'))}, ${r1(Wb.knee_l.p[1])} cm above the floor (joint centre)`);
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', '0.9 s down, 0.2 s pause, 0.7 s up; 0.6 s step, 1 s down, 1.1 s back per side');
const pk = Math.max(F.kneeOf(Wq, 'r'), F.kneeOf(Wb, 'r'), F.kneeOf(Wb, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  squat knee ${r1(F.kneeOf(Wq, 'r'))} lunge ${r1(F.kneeOf(Wb, 'r'))}/${r1(F.kneeOf(Wb, 'l'))} airFootMin ${r1(airFoot)}\n  ${JSON.stringify(rep)}`);
X.gate(ID, rep, poses, { extra: [airFoot < -0.5 && `foot in the air below the floor ${r1(airFoot)}`] });
