// Stability Ball Reverse Hyperextension (off a bench):
// face down with the hips on top of a 65 cm stability ball, forearms resting on the end of a flat
// bench in front (elbows under the shoulders, planted) so the trunk is about level, legs long with the toes on the floor
// behind. Squeeze the glutes and lift both straight legs until they are in line with the body, hold, then lower until the
// toes touch the floor. Prone pose: b8-49.js proneBall (pelvis on the ball top, shoulders one upper-arm length above the
// bench top, toes on the floor), solved once; the forearms are planted (hand contacts) as in author-exercise-ball-body-saw.js;
// only the hips move. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const K = require('./families/b7-18');
const B = require('./families/b8-49');
const DB = require('./families/dumbbell');
const ID = 'stability-ball-reverse-hyperextension-off-a-bench';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const D = 65, BENCH = 45, EY = BENCH + P.ELBOW_Y;
const PB = B.proneBall({ d: D, on: ['pelvis', 'abdomen', 'quad_r', 'quad_l'], pitch0: ENV('P0', -84), hip0: 45, feetAbd: 5, ankle: 10, extra: [(W) => [(W.shoulder_r.p[1] - (EY + P.UA)) * 3]], arms: (p) => { for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: 90, elev: 95, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 90 }; } } });
const base = PB.pose;
const W0 = L.fk(base);
const E = { r: [r1(W0.shoulder_r.p[0]), r1(EY), r1(W0.shoulder_r.p[2])], l: [r1(W0.shoulder_l.p[0]), r1(EY), r1(W0.shoulder_l.p[2])] };
const WT = {}; for (const s of ['r', 'l']) { const dy = BENCH + P.PALM - EY; WT[s] = [r1(E[s][0] + Math.sqrt(P.FA ** 2 - dy * dy)), r1(BENCH + P.PALM), E[s][2]]; }
const handQ = (s) => P.qArr(s === 'r' ? L.handRotR : Q.mirrorZ(L.handRotR));
const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { label: `${s === 'r' ? 'Right' : 'Left'} forearm (bench)`, pole: [-0.5, -1, 0], handRot: handQ(s) }));
const HIP0 = base.ch.hip_r.flex, HIP1 = ENV('HIP1', 4);
const key = (f) => { let p = clone(base); for (const s of ['r', 'l']) { p.ch[`hip_${s}`].flex = r1(HIP0 + (HIP1 - HIP0) * f); p.ch[`ankle_${s}`] = { dorsi: r1(10 - 40 * f) }; } p.ik = { arm_r: { target: WT.r.slice(), weight: 1 }, arm_l: { target: WT.l.slice(), weight: 1 } }; p = P.fitAll(p, contacts); delete p.__cost; return p; };
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`p${i}`] = key(f); });
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['lift', 'hold', 'lower']);
const ex = H.module_(meta, contacts, poses, kf.keyframes);
const bench = DB.bench({ x: r1(E.r[0] + 10), seat: 40, height: BENCH, width: 30, back: 70, side: 1 });
ex.props = [PB.ball.prop, bench.prop];
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const Wt = L.fk(poses.p5, contacts);
const line = (W) => Math.round(180 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.ankle_r.p, W.hip_r.p)));
const set = H.setKin(ex);
set('Hip extension', 'setup', `Hips ≈${Math.round(HIP0)}° flexed, toes on the floor`); set('Hip extension', 'peak', `Legs ${line(Wt)}° off the body line (hip ≈${HIP1}°)`);
set('Knee', 'setup', `≈${base.ch.knee_r.flex}°`); set('Knee', 'peak', 'Straight');
set('Support', 'setup', `Pelvis on the ${D} cm ball, forearms on a ${BENCH} cm bench`); set('Support', 'peak', 'Unchanged');
set('Tempo', 'setup', `Set ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s up, ${r1(kf.t2 - kf.t1)} s hold, ${r1(kf.t3 - kf.t2)} s down`);
K.measureFit(ex, 'hipFlexion', 4);
const fails = [];
const ONS = ['pelvis', 'abdomen', 'quad_r', 'quad_l'], trunkGap = Math.min(...B.TRUNK.map((id) => PB.gapOf(W0, id))), onGap = Math.min(...ONS.map((id) => PB.gapOf(W0, id)));
const benchClr = require('./families/gear-g3-bars').boxClear(Wt, { center: [bench.prop.center[0], 0, 0], size: [40, BENCH, 30] }, /^(hand|thumb|forearm)_/);
if (rep.slide > 0.05) fails.push(`forearms slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`floor ${JSON.stringify(rep.floorAt)}`);
if (Math.abs(onGap) > 0.6 || trunkGap < -0.6) fails.push(`body not resting on the ball ${onGap.toFixed(2)} ${trunkGap.toFixed(2)}`);
if (PB.cost > 0.5) fails.push(`prone solve ${PB.cost}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ cost: +PB.cost.toFixed(3), root: base.root, hip0: HIP0, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, gap: +onGap.toFixed(2), trunkGap: +trunkGap.toFixed(2), line: line(Wt), E, benchClr: { d: r1(benchClr.d), id: benchClr.id } })}`);
K.report(ID, fails);
