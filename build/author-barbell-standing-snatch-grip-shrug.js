// Barbell Standing Snatch Grip Shrug:
// standing tall, feet hip width and planted, knees soft, wide snatch grip (88 cm between the
// handle centres), arms long with the bar hanging at the hip crease. Shrug the shoulders straight up toward the ears
// (arms stay straight, no elbow bend, no roll), hold 1 s at the top, lower slowly to a full stretch. b6-02.js oly() kit
// (author-barbell-shoulder-grip-upright-row.js): both arms solved onto the bar at every key on one continuous branch, so
// the grip width stays constant; only the shoulder girdle elevation changes between keys. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const M8 = require('./families/b8-15');
const ID = 'barbell-standing-snatch-grip-shrug';
const meta = M8.derive({
  id: ID, base: 'dumbbell-shrug', name: 'Barbell Standing Snatch Grip Shrug', url: '',
  aliases: ['Snatch-grip barbell shrug', 'Wide-grip barbell shrug', 'Snatch-grip shrug'],
  equipment: ['Barbell'], bodyPart: 'Back (upper trapezius)', retime: [0.8, 1.8, 2.8, 4.3, 5.0],
  cues: ['Stand tall, feet hip width, knees soft. Wide snatch grip, arms long, bar hanging at the hip crease.', 'Shrug the shoulders straight up toward the ears; arms stay straight.', 'Hold the top for a second, neck long, chin level.', 'Lower slowly to a full stretch, shoulders down.', 'Reset the grip and posture.'],
  mistakes: [['Rolling the shoulders', 'Straight up and straight down; rolling adds nothing.'], ['Bending the elbows to pull', 'Arms are hooks: keep them straight.'], ['Poking the chin forward', 'Keep the neck long and the chin level.'], ['Short, bouncing reps', 'Hold the top for a second and lower slowly.']],
  kin: { 'Arm position': { norm: 'Wide snatch grip: the arms hang about 30 degrees out from the sides; arm abduction of about 30 degrees raised upper trapezius activity in shrugs (Pizzari 2014)' } },
  safety: { cautions: ['Use straps if the grip gives out before the traps; never let the bar drop onto the thighs.', 'Stop if neck pain, headache or tingling into the arms occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Neck discomfort: smaller range, lighter bar.'], regressions: ['Dumbbell shrug.', 'Shoulder-width barbell shrug.'], progressions: ['Heavier bar with straps.', 'Power shrug.'] },
  replace: [[/dumbbells?/gi, 'bar']],
});
const GW = +(process.env.GW ?? 88);
const O = W6.oly({ GW, env: Object.assign({ PRANGE: '-20,200' }, process.env) });
const { F, flat, sc, HANG, poses, errs, seq, K } = O;
const T = M8.T_(meta), D = meta.timeline.duration;
const stand = O.hingeCfg(1);
const HANG0 = Object.assign({}, HANG, { guesses: [[36, 84, 11, 8, 95, 3, 15]] });
O.addK('d0', O.solve(Object.assign({}, stand, { sc: sc(0, -2) }), HANG0, false), 0);
const ELEV = +(process.env.ELEV ?? 30);
const top = Object.assign({}, stand, { sc: sc(-2, ELEV) });
O.link(K.d0, 'top', top, HANG, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9], T.raise[0], T.raise[1], true);
const ease = (u) => u * u * (3 - 2 * u);
const ups = seq.filter((x) => x.name !== 'd0');
const keyframes = [{ t: 0, pose: 'd0' }, { t: T.setup[1], pose: 'd0' }];
ups.forEach((x) => keyframes.push({ t: +(T.raise[0] + (T.raise[1] - T.raise[0]) * ease((x.t - T.raise[0]) / (T.raise[1] - T.raise[0]))).toFixed(3), pose: x.name }));
keyframes.push({ t: T.hold[1], pose: 'top' });
for (let i = ups.length - 2; i >= 0; i--) { const u = (ups[i].t - T.raise[0]) / (T.raise[1] - T.raise[0]); keyframes.push({ t: +(T.lower[0] + (T.lower[1] - T.lower[0]) * (1 - ease(u))).toFixed(3), pose: ups[i].name }); }
keyframes.push({ t: T.lower[1], pose: 'd0' }, { t: D, pose: 'd0' });
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/ }, 500);
M8.fit(ex, 'trunkFlexion', 3);
const Wb = L.fk(poses.d0, F.contacts), Wt = L.fk(poses.top, F.contacts), b0 = EQ.barAt(Wb, BB.GRIP), b1 = EQ.barAt(Wt, BB.GRIP);
const set = H.setKin(ex);
set('Shoulder girdle elevation', 'setup', `Shoulders down (elevation ${poses.d0.ch.sc_r.elevate}°)`); set('Shoulder girdle elevation', 'peak', `Shrugged to ${poses.top.ch.sc_r.elevate}°; bar ${r1(b1.c[1] - b0.c[1])} cm higher`);
set('Arm position', 'setup', `Snatch grip, ${GW} cm between the handle centres, arms straight`); set('Arm position', 'peak', `Arms straight (elbow ${Math.round(poses.top.ch.elbow_r.flex)}°); grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.raise[1] - T.raise[0])} s up, ${r1(T.hold[1] - T.hold[0])} s hold, ${r1(T.lower[1] - T.lower[0])} s down`);
const maxErr = Math.max(...Object.values(errs));
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  maxErr ${maxErr} sweep ${JSON.stringify(sw)} rise ${r1(b1.c[1] - b0.c[1])} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
if (sw.widthRange > 1.5 || maxErr > 0.6) bad.push('grip width');
if (sw.barFloor < -0.1 || sw.barBody < -0.3) bad.push('bar through the body');
if (sw.slide > 0.05) bad.push('feet slide');
if (b1.c[1] - b0.c[1] < 4) bad.push('bar barely rises');
M8.fail(ID, bad);
