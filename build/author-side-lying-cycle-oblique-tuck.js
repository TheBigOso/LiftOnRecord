// Side Lying Cycle Oblique Tuck:
// lying on the left side on a mat, legs long and stacked, the right (top) hand behind the head with the elbow
// pointing toward the hips, the left hand palm down on the mat in front of the chest (planted). Drive the top knee up
// toward the chest while the trunk side-bends and curls so the top elbow comes down to meet it (oblique tuck), then
// cycle the leg out long and slightly behind, and back in line. Authored on the right (lying on the left side; the
// player mirrors). Side-lying base, top hand cradle and bottom hand from author-lying-side-reverse-crunch.js.
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const K = require('./families/b7-37');
const F = require('./families/b6-20');
const MM = require('./families/b8-26');
const meta = MM.metaFrom('lying-side-reverse-crunch', {
  id: 'side-lying-cycle-oblique-tuck', name: 'Side Lying Cycle Oblique Tuck', url: '',
  breathing: { pattern: 'Breathe out on each tuck, in as the leg cycles out.', cadence: 'About 1 s tuck, 1.2 s out' },
  rx: { tempo: 'Tuck 1 s, cycle out 1.2 s', progression: 'Hold the tuck 2 s, then an ankle weight' },
  mechanics: 'Isolation (trunk lateral flexion with hip flexion)', plane: 'Multiplanar',
  aliases: ['Side-lying oblique knee-to-elbow cycle', 'Side-lying bicycle crunch', 'Side oblique tuck and extend'],
  bodyPart: 'Waist (obliques)',
  phases: [
    { id: 'setup', label: 'Side lying', end: 0.6, w: 0.2, cue: 'Lie on your left side, legs long, right hand behind the head, left hand on the mat in front of the chest.' },
    { id: 'tuck', label: 'Knee to elbow', end: 1.6, breath: 'exhale', w: 1, cue: 'Breathe out and drive the top knee up while the top elbow comes down to meet it.' },
    { id: 'cycle', label: 'Cycle the leg out', end: 2.8, breath: 'inhale', w: 0.5, cue: 'Breathe in and push the top leg out long and slightly behind as the trunk lengthens.' },
    { id: 'tuck2', label: 'Knee to elbow', end: 3.8, breath: 'exhale', w: 1, cue: 'Tuck again: knee and elbow meet over the hip.' },
    { id: 'rest', label: 'Back in line', end: 4.8, breath: 'inhale', w: 0.2, cue: 'Extend the leg back in line with the bottom leg and repeat.' },
  ],
  mistakes: [['Rolling onto the back', 'Stay stacked on the side; the bottom hand steadies you.'], ['Pulling on the head', 'The hand only cradles the head; the obliques do the work.'], ['Top leg dropping onto the bottom one between reps', 'Keep the top leg hovering through the cycle.'], ['Rushing', 'Squeeze briefly at the tuck.']],
  kin: { 'Hip flexion': ['Top hip flexion', 'From about 10 degrees to 90-100 degrees at the tuck, slightly extended in the cycle (clinical opinion)'], 'Knee flexion': ['Top knee flexion', 'About 110 degrees at the tuck, nearly straight in the cycle (clinical opinion)'], Trunk: ['Trunk side bend', 'Side-bends and curls toward the top knee (clinical opinion)'] },
  safety: { regressions: ['Side-lying knee tuck without the cycle.'], progressions: ['Hold the tuck for 2 s.', 'Ankle weight on the top leg.'] },
  checks: { stillJoints: [], plantedContacts: ['arm_l'], measure: { name: 'hipFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
});

let p = M.lie({ kneeFlex: 0, headRest: 'free' });
p.root.rot = { yaw: -90, pitch: 180, roll: 90 };
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
p.ch.hip_r = { flex: 12, abd: -9, rot: 0 }; p.ch.hip_l = { flex: 12, abd: 0, rot: 0 };
p.ch.knee_r = { flex: 15 }; p.ch.knee_l = { flex: 15 }; p.ch.ankle_r = { dorsi: -25 }; p.ch.ankle_l = { dorsi: -25 };
const hipLow = (W) => Math.min(M.bottomOf(W, 'pelvis'), M.bottomOf(W, 'buttock_l'), M.bottomOf(W, 'thigh_l'), M.bottomOf(W, 'quad_l'));
const shLow = (W) => Math.min(M.bottomOf(W, 'deltoid_l'), M.bottomOf(W, 'ribcage'), M.bottomOf(W, 'chest'));
CB.neck(p, 4);
p.ch.sc_l = { protract: 28, elevate: 4 };
const ABD = ['ch.hip_r.abd', 'ch.hip_l.abd'];
const HC = [Object.assign(L.handContact('l'), { pole: [0.3, 1, 0] })];
let HAND_L = null;
const fitBody = (q, fitHand = true) => {
  for (let it = 0; it < 4; it++) {
    q = L.solvePose(q, ['root.pos.1', 'root.rot.roll'], [(W) => [(hipLow(W)) * 4, (shLow(W)) * 4]], { iters: 300 }).pose;
    q = L.solvePose(q, ABD, [(W) => [(M.minOf(W, ['shank_l', 'calf_l', 'foot_l']) - 0.2) * 3, (W.knee_r.p[1] - W.knee_l.p[1] - 11) * 2], CA.limitPen(ABD, 4), L.obj.reg('ch.hip_r.abd', -8, 0.05), L.obj.reg('ch.hip_l.abd', 0, 0.05)], { iters: 200 }).pose;
    if (fitHand) { const SL = L.fk(q).shoulder_l.p, dH = Math.sqrt(L.reach(60) ** 2 - (SL[1] - 2.6) ** 2 - 64); HAND_L = [r1(SL[0] + 8), 2.6, r1(SL[2] - dH)]; q = CA.fitArm(q, 'l', HAND_L, HC); }
  }
  return q;
};
p = fitBody(p);
for (const k of ['yaw', 'pitch', 'roll']) p.root.rot[k] = r1(p.root.rot[k]);
p.root.pos[1] = r1(p.root.pos[1]);
const ROOT = clone(p.root);
// top hand behind the head
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) { const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } }; const q = CB.cradle(clone(p), { side: 'r', guess: g }); if (!best || q.__cost < best.__cost) best = q; }
delete best.__cost;
const rest = best; rest.ik = { arm_l: { target: HAND_L.slice(), weight: 1 } };
// top-leg cycle: hip, knee (right leg FK; the bottom leg rests long), trunk side bend + curl toward the top knee
const LAT = +(process.env.LAT || 1), LATD = +(process.env.LATD || 34), FLEXD = +(process.env.FLEXD || 24);
function cyc(hip, knee, bend) {
  const q = clone(rest);
  q.ch.hip_l = Object.assign({}, rest.ch.hip_l, { flex: 12 }); q.ch.knee_l = { flex: 6 }; q.ch.ankle_l = { dorsi: -25 };
  q.ch.hip_r = { flex: r1(hip), abd: r1(rest.ch.hip_r.abd + 9 + 4 * Math.min(1, Math.max(0, hip) / 90)), rot: 0 }; q.ch.knee_r = { flex: r1(knee) }; q.ch.ankle_r = { dorsi: r1(-20 + knee * 0.2) };
  for (const [j, k] of [['spine_l5', 0.3], ['spine_t12', 0.4], ['spine_t6', 0.3]]) q.ch[j] = Object.assign({}, rest.ch[j], { latFlex: r1(LAT * LATD * bend * k), flex: r1(FLEXD * bend * k), rot: r1(LAT * 8 * bend * k) });
  for (let i = 0; i < 30 && F.legGap(L.fk(q)).d < 0.6; i++) q.ch.hip_r.abd = r1(q.ch.hip_r.abd + 0.5);
  return CA.fitArm(q, 'l', HAND_L, HC);
}
const poses = { rest: cyc(12, 6, 0), t1: cyc(55, 65, 0.5), tuck: cyc(102, 115, 1), hold: cyc(105, 117, 1.05), c1: cyc(40, 50, 0.4), cyc: cyc(-8, 12, 0), back: cyc(5, 8, 0) };
const T = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const mid = (ph, f = 0.5) => ph.start + (ph.end - ph.start) * f;
const keyframes = K.keysFrom([['rest', 0], ['rest', T.setup.end], ['t1', mid(T.tuck, 0.5)], ['tuck', mid(T.tuck, 0.85)], ['hold', T.tuck.end], ['c1', mid(T.cycle, 0.4)], ['cyc', mid(T.cycle, 0.85)], ['cyc', T.cycle.end],
  ['t1', mid(T.tuck2, 0.45)], ['tuck', mid(T.tuck2, 0.85)], ['hold', T.tuck2.end], ['c1', mid(T.rest, 0.4)], ['back', mid(T.rest, 0.8)], ['rest', T.rest.end]]);
const We = (n) => L.fk(poses[n]); console.log('  elbow-knee rest', r1(V.len(V.sub(We('rest').elbow_r.p, We('rest').knee_r.p))), 'tuck', r1(V.len(V.sub(We('tuck').elbow_r.p, We('tuck').knee_r.p))));
const ex = CA.buildModule(meta, poses, keyframes, HC);
const ARM = ['hand_l', 'forearm_l', 'upperarm_l', 'thumb_l'], LEGS = ['thigh_r', 'thigh_l', 'shank_r', 'shank_l', 'quad_r', 'quad_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'];
const setK = require('./families/hips').setKin(ex);
setK('Top hip flexion', 'setup', `${Math.round(poses.rest.ch.hip_r.flex)}°`); setK('Top hip flexion', 'peak', `${Math.round(poses.hold.ch.hip_r.flex)}° at the tuck, ${Math.round(poses.cyc.ch.hip_r.flex)}° in the cycle`);
setK('Top knee flexion', 'setup', `${Math.round(poses.rest.ch.knee_r.flex)}°`); setK('Top knee flexion', 'peak', `${Math.round(poses.hold.ch.knee_r.flex)}° at the tuck`);
setK('Trunk side bend', 'setup', 'Long, stacked'); setK('Trunk side bend', 'peak', `Elbow-to-knee ${r1(V.len(V.sub(We('hold').elbow_r.p, We('hold').knee_r.p)))} cm at the tuck`);
setK('Tempo', 'setup', '0.6 s'); setK('Tempo', 'peak', '1 s tuck, 1.2 s cycle out, two tucks per loop');
K.finish('side-lying-cycle-oblique-tuck', ex, { fns: { armLeg: (W) => F.shapeGap(W, ARM, LEGS).d, legGap: (W) => F.legGap(W).d, hip: hipLow }, extra: (rep) => [rep.armLeg[0] < -0.5 && 'knees run into the bottom arm', rep.legGap[0] < -0.5 && 'legs interpenetrate'] });
