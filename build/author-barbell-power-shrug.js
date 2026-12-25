// Barbell Power Shrug:
// an explosive shrug from the hang. Standing with the bar at the thighs (overhand, 58 cm between the
// handle centres), feet hip width and planted; hinge and bend the knees until the bar is just above the knees (back flat,
// shoulders over the bar), then drive the hips and knees through hard, rising onto the balls of the feet as the shoulders
// shrug straight up (arms straight, no elbow bend), then settle back to the standing hang and lower under control. b6-02.js oly() kit
// (author-barbell-shoulder-grip-upright-row.js): both arms solved onto the bar at every key on one continuous branch, so
// the grip width stays constant; the hang hinge keys come from the kit's hingeCfg, the extension keys roll the feet onto the balls
// (as in the clean pull's extension). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const M8 = require('./families/b8-15');
const ID = 'barbell-power-shrug';
const meta = M8.derive({
  id: ID, base: 'dumbbell-shrug', name: 'Barbell Power Shrug', url: '',
  aliases: ['Power shrug', 'Hang power shrug', 'Explosive barbell shrug', 'Clean shrug'],
  phaseLabels: ['Stand at the hang', 'Dip to above the knees', 'Drive and shrug', 'Settle and reset', null],
  equipment: ['Barbell'], bodyPart: 'Back (upper trapezius)', secondaryBodyParts: ['Hips and thighs (hip and knee extension)', 'Calves', 'Lower back'], difficulty: 'Intermediate', mechanics: 'Compound (hip, knee and ankle extension with shoulder girdle elevation)', retime: [0.8, 1.8, 2.25, 3.6, 4.4],
  breathing: { pattern: 'Breathe in and brace at the top; hold the brace through the dip and drive; breathe out as you settle.', cadence: 'About 1 s dip, a fast drive and shrug, about 1.3 s settle' },
  muscles: { target: ['upper_traps_r', 'upper_traps_l'], synergist: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  act: { glute_max_r: [0.1, 0.6], glute_max_l: [0.1, 0.6], quads_r: [0.1, 0.55], quads_l: [0.1, 0.55], hamstrings_r: [0.1, 0.5], hamstrings_l: [0.1, 0.5], calves_r: [0.1, 0.6], calves_l: [0.1, 0.6], spinal_extensors_r: [0.15, 0.45], spinal_extensors_l: [0.15, 0.45] },
  notes: { glute_max_r: 'Drives the hips through (clinical opinion).', glute_max_l: 'Drives the hips through (clinical opinion).', quads_r: 'Extend the knees in the drive (clinical opinion).', quads_l: 'Extend the knees in the drive (clinical opinion).', hamstrings_r: 'Hold the hinge and extend the hips (clinical opinion).', hamstrings_l: 'Hold the hinge and extend the hips (clinical opinion).', calves_r: 'Rise onto the balls of the feet (clinical opinion).', calves_l: 'Rise onto the balls of the feet (clinical opinion).', spinal_extensors_r: 'Keep the back flat in the hinge (clinical opinion).', spinal_extensors_l: 'Keep the back flat in the hinge (clinical opinion).' },
  kinFixed: {}, checks: { stillJoints: [] },
  cues: ['Stand tall with the bar at the thighs, overhand grip just outside the legs, feet hip width.', 'Push the hips back and soften the knees until the bar is just above the knees; back flat, shoulders over the bar, arms long.', 'Drive the hips and knees through hard, rise onto the balls of the feet and shrug straight up; arms stay straight.', 'Settle back onto the heels to the standing hang, shoulders down, bar on the thighs.', 'Re-set the brace and repeat.'],
  mistakes: [['Bending the elbows to pull', 'Arms are ropes: the hips and the shrug lift the bar.'], ['Bar swinging away from the thighs', 'Keep it close; brush the thighs.'], ['Leaning back at the top', 'Finish tall, shoulders over or just behind the bar, not a backward lean.'], ['Rounding the back in the dip', 'Hinge with a flat back; dip only to just above the knees.']],
  kin: { 'Shoulder girdle elevation': { norm: 'An explosive shrug at full hip and knee extension, as in the second pull of the clean (common coaching; NSCA power clean guide)', sources: ['nsca_clean'] }, 'Arm position': { norm: 'Overhand, just outside the legs; arms straight throughout (common coaching)', sources: [] } },
  safety: { cautions: ['Learn the hang position first with a light bar; use straps for heavy sets.', 'Low-back pain: keep the dip short and the back flat, or skip the exercise.', 'Stop if neck pain, headache or tingling into the arms occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Neck discomfort: smaller range, lighter bar.'], regressions: ['Barbell shrug.', 'Hang pull without the rise onto the toes.'], progressions: ['Heavier bar with straps.', 'Clean pull or hang high pull.'] },
  replace: [[/dumbbells?/gi, 'bar']],
});
const GW = +(process.env.GW ?? 58);
const O = W6.oly({ GW, env: Object.assign({ EXM: 2 }, process.env) });
const { F, flat, roll, sc, HANG, EXT, poses, errs, seq, K } = O;
const T = M8.T_(meta), D = meta.timeline.duration;
// hang hinge: f = 1 standing, f = HF the bar just above the knees
const HF = +(process.env.HF ?? 0.62), FS = [1, 0.94, 0.88, 0.82, 0.77, 0.72, 0.68, 0.65, HF];
FS.forEach((f, i) => O.addK(`h${i}`, O.solve(O.hingeCfg(f), HANG, i > 0)));
const NH = FS.length - 1;
const ELEV = +(process.env.ELEV ?? 22);
const EXTC = { feet: roll(18), knee: 6, pitch: 0, sc: sc(0, ELEV) };
O.link(K[`h${NH}`], 'top', EXTC, EXT, [0.2, 0.4, 0.6, 0.8, 0.92], T.hold[0], T.hold[1] - 0.15, true);
const ups = seq.filter((x) => /^top/.test(x.name));
// settle: back down to the standing hang (flat feet, shoulders down)
seq.length = 0;
O.link(K.top, 'set', Object.assign({}, O.hingeCfg(1)), HANG, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9], T.lower[0], T.lower[1], true);
const downs = seq.slice();
const ease = (u) => u * u * (3 - 2 * u);
const keyframes = [{ t: 0, pose: 'set' }, { t: T.setup[1], pose: 'set' }];
for (let i = 1; i <= NH; i++) keyframes.push({ t: +(T.raise[0] + (T.raise[1] - T.raise[0]) * ease(i / NH)).toFixed(3), pose: `h${i}` });
ups.forEach((x) => keyframes.push({ t: x.t, pose: x.name }));
keyframes.push({ t: T.hold[1], pose: 'top' });
downs.forEach((x) => keyframes.push({ t: +(T.lower[0] + (T.lower[1] - T.lower[0]) * ease((x.t - T.lower[0]) / (T.lower[1] - T.lower[0]))).toFixed(3), pose: x.name }));
keyframes.push({ t: D, pose: 'set' });
delete poses.h0;
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/ }, 500);
M8.fit(ex, 'kneeFlexion', 3);
const Wb = L.fk(poses.set, F.contacts), Wt = L.fk(poses.top, F.contacts), b0 = EQ.barAt(Wb, BB.GRIP), b1 = EQ.barAt(Wt, BB.GRIP);
const set = H.setKin(ex);
set('Shoulder girdle elevation', 'setup', `Shoulders down (elevation ${poses.set.ch.sc_r.elevate}°); dip to the bar above the knees (knees ≈${Math.round(require('./families/b3-back').kneeOf(L.fk(poses[`h${NH}`], F.contacts), 'r'))}°)`); set('Shoulder girdle elevation', 'peak', `Shrugged to ${poses.top.ch.sc_r.elevate}°; bar ${r1(b1.c[1] - b0.c[1])} cm higher`);
set('Arm position', 'setup', `Overhand, ${GW} cm between the handle centres, arms straight`); set('Arm position', 'peak', `Arms straight (elbow ${Math.round(poses.top.ch.elbow_r.flex)}°); grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.raise[1] - T.raise[0])} s dip, ${r1(T.hold[1] - T.hold[0])} s drive and shrug, ${r1(T.lower[1] - T.lower[0])} s settle`);
const maxErr = Math.max(...Object.values(errs));
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  maxErr ${maxErr} worst ${JSON.stringify(Object.entries(errs).sort((a, b) => b[1] - a[1]).slice(0, 5))} sweep ${JSON.stringify(sw)} rise ${r1(b1.c[1] - b0.c[1])} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
if (sw.widthRange > 1.5 || maxErr > 0.6) bad.push('grip width');
if (sw.barFloor < -0.1 || sw.barBody < -0.3) bad.push('bar through the body');
if (sw.slide > 0.05) bad.push('feet slide');
if (b1.c[1] - b0.c[1] < 4) bad.push('bar barely rises');
console.log('  jump', JSON.stringify(O.P.jumps(ex)));
M8.fail(ID, bad);
