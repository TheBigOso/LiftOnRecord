// Press Under: the snatch
// press-under drill (Sots press-under / snatch balance press). The bar starts on the upper back behind the neck with a wide
// snatch grip (90 cm between the handle centres), feet a little wider than the hips, toes out 20 degrees, planted. The lifter
// pushes up against the bar and presses himself down under it: the hips sink straight down into a full overhead squat while
// the arms extend, so the bar stays at about the same height and finishes locked out over the back of the neck as the hips
// reach the bottom. Pause, stand up with the bar overhead, then lower it behind the head back onto the upper back. b6-02.js
// oly() kit (both arms solved onto the bar at every key and in-between key on one continuous branch) with a bar-on-the-back
// arm spec (bar in the upper-back frame, as b5-bbsquat.js HIGH_BAR) and the locked-out overhead spec; the head tucks
// forward a little while the bar passes behind it. Bilateral.
const L = require('./lib');
const { V, Q, r1 } = L;
const B = require('./families/b3-back');
const EQ = require('./families/equip');
const BB = require('./families/barbell');
const H = require('./families/hips');
const P8 = require('./families/b8-16');
const meta = require('./meta/press-under.json');

const O = P8.olyKit(+(process.env.GW ?? 90), { TOE: 20, HALF: 16, PT: 90, PRANGE: '-20,200', PDX: -2 });
const { F, flat, sc, ARM, K, poses } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const BAR_T6 = [+(process.env.BX ?? -6), +(process.env.BY ?? 14.6), 0];
const BACK = { bar: (W) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BAR_T6)), elbow: (W) => O.sphere(O.S_(W), [-0.25, -1, 0.75]), elbowW: 0.6, th: +(process.env.THB ?? 5), guesses: [[-30, 60, -60, 120, 60], [-20, 50, -100, 130, 0], [0, 70, -80, 110, 90]] };
const sp = (g) => ({ l5: r1(-2 * g), t12: 0, t6: 0 });
const CFG = {
  back: { feet: flat, knee: 4, pitch: 0, sc: sc(-4, 4), neck: [6, 6] },
  bottom: { feet: flat, knee: +(process.env.KB ?? 120), pitch: -26, x: -18, spine: sp(1), sc: sc(0, 24), neck: [0, 0] },
  settle: { feet: flat, knee: +(process.env.KB ?? 120) + 3, pitch: -27, x: -19, spine: sp(1), sc: sc(0, 24), neck: [0, 0] },
  rise: { feet: flat, knee: 70, pitch: -15, x: -9, spine: sp(0.6), sc: sc(0, 24), neck: [-2, -2] },
  top: { feet: flat, knee: 4, pitch: 0, sc: sc(0, 24), neck: [0, 0] },
  mid: { feet: flat, knee: 4, pitch: 0, sc: sc(-2, 12), neck: [8, 8] },
};
P8.rackKey(O, 'back', CFG.back, BACK);
O.seq.length = 0;
let k = K.back;
// press down under the bar: the arms extend as the hips sink (the bar stays at about the same height)
k = O.link(k, 'bottom', CFG.bottom, ARM.ptop, [0.04, 0.08, 0.13, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.54, 0.6, 0.66, 0.72, 0.78, 0.84, 0.9, 0.95], T.press[0] + 0.05, T.press[1], true);
k = O.link(k, 'settle', CFG.settle, ARM.ptop, 1, T.press[1], T.bottom[1] - 0.15);
k = O.link(k, 'rise', CFG.rise, ARM.ptop, 4, T.stand[0], T.stand[0] + 0.6);
k = O.link(k, 'top', CFG.top, ARM.ptop, 4, T.stand[0] + 0.6, T.stand[1] - 0.1);
const up = O.seq.slice(); O.seq.length = 0;
k = O.link(K.top, 'mid', CFG.mid, BACK, [0.04, 0.09, 0.15, 0.22, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], T.return[0], T.return[0] + 0.7);
k = O.link(k, 'back2', CFG.back, BACK, 3, T.return[0] + 0.7, T.return[1] - 0.1);
const down = O.seq.slice();
const keyframes = P8.kf([[0, 'back'], [T.press[0], 'back'], ...P8.seqKF(up), [T.bottom[1], 'settle'], [T.stand[1], 'top'], ...P8.seqKF(down), [T.return[1], 'back2'], [D, 'back']]);
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, keyframes));
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(O, ex, 'press-under', { headMin: 0.3, skip: /^(hand|thumb|forearm)_|^deltoid_|^traps_|^neck$/, widthMax: 1.45 });
const pk = P8.fitMeasure(ex, 'kneeFlexion', 3);
const Wn = (n) => L.fk(poses[n], F.contacts), Wk = Wn('back'), Wb = Wn('settle'), Wt = Wn('top');
const bk = EQ.barAt(Wk, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP), d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Start', 'setup', `Bar on the upper back at ${r1(bk.c[1])} cm, ${O.GW} cm between the handle centres`); set('Start', 'peak', `Grip held ${sw.width[0]}-${sw.width[1]} cm through the loop`);
set('Bottom', 'setup', `Knees ${d(B.kneeOf(Wk, 'r'))} standing`); set('Bottom', 'peak', `Full overhead squat: knees ${d(pk)}, trunk ${d(B.trunkLean(Wb))}, arms locked (elbows ${d(B.elbowOf(Wb, 'r'))}); bar ${r1(bb.c[1])} cm high, ${r1(bb.c[0] - O.MIDFOOT)} cm from mid-foot`);
set('Bar height', 'setup', `${r1(bk.c[1])} cm on the back`); set('Bar height', 'peak', `${r1(bb.c[1])} cm at the bottom (the body goes down, not the bar up); closest to the head ${sw.head} cm`);
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `Press under ${r1(T.press[1] - T.press[0])} s, pause ${r1(T.bottom[1] - T.bottom[0])} s, stand ${r1(T.stand[1] - T.stand[0])} s, back down ${r1(T.return[1] - T.return[0])} s`);
console.log(`Press Under: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} measure ${pk}`);
