// Squat and Alternating Hip Extension:
// stand with the feet about hip width, hands clasped in front of the chest. Squat down to about parallel,
// stand up, shift onto the left leg and drive the straight right leg back (hip extension, glute squeeze, trunk tipping a
// little forward), bring it back beside the left foot; squat again and extend the left leg. The planted foot stays put
// (lunge family leg contacts at full weight); the working leg is set by its joint channels (contacts at weight 0). The left
// half of the loop is the mirror of the right half. Built as author-alternate-heel-touch-side-kick-squat.js (lunge,
// b6-12) with a plain squat and a backward leg drive instead of the heel touch and side kick.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const X = require('./families/b6-12');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'squat-and-alternating-hip-extension';
const meta = F7.meta({
  id: ID, name: 'Squat and Alternating Hip Extension', url: K.GV(20848, 'squat-and-alternating-hip-extension-female'), refTitle: 'Squat and Alternating Hip Extension (female)',
  aliases: ['Squat to glute kickback', 'Squat with alternating back leg lift', 'Bodyweight squat and standing kickback'], bodyPart: 'Hips (glutes)', secondary: ['Thighs (quadriceps, hamstrings)', 'Waist (core)'],
  equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Compound (squat, then single-leg stance with hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 10, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } },
  muscles: { target: F7.both('glute_max', 'quads'), synergist: F7.both('hamstrings', 'adductors', 'calves'), stabilizer: ['core', ...F7.both('glute_med', 'spinal_extensors')], lengthened: [] },
  notes: { glute_max_r: 'Drives the hips up out of the squat and the straight leg back (Contreras 2015 on hip extension).', glute_max_l: 'Drives the hips up out of the squat and the straight leg back (clinical opinion).', glute_med_r: 'Holds the pelvis level on the standing leg (clinical opinion).', glute_med_l: 'Holds the pelvis level on the standing leg (clinical opinion).', quads_r: 'Knee extension out of the squat (clinical opinion).', quads_l: 'Knee extension out of the squat (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, out as you stand and drive the leg back.', cadence: 'About 4 s per side' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: 'Controlled', rest: '45-60 s', load: 'Bodyweight', progression: 'Ankle weights or a band around the ankles' },
  phases: [
    { id: 'setup', label: 'Stand', end: 0.5, cue: 'Feet hip width, hands clasped at the chest, chest tall.', w: 0.1 },
    { id: 'squatR', label: 'Squat', end: 1.5, breath: 'inhale', cue: 'Sit the hips back and down to about parallel, knees over the toes.', w: 0.8 },
    { id: 'bottomR', label: 'Bottom', end: 1.8, breath: 'hold', cue: 'Chest up at the bottom.', w: 1 },
    { id: 'upR', label: 'Stand up', end: 2.6, breath: 'exhale', cue: 'Drive through the whole foot and stand tall.', w: 0.9 },
    { id: 'kickR', label: 'Right leg back', end: 3.1, breath: 'exhale', cue: 'Shift onto the left leg and drive the straight right leg back, squeezing the glute.', w: 1 },
    { id: 'holdR', label: 'Squeeze', end: 3.3, breath: 'hold', cue: 'Hips square, no arch in the low back.', w: 1 },
    { id: 'downR', label: 'Foot down', end: 3.9, breath: 'inhale', cue: 'Bring the foot back beside the other one.', w: 0.3 },
    { id: 'pause', label: 'Stand', end: 4.3, cue: 'Stand tall.', w: 0.1 },
    { id: 'squatL', label: 'Squat', end: 5.3, breath: 'inhale', cue: 'Squat again.', w: 0.8 },
    { id: 'bottomL', label: 'Bottom', end: 5.6, breath: 'hold', cue: 'Chest up at the bottom.', w: 1 },
    { id: 'upL', label: 'Stand up', end: 6.4, breath: 'exhale', cue: 'Stand tall.', w: 0.9 },
    { id: 'kickL', label: 'Left leg back', end: 6.9, breath: 'exhale', cue: 'Shift onto the right leg and drive the straight left leg back.', w: 1 },
    { id: 'holdL', label: 'Squeeze', end: 7.1, breath: 'hold', cue: 'Hips square, no arch in the low back.', w: 1 },
    { id: 'downL', label: 'Foot down', end: 7.7, breath: 'inhale', cue: 'Foot down and keep alternating.', w: 0.3 },
    { id: 'reset', label: 'Stand', end: 8.0, cue: 'Stand tall and repeat.', w: 0.1 },
  ],
  mistakes: [['Knees caving in on the squat', 'Push the knees out over the toes.'], ['Arching the low back on the kick', 'Brace the abs; lift only as far as the hip allows.'], ['Swinging the leg', 'Drive back with control and pause.'], ['Bending the standing knee a lot', 'Stand tall on a soft knee.']],
  kin: [['Stance', 'Feet about hip width (clinical opinion)', []], ['Knee flexion', 'About 100 degrees at the bottom of the squat, thighs about parallel (clinical opinion)', []], ['Hip extension', 'Straight leg back to about 20-30 degrees behind the body with the trunk tipped slightly forward (clinical opinion)', []], ['Tempo', 'About 1 s down, 0.8 s up, 0.5 s kick, 0.6 s back per side (clinical opinion)', []]],
  safety: { cautions: ['Knee pain: squat less deep.', 'Low-back pain: smaller back kick, no arching.'], modify: ['Hold a chair for balance on the kick.'], regressions: ['Bodyweight squat; standing kickback holding a chair.'], progressions: ['Ankle weights.', 'Band around the ankles.'] },
  act: Object.assign({ core: [0.08, 0.25] }, F7.act2({ glute_max: [0.05, 0.55], quads: [0.05, 0.5], hamstrings: [0.03, 0.3], adductors: [0.03, 0.2], calves: [0.05, 0.15], glute_med: [0.05, 0.3], spinal_extensors: [0.08, 0.25] })),
  cite: [],
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 2.6, to: 3.1, label: 'Right leg drives back' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: [] },
});
const HALF = 10, TOE = 8;
const F = makeFamily({ toe: TOE, half: HALF });
const env = (k, d) => +(process.env[k] ?? d);
const KNEE_B = env('KNEE_B', 100), PITCH_B = env('PITCH_B', -32), EXT = env('EXT', -19), LEAN = env('LEAN', -14);
const flat = (s, o = {}) => Object.assign({ c: 'flat', x: 0, z: s === 'r' ? HALF : -HALF }, o);
const clasp = (p) => X.claspArms(p);
function squatKey(knee, pitch, back) {
  const spec = F.rootY({ root: [r1(back), 80, 0], pitch: r1(pitch), spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: flat('r'), l: flat('l') } }, knee, 'r');
  return F.pose(Object.assign(spec, { arms: clasp }));
}
// standing on the left leg, right foot off the floor; ext: right hip extension fraction, trunk tipped forward
function onLeft(ext, shiftZ) {
  const spec = F.rootY({ root: [r1(2 * ext), 88, r1(-shiftZ)], pitch: r1(LEAN * ext), spine: { l5: 0, t12: 0, t6: 0 }, feet: { l: flat('l'), r: flat('r', { lift: 7, w: 0 }) } }, env('KNEE_K', 9), 'l');
  let p = F.pose(Object.assign(spec, { arms: clasp }));
  if (ext > 0) { const e1 = Math.min(1, ext), bump = Math.sin(Math.PI * e1); p.ch.hip_r = { flex: r1(EXT * ext), abd: r1(2 * e1), rot: 0 }; p.ch.knee_r = { flex: r1(14 + 34 * bump - 8 * e1) }; p.ch.ankle_r = { dorsi: r1(-10 * e1 - 15 * bump) }; }
  return p;
}
const stand = F.pose(Object.assign(F.stand({ r: flat('r'), l: flat('l') }, { knee: 6 }), { arms: clasp }));
const P = {
  d1: squatKey(5 + (KNEE_B - 5) * 0.35, PITCH_B * 0.3, -6), d2: squatKey(5 + (KNEE_B - 5) * 0.7, PITCH_B * 0.65, -12),
  bottom: squatKey(KNEE_B, PITCH_B, -16), bottomS: squatKey(KNEE_B + 1.5, PITCH_B - 1, -16.5),
  shift: onLeft(0, 4), k50: onLeft(0.5, 5), kick: onLeft(1, 6), kickS: onLeft(1.05, 6),
};
const poses = { stand };
for (const [n, p] of Object.entries(P)) { poses[`R_${n}`] = p; poses[`L_${n}`] = X.mirror(p); }
for (const p of Object.values(poses)) p.root.rot = { pitch: p.root.rot.pitch ?? 0, roll: p.root.rot.roll ?? 0 };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const side = (s) => {
  const sq = ph[`squat${s}`], bo = ph[`bottom${s}`], up = ph[`up${s}`], ki = ph[`kick${s}`], ho = ph[`hold${s}`], dn = ph[`down${s}`];
  const [a1, a2] = X.easeTimes([0.35, 0.7], sq.start, sq.end), [b1, b2] = X.easeTimes([0.3, 0.65], up.start, up.end);
  return [{ t: a1, pose: `${s}_d1` }, { t: a2, pose: `${s}_d2` }, { t: sq.end, pose: `${s}_bottom` }, { t: +((bo.start + bo.end) / 2).toFixed(3), pose: `${s}_bottomS` }, { t: bo.end, pose: `${s}_bottom` },
    { t: b1, pose: `${s}_d2` }, { t: b2, pose: `${s}_d1` }, { t: +(up.end - 0.06).toFixed(3), pose: 'stand' }, { t: +(ki.start + 0.04).toFixed(3), pose: 'stand' }, { t: +(ki.start + 0.17).toFixed(3), pose: `${s}_shift` }, { t: +(ki.start + 0.33).toFixed(3), pose: `${s}_k50` },
    { t: ki.end, pose: `${s}_kick` }, { t: +((ho.start + ho.end) / 2).toFixed(3), pose: `${s}_kickS` }, { t: ho.end, pose: `${s}_kick` }, { t: +(dn.start + 0.2).toFixed(3), pose: `${s}_k50` },
    { t: +(dn.start + 0.38).toFixed(3), pose: `${s}_shift` }, { t: +(dn.end - 0.04).toFixed(3), pose: 'stand' }];
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.squatR.start, pose: 'stand' }, ...side('R'), { t: ph.squatL.start, pose: 'stand' }, ...side('L'), { t: D, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
let kickFoot = 1e9;
const rep = X.scan(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { if ((pz.ik.leg_r.weight ?? 1) < 0.5 && (pz.ik.ball_r.weight ?? 0) < 0.5) kickFoot = Math.min(kickFoot, H.bottomOf(W, 'foot_r')); } });
const Wb = F.fk(P.bottom), Wk = F.fk(P.kick), Ws = F.fk(stand), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const behind = (W) => { const a = V.sub(W.ankle_r.p, W.hip_r.p); return Math.atan2(-a[0], -a[1]) / L.R.DEG; };
set('Stance', 'setup', `Ankles ${2 * HALF} cm apart, toes out ${TOE}°`); set('Stance', 'peak', 'The working foot returns to the same spot');
set('Knee flexion', 'setup', d(F.kneeOf(Ws, 'r'))); set('Knee flexion', 'peak', `${d(F.kneeOf(Wb, 'r'))} at the bottom of the squat, trunk ${d(F.trunkLean(Wb))} forward`);
set('Hip extension', 'setup', 'Both feet down'); set('Hip extension', 'peak', `Right hip ${d(P.kick.ch.hip_r.flex)} (joint channel); leg ${d(behind(Wk))} behind vertical, foot ${r1(H.bottomOf(Wk, 'foot_r'))} cm up; trunk ${d(F.trunkLean(Wk))} forward`);
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', '1 s down, 0.3 s pause, 0.8 s up, 0.5 s kick, 0.2 s squeeze, 0.6 s back per side');
const pk = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(Wb, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  bottom knee ${r1(F.kneeOf(Wb, 'r'))} behind ${r1(behind(Wk))} kickFootMin ${r1(kickFoot)}\n  ${JSON.stringify(rep)}`);
X.gate(ID, rep, poses, { extra: [kickFoot < 1 && `kicking foot near the floor ${r1(kickFoot)}`] });
