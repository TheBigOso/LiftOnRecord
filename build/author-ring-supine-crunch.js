// Ring Supine Crunch: lying on
// the back on a mat, both feet in ring foot cradles (one strap per foot from a bar above; src/gear/g3-bars.js 'cradle'),
// legs straight and raised about 40 degrees, arms long beside the body. Curl the head and shoulders up off the mat,
// reaching the hands toward the knees, hold briefly, uncurl slowly. The pelvis and legs stay still, so the straps hang
// unchanged; the crunch is spine and neck flexion with the arms reaching forward. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = 'ring-supine-crunch';
const meta = require('./families/b7-18-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const HIP = ENV('HIP', 40);
const base = clone(L.POSES.supine({ kneeFlex: 0 }).pose); delete base.ik;
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) base.ch[j] = K.zs();
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: HIP, abd: 2, rot: 0 }; base.ch[`knee_${s}`] = { flex: 2 }; base.ch[`ankle_${s}`] = { dorsi: 4 }; }
const arms = (p, f) => { for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: 88, elev: r1(10 + 32 * f), axial: 0 }; p.ch[`elbow_${s}`] = { flex: 4 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = { protract: r1(4 + 10 * f), elevate: r1(2 * f) }; } return p; };
const lowOf = (W, ids) => Math.min(...ids.map((id) => H.bottomOf(W, id)));
// rest: buttocks and upper back on the mat, head resting
const rest = L.solvePose(arms(clone(base), 0), ['root.pos.1', 'root.rot.pitch', 'ch.neck_c7.flex'], [(W) => [lowOf(W, ['buttock_r', 'buttock_l', 'thigh_r', 'thigh_l']) * 4, lowOf(W, ['traps_r', 'traps_l', 'chest']) * 3, (lowOf(W, ['head', 'hair']) - 0.6) * 2]], { iters: 500 }).pose;
const crunch = (f) => { const p = arms(clone(rest), f); p.ch.spine_l5 = { rot: 0, flex: r1(4 * f), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(14 * f), latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: r1(16 * f), latFlex: 0 }; p.ch.neck_c7 = { rot: 0, flex: r1(rest.ch.neck_c7.flex + 14 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(10 * f) }; return p; };
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`p${i}`] = crunch(f); });
const kf = K.downUp(meta, FS, ['crunch', 'top', 'lower']);
const ex = H.module_(meta, [], poses, kf.keyframes);
const W0 = L.fk(poses.p0), Wt = L.fk(poses[`p${FS.length - 1}`]);
const C = { r: X.cradlePoint(W0, 'r'), l: X.cradlePoint(W0, 'l') }, anchors = { r: [r1(C.r[0]), 213.4, r1(C.r[2])], l: [r1(C.l[0]), 213.4, r1(C.l[2])] };
const bar = require('./families/equip').pullupBar({ x: anchors.r[0], height: 215, width: 120 });
ex.props = [bar.prop, ...X.cradleProps(anchors), { id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 1, 60] }];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 120; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 120) * kf.D), []));
const cl = X.cradleLoop(Ws, anchors, V.len(V.sub(C.r, anchors.r))), rep = H.loopReport(ex, {});
const trunkUp = (W) => Math.round(90 - V.angle(V.sub(W.neck_c7.p, W.spine_t12.p), [0, 1, 0]));
const set = H.setKin(ex);
set('Trunk flexion', 'setup', `Upper back on the mat (upper trunk ${trunkUp(W0)}° from the floor)`); set('Trunk flexion', 'peak', `Upper trunk ${trunkUp(Wt)}° off the floor, shoulder blades clear; lower back stays down`);
set('Legs', 'setup', `Hips ${HIP}°, knees straight, feet ${r1(C.r[1])} cm up in the cradles`); set('Legs', 'peak', 'Unchanged (legs still)');
set('Straps', 'setup', `One strap per foot, ${r1(anchors.r[1] - C.r[1])} cm, vertical`); set('Straps', 'peak', `Unchanged; at least ${cl.clear.d} cm off the legs`);
set('Tempo', 'setup', `Rest ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s up, ${r1(kf.t2 - kf.t1)} s hold, ${r1(kf.t3 - kf.t2)} s down`);
K.measureFit(ex, 'trunkFlexion', 6);
const fails = [];
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ root: rest.root, neck: rest.ch.neck_c7, rep: { floor: rep.floor, at: rep.floorAt }, cl, trunk: [trunkUp(W0), trunkUp(Wt)], feet: C.r.map(r1) })}`);
K.report(ID, fails);
