// Cross Sit-up.
// Supine on a mat, knees bent about 90 degrees, feet flat and anchored (planted
// contacts), arms crossed on the chest. Curl the head and shoulder blades up and keep curling into a full sit-up until the
// chest comes toward the thighs, pause, then roll back down (low back first, head last). Body keys as author-sit-up.js
// (b6-17 sitUpBody); the crossed arms are fixed in the chest frame (g3-benches crossArms), so they ride with the trunk.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const F6 = require('./families/b6-17');
const G = require('./families/g3-benches');
const F = require('./families/b7-40');
const meta = require('./meta/cross-sit-up.json');

const FP = C.plantFeet(C.lie({ kneeFlex: 90, headRest: 'floor' }).pose, 88);
const lie = FP.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const body = F6.sitUpBody(FP, NECK0);
let armErr = 0;
const key = (k) => { const q = G.crossArms(body(k)); armErr = Math.max(armErr, q.__err); delete q.__err; delete q.__cost; return q; };
const K = {
  lie: { l5: 0, t12: 0, t6: 0, neck: null, pitch: 0 },
  curl: { l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 },
  rise: { l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40 },
  top: { l5: 30, t12: 17, t6: 12, neck: 18, fromFloor: 80 },
  topHold: { l5: 31, t12: 18, t6: 12.5, neck: 18, fromFloor: 81 },
  lower: { l5: 32, t12: 22, t6: 16, neck: 22, fromFloor: 45 },
  lowBack: { l5: 8, t12: 16, t6: 17, neck: 28, pitch: 0 },
  touch: { l5: 0, t12: 3, t6: 6, neck: 16, pitch: 0 },
};
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = key(k);
F.liftAll(poses, 0.3);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'curl', 'rise'], ['top', 'topHold'], ['down', 'touch', 'lower', 'lowBack'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, FP.contacts);
const band = [77, 83].map((a) => body(Object.assign({}, K.top, { fromFloor: a })).ch.hip_r.flex);
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.min(...band)), max: Math.ceil(Math.max(...band)) };
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const Wl = L.fk(lie, FP.contacts), Wt = L.fk(poses.topHold, FP.contacts), set = F.setKin(ex), d = F.deg;
set('Trunk', 'Lying, arms crossed on the chest', `${d(C.trunkFromFloor(Wt))} from the floor`);
set('Hip flexion', d(lie.ch.hip_r.flex), `${d(poses.topHold.ch.hip_r.flex)} at the top`);
set('Knees', `${d(C.kneeOf(Wl, 'r'))}, feet anchored`, `${d(C.kneeOf(Wt, 'r'))}, feet unchanged`);
set('Tempo', 'Rest 0.6 s', '1.4 s up, 0.4 s pause, 2 s down, 0.6 s rest');
F.finish('Cross Sit-up', ex, rep, [armErr > 2 && `crossed arms off target ${armErr.toFixed(1)}`, rep.trunk[1] < 72 && 'does not sit up']);
console.log('  armErr', armErr.toFixed(2));
