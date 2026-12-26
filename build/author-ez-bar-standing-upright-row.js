// EZ Bar Standing Upright Row.
// A copy of author-barbell-shoulder-grip-upright-row.js with an EZ curl bar held overhand on its outer cambers (40 cm
// between the grip points, small 26 cm plates so they pass outside the elbows). The bar is drawn by the gear pack (src/gear/
// bars.js ez_bar), oriented from the hands; the arm solve is the straight-bar one, so the gripped cambers follow the fists.
// Original description: standing tall, feet about hip width and planted, knees soft, overhand grip, the bar hanging at arm's length against the front of the thighs.
// Leading with the elbows, the bar travels straight up close to the body to the lower chest while the elbows rise out to
// the sides to about shoulder height, above the wrists; short pause; lower along the same path under control. The trunk
// stays tall and still. Built on the b6-02 oly kit (author-barbell-hang-power-clean.js): both arms solved onto the bar at
// every key on one continuous branch, so the grip width stays constant; the lowering replays the rising keys. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const Xh = require('./families/b5-bbhinge');
const meta = require('./meta/ez-bar-standing-upright-row.json');

const GW = +(process.env.GW ?? 40);
const FB = require('./families/b8-40');
const bar = FB.G.ezProp({ width: GW, grip: 'outer', plateD: 26 });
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
ex.props = [bar];
const SKIP = /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_/;
const sw = BB.sweep(Object.assign({}, ex, { props: [BB.barbellProp({ plateD: 26 })] }), { skip: /./ }, 600);   // grip width, floor, feet (body clearance: the EZ sweep)
const ez = FB.ezSweep(ex, bar, { skip: SKIP });
const Wb = L.fk(poses.d0, F.contacts), Wt = L.fk(poses.top, F.contacts), bt = EQ.barAt(Wt, BB.GRIP);
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder abduction', 'setup', `Arms hanging (${d(humElev(Wb))})`); set('Shoulder abduction', 'peak', `${d(humElev(Wt))} from the trunk line, elbow ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`);
set('Elbow flexion', 'setup', d(B.elbowOf(Wb, 'r'))); set('Elbow flexion', 'peak', d(B.elbowOf(Wt, 'r')));
set('Hand path', 'setup', `Overhand on the outer cambers, ${GW} cm between the grip points, bar at the thighs`); set('Hand path', 'peak', `Bar ${r1(Wt.shoulder_r.p[1] - bt.c[1])} cm below shoulder height, ${r1(bt.c[0] - Wt.shoulder_r.p[0])} cm in front of the shoulder joints; grip ${sw.width[0]}-${sw.width[1]} cm`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.pull[1] - T.pull[0])} s up, ${r1(T.top[1] - T.top[0])} s pause, ${r1(T.lower[1] - T.lower[0])} s down`);
console.log(`EZ Bar Standing Upright Row: wrote ${L.write(ex)}\n  ez ${JSON.stringify(ez)}\n  errs max ${Math.max(...Object.values(errs))}\n  sweep ${JSON.stringify(sw)}\n  top elbow ${r1(B.elbowOf(Wt, 'r'))} hum ${r1(humElev(Wt))} elbowY ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])}`);
if (sw.widthRange > 1.5 || Math.max(...Object.values(errs)) > 0.6) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < -0.1 || ez.clear.d < -0.3) { console.error('FAIL: bar through the floor or the body'); process.exitCode = 1; }
if (sw.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
