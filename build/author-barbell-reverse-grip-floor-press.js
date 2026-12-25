// Barbell Reverse Grip Floor Press:
// lying face up on the floor, knees bent and feet flat (planted leg contacts; b4-floorpush.js lieFloor). Underhand
// (supinated) grip about shoulder width (50 cm between the handle centres), palms toward the face, thumbs pointing out.
// From straight arms over the shoulders the bar lowers toward the lower chest with the elbows tucked (about 25 degrees from
// the trunk) until the backs of the upper arms rest on the floor (the bar height at the bottom is solved by bisection so
// the arm shapes just touch the floor), pauses, and is pressed back up over the shoulders. Path from b6-01.js pressPath
// (the b5-bbpress lying press with the underhand palm / thumb) on the floor base. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const P5 = require('./families/b5-bbpress');
const F = require('./families/b6-01');
const FP = require('./families/b4-floorpush');
const meta = require('./meta/barbell-reverse-grip-floor-press.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const GW = ENV('GW', 50), BOTTOM_DX = ENV('BDX', 18), FLARE = ENV('FLARE', 25), DIP = ENV('DIP', 0), REST = 0.2;
const PALM = V.norm([-1, 0.7, 0]), THUMB = [0, 0, 1];
const SEEDS = [];
for (const pr of [-150, -100, -60, -20, 20]) for (const [pl, el, ax] of [[0, 55, 0], [20, 70, -60], [10, 80, 60], [30, 60, 30]]) SEEDS.push([pl, el, ax, 100, pr]);
const lf = FP.lieFloor();
const L0 = { B: { top: 0, prop: null }, base: lf.base, contacts: lf.contacts, foot: lf.foot };
const W0 = L.fk(lf.base, lf.contacts), S = W0.shoulder_r.p, Fr = C.trunkFrame(W0), chest0 = BB.chestTop(W0, r1(S[0] + BOTTOM_DX));
// bottom bar height: arm shapes resting on the floor (bisection on the touch offset above chestTop's estimate)
const E = V.add(S, V.scale(C.upperArmDir(Fr, FLARE, DIP), L.UA));
const vertFore = (W) => { const d = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); return [d[0] * 1.0]; };
const probe = (touch) => { const c = [r1(S[0] + BOTTOM_DX), chest0 + touch, 0]; const q = P5.armKey(lf.base, lf.contacts, EQ.barGrips(c, BB.AX, GW).r, { palm: PALM, thumb: THUMB, dirW: 0.6, E, elbowW: 0.5, wrist: -20, seeds: SEEDS, extra: [vertFore, (W, qq) => [(qq.ch.wrist_r.pron + 20) * 0.08]] }); return FP.armMinY(L.fk(q, lf.contacts), 'r'); };
let ta = -10, tb = 30;
for (let i = 0; i < 16; i++) { const m = (ta + tb) / 2; if (probe(m) < REST) ta = m; else tb = m; }
const TOUCH = r1(tb + 0.3);
const P = F.pressPath(meta, { GW, bottomDX: BOTTOM_DX, flare: FLARE, dip: DIP, foreW: 1.0, wristBot: -20, wristTop: -10, palm: PALM, thumb: THUMB, seeds: SEEDS, dirW: 0.6, pron: -20, touch: TOUCH, base: L0 });
const { poses, keyframes, contacts, cb, ct, T, foot } = P;
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
let thumbOut = 1, armFloor = 1e9;
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t, o) => { o.flareMax = Math.max(o.flareMax || 0, +C.elbowFlare(W).toFixed(1)); thumbOut = Math.min(thumbOut, L.Q.rot(W.wrist_r.q, [0, 0, 1])[2]); armFloor = Math.min(armFloor, FP.armMinY(W, 'r'), FP.armMinY(W, 'l')); } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Floor', 'setup', `Lying on the floor, knees ${d(H.kneeOf(W0, 'r'))}, feet planted ${r1(2 * foot[2])} cm apart`); set('Floor', 'peak', `Upper arms resting on the floor at the bottom (arm shapes ${r1(FP.armMinY(Wb, 'r'))} cm up)`);
set('Grip', 'setup', `Underhand, ${GW} cm between the handle centres (shoulder joints ${r1(2 * S[2])} cm apart)`); set('Grip', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} with the upper arms on the floor`);
set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(C.elbowFlare(Wb))} from the trunk at the bottom`);
set('Bar path', 'setup', `Top: over the shoulder joints, ${r1(ct[1])} cm above the floor`); set('Bar path', 'peak', `Bottom: ${r1(cb[1])} cm above the floor, ${BOTTOM_DX} cm toward the feet from the shoulder joints (${r1(sw.barBody)} cm off the chest at the closest); ${r1(ct[1] - cb[1])} cm of travel`);
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s on the floor, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
const lim = require('./families/b5-bbsquat').limits(ex);
console.log(`Barbell Reverse Grip Floor Press: wrote ${L.write(ex)}\n  touch ${TOUCH} bar bottom ${cb} top ${ct} bottom elbow ${BB.elbowOf(Wb, 'r').toFixed(0)} flare ${C.elbowFlare(Wb).toFixed(0)} thumbOut ${thumbOut.toFixed(2)} armFloor ${r1(armFloor)}\n  sweep ${JSON.stringify(sw)} gripErr ${P.gripWorst().toFixed(2)} limits ${JSON.stringify(lim)}`);
if (sw.widthRange > 1.0 || P.gripWorst() > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0) { console.error('FAIL: bar through the body or plates through the floor'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.floor < -0.5 || armFloor < -0.5) { console.error('FAIL: planted feet slide or body through the floor'); process.exitCode = 1; }
if (thumbOut < 0.3) { console.error('FAIL: not an underhand grip somewhere in the loop'); process.exitCode = 1; }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
