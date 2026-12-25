// Barbell Wide Grip Upright Row:
// standing tall, feet about hip width and planted, knees soft, overhand grip wide (70 cm between
// the handle centres, well outside the shoulders), bar hanging at arm's length against the thighs. Leading with the
// elbows, the bar travels straight up close to the body to the lower chest while the elbows rise out to the sides to
// about shoulder height; short pause; lower along the same path. Cloned from author-barbell-shoulder-grip-upright-row.js
// (b6-02 oly kit: both arms solved onto the bar at every key on one continuous branch) with the wide grip. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const Xh = require('./families/b5-bbhinge');
const M8 = require('./families/b8-15');
const meta = M8.derive({
  id: 'barbell-wide-grip-upright-row', base: 'barbell-shoulder-grip-upright-row', name: 'Barbell Wide Grip Upright Row', url: M8.gv(1391, 'barbell-wide-grip-upright-row'),
  aliases: ['Wide-grip barbell upright row', 'Wide upright row', 'Snatch-width upright row (partial)'],
  cues: ['Stand tall, feet about hip width, knees soft, ribs down. Overhand grip well outside the shoulders, bar hanging against the thighs.', null, 'Stop with the elbows at about shoulder height, bar at the lower chest. Do not shrug to the ears.', null, null],
  mistakes: [['Pulling the elbows above shoulder height', 'Stop at about shoulder height: upright rows above 90 degrees of elevation were linked to impingement signs (impingement study 2014).'], ['Hands leading the elbows, wrists curling up', 'Think "elbows up and out"; the wrists stay below the elbows.'], ['Leaning back and swinging', 'Stand tall with the ribs down; use a lighter weight.'], ['Pulling the bar away from the body', 'Keep the bar close, brushing the shirt on the way up.']],
  kin: { 'Hand path': { norm: 'Hands travel straight up close to the body, well outside shoulder width; wider grips raised deltoid and trapezius activity and lowered biceps activity (grip width study 2013)' } },
  prescription: { load: 'User-chosen barbell load; moderate, with the elbows stopping at about shoulder height' },
  phaseLabels: ['Bar in front of the thighs'],
  notes: { lat_deltoid_r: 'Lifts the elbows out and up. Deltoid activity rose with grip width in the barbell upright row (grip width study 2013).', lat_deltoid_l: 'Lifts the elbows out and up. Deltoid activity rose with grip width in the barbell upright row (grip width study 2013).', ant_deltoid_r: 'Helps lift the arm, more so if the bar drifts forward.', ant_deltoid_l: 'Helps lift the arm, more so if the bar drifts forward.' },
  props: [],
  safety: { cautions: ['Stop if sharp pain, a pinching feeling in the front or top of the shoulder, numbness or tingling occurs.', 'The barbell load is user-chosen: pick a weight you can control for every rep with good form.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Keep the elbows at or below shoulder height; people with shoulder impingement may need to skip this exercise or use a lateral raise instead (Schoenfeld 2011).'], modify: ['Pinching at the top: stop lower (elbows below shoulder height).', 'Wrist discomfort: a little narrower grip.'], regressions: ['Lighter bar and a shorter range.', 'Dumbbell lateral raise.'] },
});

const GW = +(process.env.GW ?? 70);
const O = W6.oly({ GW, env: process.env });
const { F, flat, sc, HANG, poses, errs, seq, state, K } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const touchSkip = /^(hand|thumb|forearm|upperarm|biceps|triceps)_/;
const UP = +(process.env.UP ?? 0.68), EY = +(process.env.EY ?? -0.02);
const ROW = { bar: (W) => Xh.touchAlong(W, V.lerp(W.pelvis.p, W.neck_c7.p, UP).map((v, i) => (i === 2 ? 0 : v)), [1, 0, 0], GW / 2 - 8, { margin: 1.5, skip: touchSkip }),
  elbow: (W) => O.sphere(W.shoulder_r.p, [-0.12, EY, 1]), elbowW: 0.8, th: +(process.env.TH ?? 200) };
const stand = O.hingeCfg(1);
O.addK('d0', O.solve(stand, HANG, false), 0);
const top = { feet: flat, knee: stand.knee, pitch: stand.pitch, x: stand.x, spine: stand.spine, sc: sc(2, 10), neck: stand.neck };
O.link(K.d0, 'top', top, ROW, [0.015, 0.035, 0.06, 0.09, 0.12, 0.155, 0.19, 0.23, 0.27, 0.32, 0.37, 0.42, 0.48, 0.58, 0.67, 0.75, 0.82, 0.88, 0.93, 0.97], T.pull[0], T.pull[1], true);
const up = seq.slice();
const ease = (u) => u * u * (3 - 2 * u);
const keyframes = [{ t: 0, pose: 'd0' }, { t: T.setup[1], pose: 'd0' }];
// rising: the link spaced the keys over the pull phase; re-time them on an ease
const ups = up.filter((x) => x.name !== 'd0');
ups.forEach((x, i) => keyframes.push({ t: +(T.pull[0] + (T.pull[1] - T.pull[0]) * ease((x.t - T.pull[0]) / (T.pull[1] - T.pull[0]))).toFixed(3), pose: x.name }));
keyframes.push({ t: T.top[1], pose: 'top' });
for (let i = ups.length - 2; i >= 0; i--) { const u = (ups[i].t - T.pull[0]) / (T.pull[1] - T.pull[0]); keyframes.push({ t: +(T.lower[0] + (T.lower[1] - T.lower[0]) * (1 - ease(u))).toFixed(3), pose: ups[i].name }); }
keyframes.push({ t: T.lower[1], pose: 'd0' }, { t: D, pose: 'd0' });
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const SKIP = /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_/;
const sw = BB.sweep(ex, { skip: SKIP }, 600);
const Wb = L.fk(poses.d0, F.contacts), Wt = L.fk(poses.top, F.contacts), bt = EQ.barAt(Wt, BB.GRIP);
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder abduction', 'setup', `Arms hanging (${d(humElev(Wb))})`); set('Shoulder abduction', 'peak', `${d(humElev(Wt))} from the trunk line, elbow ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`);
set('Elbow flexion', 'setup', d(B.elbowOf(Wb, 'r'))); set('Elbow flexion', 'peak', d(B.elbowOf(Wt, 'r')));
set('Hand path', 'setup', `Overhand, ${GW} cm between the handle centres (wide), bar at the thighs`); set('Hand path', 'peak', `Bar ${r1(Wt.shoulder_r.p[1] - bt.c[1])} cm below shoulder height, ${r1(bt.c[0] - Wt.shoulder_r.p[0])} cm in front of the shoulder joints; grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.pull[1] - T.pull[0])} s up, ${r1(T.top[1] - T.top[0])} s pause, ${r1(T.lower[1] - T.lower[0])} s down`);
M8.fit(ex, 'kneeFlexion', 3);
console.log(`Barbell Wide Grip Upright Row: wrote ${L.write(ex)}\n  errs max ${Math.max(...Object.values(errs))}\n  sweep ${JSON.stringify(sw)}\n  top elbow ${r1(B.elbowOf(Wt, 'r'))} hum ${r1(humElev(Wt))} elbowY ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])}`);
if (sw.widthRange > 1.5 || Math.max(...Object.values(errs)) > 0.6) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < -0.1 || sw.barBody < -0.3) { console.error('FAIL: bar through the floor or the body'); process.exitCode = 1; }
if (sw.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
