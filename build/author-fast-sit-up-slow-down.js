// Fast Sit-up Slow Down.
// Supine, knees bent about 90 degrees, feet anchored (planted contacts), arms reaching forward
// over the knees. Sit up quickly (0.8 s), pause, then roll back down slowly over about three seconds (eccentric emphasis).
// Body keys from b6-17 sitUpBody; the straight arms are aimed at a fixed angle from the floor in each key (b7-40 armsAt).
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const F6 = require('./families/b6-17');
const F = require('./families/b7-40');
const meta = require('./meta/fast-sit-up-slow-down.json');

const FP = C.plantFeet(C.lie({ kneeFlex: 90, headRest: 'floor' }).pose, 88);
const lie = FP.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const body = F6.sitUpBody(FP, NECK0);
const key = (k, a) => { const q = F.armsAt(body(k), a, { out: 0.16, guess: [90, 60, 0] }); q.ik = L.clone(lie.ik); return q; };
const K = {
  lie: [{ l5: 0, t12: 0, t6: 0, neck: null, pitch: 0 }, 38],
  curl: [{ l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 }, 30],
  rise: [{ l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40 }, 14],
  top: [{ l5: 30, t12: 17, t6: 12, neck: 18, fromFloor: 79 }, 6],
  topHold: [{ l5: 31, t12: 18, t6: 12.5, neck: 18, fromFloor: 80 }, 6],
  lower: [{ l5: 32, t12: 22, t6: 16, neck: 22, fromFloor: 55 }, 8],
  lower2: [{ l5: 26, t12: 22, t6: 17, neck: 24, fromFloor: 30 }, 14],
  lowBack: [{ l5: 8, t12: 16, t6: 17, neck: 28, pitch: 0 }, 26],
  touch: [{ l5: 0, t12: 3, t6: 6, neck: 16, pitch: 0 }, 34],
};
const poses = {}; for (const [n, [k, a]] of Object.entries(K)) poses[n] = key(k, a);
F.liftAll(poses, 0.3);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'curl', 'rise'], ['top', 'topHold'], ['down', 'touch', 'lower', 'lower2', 'lowBack'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, FP.contacts);
F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W), arms: (W) => C.minOf(W, ['hand_r', 'hand_l', 'forearm_r', 'forearm_l']) });
const Wl = L.fk(lie, FP.contacts), Wt = L.fk(poses.topHold, FP.contacts), set = F.setKin(ex), d = F.deg;
set('Trunk', 'Lying, arms reaching over the knees', `${d(C.trunkFromFloor(Wt))} from the floor`);
set('Hip flexion', d(lie.ch.hip_r.flex), `${d(poses.topHold.ch.hip_r.flex)} at the top`);
set('Knees', `${d(C.kneeOf(Wl, 'r'))}, feet anchored`, 'Unchanged');
set('Tempo', 'Rest 0.6 s', '0.8 s up, 0.3 s pause, 3 s down, 0.6 s rest');
F.finish('Fast Sit-up Slow Down', ex, rep, [rep.arms[0] < 0.5 && 'arms touch the mat', rep.trunk[1] < 72 && 'does not sit up']);
