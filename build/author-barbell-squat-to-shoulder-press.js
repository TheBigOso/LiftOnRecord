// Barbell Squat to Shoulder Press:
// the barbell thruster. Feet about shoulder width (ankle centres 30 cm apart), toes out 20 degrees,
// planted; overhand grip just outside the shoulders (58 cm between the handle centres). The bar starts in the front rack;
// front squat down (hips back and down between the heels, trunk upright, elbows high) to just below parallel, then one
// drive: the legs straighten and the bar is pressed straight up past the face to locked arms over the shoulders. The bar is
// lowered back to the shoulders with soft knees. b6-02.js oly() kit with a wider squat stance (both arms solved onto the
// bar at every key and in-between key on one continuous branch). Bilateral.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b3-back');
const EQ = require('./families/equip');
const BB = require('./families/barbell');
const H = require('./families/hips');
const P8 = require('./families/b8-16');
const meta = require('./meta/barbell-squat-to-shoulder-press.json');

const O = P8.olyKit(+(process.env.GW ?? 58), { TOE: 20, HALF: 15, RM: 7, PT: 200, PRANGE: '-20,215' });
const { F, flat, sc, ARM, K, poses } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const sp = (g) => ({ l5: r1(-2 * g), t12: 0, t6: 0 });
const CFG = {
  rack: { feet: flat, knee: 4, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
  s1: { feet: flat, knee: 45, pitch: -9, x: -5, spine: sp(0.4), sc: sc(4, 8), neck: [2, 2] },
  s2: { feet: flat, knee: 85, pitch: -20, x: -12, spine: sp(0.8), sc: sc(4, 8), neck: [6, 6] },
  bottom: { feet: flat, knee: +(process.env.KB ?? 118), pitch: -28, x: -19, spine: sp(1), sc: sc(4, 8), neck: [9, 9] },
  u2: { feet: flat, knee: 80, pitch: -19, x: -11, spine: sp(0.8), sc: sc(4, 8), neck: [6, 6] },
  u1: { feet: flat, knee: 35, pitch: -7, x: -4, spine: sp(0.3), sc: sc(4, 9), neck: [0, 0] },
  mid: { feet: flat, knee: 8, pitch: 0.5, sc: sc(2, 14), neck: [-8, -10] },
  top: { feet: flat, knee: 4, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
  low: { feet: flat, knee: 8, pitch: 0.5, sc: sc(2, 14), neck: [-8, -10] },
  catch: { feet: flat, knee: 14, pitch: -2, sc: sc(4, 8), neck: [0, 0] },
};
P8.rackKey(O, 'rack', CFG.rack);
O.seq.length = 0;
const tS = T.squat, tD = T.drive;
let k = K.rack;
k = O.link(k, 's1', CFG.s1, ARM.rack, 3, tS[0] + 0.05, tS[0] + 0.5);
k = O.link(k, 's2', CFG.s2, ARM.rack, 3, tS[0] + 0.5, tS[0] + 0.95);
k = O.link(k, 'bottom', CFG.bottom, ARM.rack, 3, tS[0] + 0.95, tS[1]);
k = O.link(k, 'u2', CFG.u2, ARM.rack, 2, T.bottom[1], tD[0] + 0.22);
k = O.link(k, 'u1', CFG.u1, ARM.rack, 2, tD[0] + 0.22, tD[0] + 0.42);
k = O.link(k, 'mid', CFG.mid, ARM.pmid, [0.15, 0.3, 0.45, 0.6, 0.75, 0.88], tD[0] + 0.42, tD[0] + 0.62, true);
k = O.link(k, 'top', CFG.top, ARM.ptop, [0.1, 0.2, 0.32, 0.45, 0.6, 0.75, 0.85, 0.91, 0.95, 0.98], tD[0] + 0.62, tD[1], true);
const up = O.seq.slice(); O.seq.length = 0;
k = O.link(K.top, 'low', CFG.low, ARM.pmid, [0.03, 0.07, 0.12, 0.18, 0.25, 0.4, 0.55, 0.7, 0.85], T.lower[0], T.lower[0] + 0.5, true);
k = O.link(k, 'catch', CFG.catch, ARM.rack, [0.1, 0.22, 0.35, 0.5, 0.65, 0.8, 0.92], T.lower[0] + 0.5, T.lower[0] + 0.9);
k = O.link(k, 'rack2', CFG.rack, ARM.rack, 2, T.lower[0] + 0.9, T.lower[1]);
const down = O.seq.slice();
const keyframes = P8.kf([[0, 'rack'], [tS[0], 'rack'], ...P8.seqKF(up), [T.bottom[1], 'bottom'], [T.lockout[1], 'top'], ...P8.seqKF(down), [D, 'rack']]);
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, keyframes));
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(O, ex, 'barbell-squat-to-shoulder-press', { headMin: 0.5 });
const pk = P8.fitMeasure(ex, 'kneeFlexion', 3);
const Wn = (n) => L.fk(poses[n], F.contacts), Wr = Wn('rack'), Wb = Wn('bottom'), Wt = Wn('top');
const bt = EQ.barAt(Wt, BB.GRIP), d = (v) => `≈${Math.round(v)}°`;
const hk = (W) => { const v = r1(W.knee_r.p[1] - W.hip_r.p[1]); return v >= 0 ? `${v} cm below` : `${-v} cm above`; };
const set = H.setKin(ex);
set('Knee flexion', 'setup', `${d(B.kneeOf(Wr, 'r'))} standing, feet 30 cm apart, toes out 20°`); set('Knee flexion', 'peak', `${d(pk)} at the bottom; hip joints ${hk(Wb)} the knee joints`);
set('Trunk', 'setup', `${d(B.trunkLean(Wr))} from vertical, bar in the front rack`); set('Trunk', 'peak', `${d(B.trunkLean(Wb))} at the bottom; bar ${r1(EQ.barAt(Wb, BB.GRIP).c[0] - O.MIDFOOT)} cm from mid-foot`);
set('Lockout', 'setup', `${O.GW} cm between the handle centres; grip held ${sw.width[0]}-${sw.width[1]} cm`); set('Lockout', 'peak', `Elbows ${d(B.elbowOf(Wt, 'r'))}, bar ${r1(bt.c[0] - O.MIDFOOT)} cm from mid-foot; closest to the head ${sw.head} cm`);
set('Tempo', 'setup', `Rack ${T.setup[1]} s, ${r1(tS[1] - tS[0])} s down`); set('Tempo', 'peak', `${r1(tD[1] - tD[0])} s drive and press, ${r1(T.lower[1] - T.lower[0])} s back to the shoulders`);
console.log(`Barbell Squat to Shoulder Press: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} measure ${pk}`);
