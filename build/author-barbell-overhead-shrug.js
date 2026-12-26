// Barbell Overhead Shrug:
// standing tall, feet hip width and planted, the bar locked out overhead on straight arms with a wide
// grip (76 cm between the handle centres), bar over the shoulders and mid-foot. From shoulders relaxed (bar a little lower)
// shrug straight up toward the ears so the bar rises a few cm, arms locked, hold 1 s, lower slowly. The bar is taken
// overhead first (press or jerk, not shown). b6-02.js oly() kit
// (author-barbell-shoulder-grip-upright-row.js): both arms solved onto the bar at every key on one continuous branch, so
// the grip width stays constant; the overhead keys are reached through the rack and mid-press keys (as in
// author-push-press.js) so the arms sit on the pressing branch, then only the shoulder girdle elevation changes. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const M8 = require('./families/b8-15');
const ID = 'barbell-overhead-shrug';
const meta = M8.derive({
  id: ID, base: 'dumbbell-shrug', name: 'Barbell Overhead Shrug', url: M8.gv(11662, ID),
  aliases: ['Overhead barbell shrug', 'Lockout shrug', 'Overhead scapular elevation'],
  equipment: ['Barbell'], bodyPart: 'Back (upper trapezius)', secondaryBodyParts: ['Shoulders', 'Arms (triceps, isometric)', 'Core'], difficulty: 'Intermediate', retime: [0.8, 1.8, 2.8, 4.3, 5.0],
  cues: ['Press or jerk the bar overhead. Feet hip width, knees soft, arms locked, bar over the shoulders and mid-foot; let the shoulders sink a little.', 'Shrug the shoulders straight up toward the ears, pushing the bar higher; arms stay locked.', 'Hold the top for a second, head through, ribs down.', 'Lower slowly until the shoulders are relaxed again, arms still locked.', 'Keep the bar balanced overhead; re-brace.'],
  mistakes: [['Bending the elbows', 'Arms locked the whole set; only the shoulder blades move.'], ['Arching the low back', 'Ribs down, glutes squeezed.'], ['Bar drifting in front of the head', 'Bar over the back of the neck and mid-foot.'], ['Short, bouncing reps', 'Hold the top for a second and lower slowly.']],
  kin: { 'Arm position': { norm: 'Arms locked overhead; shrugging with the arms elevated loads the upper trapezius in its upward-rotation role (clinical opinion; Pizzari 2014 for shrug arm position)' } },
  safety: { cautions: ['Use a light bar and a clear space; know how to dump the bar forward.', 'Shoulder pain overhead or poor overhead mobility: skip this one.', 'Stop if neck pain, headache or tingling into the arms occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Neck discomfort: smaller range, lighter bar.'], regressions: ['Dowel or empty-bar overhead shrug.', 'Dumbbell overhead hold.'], progressions: ['Heavier bar.', 'Overhead walk (carry).'] },
  replace: [[/dumbbells?/gi, 'bar']],
});
const GW = +(process.env.GW ?? 76);
const O = W6.oly({ GW, env: process.env });
const { F, flat, sc, ARM, poses, errs, seq, K } = O;
const T = M8.T_(meta), D = meta.timeline.duration;
const rack = { feet: flat, knee: 5, pitch: 0, sc: sc(4, 8), neck: [0, 0] };
let k = O.addK('rack', O.solve(rack, ARM.rack, false));
O.state.guess = k.guess.slice(); k = O.addK('rack', O.solve(rack, ARM.rack, true));
k = O.link(k, 'pmid', { feet: flat, knee: 5, pitch: 1, sc: sc(2, 16), neck: [-8, -10] }, ARM.pmid, 3, 0, 0.1);
k = O.link(k, 'd0', { feet: flat, knee: 5, pitch: 0, sc: sc(0, 10), neck: [-2, -2] }, ARM.ptop, [0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.96], 0.1, 0.2);
seq.length = 0;
const ELEV = +(process.env.ELEV ?? 36);
const top = { feet: flat, knee: 5, pitch: 0, sc: sc(-2, ELEV), neck: [-2, -2] };
O.link(K.d0, 'top', top, ARM.ptop, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9], T.raise[0], T.raise[1]);
const ease = (u) => u * u * (3 - 2 * u);
const ups = seq.filter((x) => x.name !== 'd0');
for (const n of Object.keys(poses)) if (/^(rack|pmid|d0_)/.test(n)) delete poses[n];
const keyframes = [{ t: 0, pose: 'd0' }, { t: T.setup[1], pose: 'd0' }];
ups.forEach((x) => keyframes.push({ t: +(T.raise[0] + (T.raise[1] - T.raise[0]) * ease((x.t - T.raise[0]) / (T.raise[1] - T.raise[0]))).toFixed(3), pose: x.name }));
keyframes.push({ t: T.hold[1], pose: 'top' });
for (let i = ups.length - 2; i >= 0; i--) { const u = (ups[i].t - T.raise[0]) / (T.raise[1] - T.raise[0]); keyframes.push({ t: +(T.lower[0] + (T.lower[1] - T.lower[0]) * (1 - ease(u))).toFixed(3), pose: ups[i].name }); }
keyframes.push({ t: T.lower[1], pose: 'd0' }, { t: D, pose: 'd0' });
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/, probe: M8.headProbe }, 500);
M8.fit(ex, 'trunkFlexion', 3);
const Wb = L.fk(poses.d0, F.contacts), Wt = L.fk(poses.top, F.contacts), b0 = EQ.barAt(Wb, BB.GRIP), b1 = EQ.barAt(Wt, BB.GRIP);
const set = H.setKin(ex);
set('Shoulder girdle elevation', 'setup', `Shoulders down (elevation ${poses.d0.ch.sc_r.elevate}°)`); set('Shoulder girdle elevation', 'peak', `Shrugged to ${poses.top.ch.sc_r.elevate}°; bar ${r1(b1.c[1] - b0.c[1])} cm higher`);
set('Arm position', 'setup', `Overhead, ${GW} cm between the handle centres, arms locked`); set('Arm position', 'peak', `Arms straight (elbow ${Math.round(poses.top.ch.elbow_r.flex)}°); grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.raise[1] - T.raise[0])} s up, ${r1(T.hold[1] - T.hold[0])} s hold, ${r1(T.lower[1] - T.lower[0])} s down`);
const maxErr = Math.max(...Object.values(errs));
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  maxErr ${maxErr} sweep ${JSON.stringify(sw)} rise ${r1(b1.c[1] - b0.c[1])} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
if (sw.widthRange > 1.5 || maxErr > 0.6) bad.push('grip width');
if (sw.barFloor < -0.1 || sw.barBody < -0.3 || sw.head < 0) bad.push('bar through the body');
if (Math.max(poses.d0.ch.elbow_r.flex, poses.top.ch.elbow_r.flex) > 10) bad.push('elbows bend');
if (sw.slide > 0.05) bad.push('feet slide');
if (b1.c[1] - b0.c[1] < 4) bad.push('bar barely rises');
M8.fail(ID, bad);
