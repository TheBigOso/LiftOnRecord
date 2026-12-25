// Barbell Standing Shoulders Press:
// strict standing overhead press. Feet hip width, toes out 8 degrees, planted, knees straight the whole rep;
// overhand grip just outside the shoulders (58 cm between the handle centres). The bar starts on the front of the shoulders
// (forearms about vertical), is pressed straight up past the face (head back a little), finishes on locked arms over the
// shoulders with a shrug, and is lowered back to the shoulders. b6-02.js oly() kit (both arms solved onto the bar at every
// key and in-between key on one continuous branch), started from the front rack instead of the floor. Bilateral.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b3-back');
const EQ = require('./families/equip');
const BB = require('./families/barbell');
const H = require('./families/hips');
const P8 = require('./families/b8-16');
const meta = require('./meta/barbell-standing-shoulders-press.json');

const O = P8.olyKit(+(process.env.GW ?? 58), { RM: 7, PT: 200, PRANGE: '-20,215' });
const { F, flat, sc, ARM, K, poses } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const CFG = {
  rack: { feet: flat, knee: 4, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
  mid: { feet: flat, knee: 4, pitch: 0.5, sc: sc(2, 14), neck: [-8, -10] },
  top: { feet: flat, knee: 4, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
  low: { feet: flat, knee: 4, pitch: 0.5, sc: sc(2, 14), neck: [-8, -10] },
};
P8.rackKey(O, 'rack', CFG.rack);
O.seq.length = 0;
let k = K.rack;
k = O.link(k, 'mid', CFG.mid, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.75, 0.88], T.press[0] + 0.05, T.press[0] + 0.6, true);
k = O.link(k, 'top', CFG.top, ARM.ptop, [0.1, 0.2, 0.32, 0.45, 0.6, 0.75, 0.85, 0.91, 0.95, 0.98], T.press[0] + 0.6, T.press[1], true);
const up = O.seq.slice(); O.seq.length = 0;
k = O.link(K.top, 'low', CFG.low, ARM.pmid, [0.03, 0.07, 0.12, 0.18, 0.25, 0.4, 0.55, 0.7, 0.85], T.lower[0], T.lower[0] + 0.7, true);
k = O.link(k, 'rack2', CFG.rack, ARM.rack, [0.1, 0.22, 0.35, 0.5, 0.65, 0.8, 0.92], T.lower[0] + 0.7, T.lower[1] - 0.1);
const down = O.seq.slice();
const keyframes = P8.kf([[0, 'rack'], [T.press[0], 'rack'], ...P8.seqKF(up), [T.lockout[1], 'top'], ...P8.seqKF(down), [T.lower[1] + 0.2, 'rack2'], [D, 'rack']]);
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, keyframes));
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(O, ex, 'barbell-standing-shoulders-press', { headMin: 0.5 });
const pk = P8.fitMeasure(ex, 'trunkFlexion', 3);
const Wn = (n) => L.fk(poses[n], F.contacts), Wr = Wn('rack'), Wt = Wn('top');
const bt = EQ.barAt(Wt, BB.GRIP), d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Start', 'setup', `Bar on the front of the shoulders, elbows ${d(B.elbowOf(Wr, 'r'))}, ${O.GW} cm between the handle centres`); set('Start', 'peak', `Grip held ${sw.width[0]}-${sw.width[1]} cm through the rep`);
set('Lockout', 'setup', `Bar ${r1(EQ.barAt(Wr, BB.GRIP).c[1])} cm high in the rack`); set('Lockout', 'peak', `Elbows ${d(B.elbowOf(Wt, 'r'))}, bar ${r1(bt.c[1])} cm high, ${r1(bt.c[0] - Wt.shoulder_r.p[0])} cm from the shoulder line; closest to the head ${sw.head} cm`);
set('Trunk', 'setup', `Trunk ${d(B.trunkLean(Wr))} from vertical, knees straight`); set('Trunk', 'peak', `At most ${d(pk)} through the press`);
set('Tempo', 'setup', `Hold the rack ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.press[1] - T.press[0])} s up, ${r1(T.lockout[1] - T.lockout[0])} s lockout, ${r1(T.lower[1] - T.lower[0])} s down`);
console.log(`Barbell Standing Shoulders Press: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} measure ${pk}`);
