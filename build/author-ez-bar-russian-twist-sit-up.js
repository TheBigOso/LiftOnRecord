// EZ-Bar Russian Twist Sit-up:
// supine, knees bent about 90 degrees, feet anchored (planted contacts), an EZ curl bar held overhand on its outer cambers
// (44 cm between the grip points) on straight arms over the chest. Sit up, turn the chest and the bar to the right at the
// top, turn back to the middle and roll down; the next rep turns to the left. Body keys as
// author-crossed-body-twist-sit-up.js (b6-17 sitUpBody, spine rotation over the thoracic segments); the arms are solved
// once on the bar in the lying pose (b8-40.js ezFront) and their channels are kept in every key, so the bar rides with the
// chest at a constant grip width.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const F6 = require('./families/b6-17');
const FB = require('./families/b8-40');
const F = require('./families/b7-40');
const meta = require('./meta/ez-bar-russian-twist-sit-up.json');

const FP = C.plantFeet(C.lie({ kneeFlex: 90, headRest: 'floor' }).pose, 88);
const lie = FP.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const body = F6.sitUpBody(FP, NECK0);
const GW = FB.G.EZ.width, A_ARM = +(process.env.AARM ?? 186), bar = FB.G.ezProp({ width: GW, grip: 'outer' });
const arm = FB.ezFront(lie, FP.contacts, GW);
[100, 130, 160].forEach((a) => arm(a));
const armQ = arm(A_ARM), armErr = armQ.__err;
const key = (k) => { const q = body(k); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) q.ch[`${j}_${s}`] = L.clone(armQ.ch[`${j}_${s}`]); delete q.__cost; return q; };
const ROT = 36; // sitUpBody: positive rot turns the chest to the left
const K = {
  lie: { l5: 0, t12: 0, t6: 0, neck: null, pitch: 0 },
  curl: { l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 },
  rise: { l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40 },
  top: { l5: 28, t12: 17, t6: 12, neck: 18, fromFloor: 74 },
  lower: { l5: 32, t12: 22, t6: 16, neck: 22, fromFloor: 45 },
  lowBack: { l5: 8, t12: 16, t6: 17, neck: 28, pitch: 0 },
};
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = key(k);
// twisted keys: the arm channels of the untwisted top (they are relative to the chest, so they ride along with the turn)
const keyT = (k) => { const q = body(k); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) q.ch[`${j}_${s}`] = L.clone(poses.top.ch[`${j}_${s}`]); return q; };
poses.twistR = keyT(Object.assign({}, K.top, { rot: -ROT, lat: 0 })); poses.twistRH = keyT(Object.assign({}, K.top, { rot: -ROT - 1.5, lat: 0, fromFloor: 74.5 }));
poses.twistL = keyT(Object.assign({}, K.top, { rot: ROT, lat: 0 })); poses.twistLH = keyT(Object.assign({}, K.top, { rot: ROT + 1.5, lat: 0, fromFloor: 74.5 }));
F.liftAll(poses, 0.3);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['upR', 'top', 'curl', 'rise'], ['twistR', 'twistRH', 'twistR'], ['downR', 'lie', 'top', 'lower', 'lowBack'], ['rest1', 'lie'],
  ['upL', 'top', 'curl', 'rise'], ['twistL', 'twistLH', 'twistL'], ['downL', 'lie', 'top', 'lower', 'lowBack'], ['rest2', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, FP.contacts);
F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const Wl = L.fk(lie, FP.contacts), Wt = L.fk(poses.twistRH, FP.contacts), set = F.setKin(ex), d = F.deg, pk = poses.twistRH;
const rot = Math.abs(pk.ch.spine_l5.rot + pk.ch.spine_t12.rot + pk.ch.spine_t6.rot);
set('Trunk', `Lying, EZ bar on straight arms over the chest (${GW} cm grip)`, `${d(C.trunkFromFloor(Wt))} from the floor`);
set('Trunk rotation', 'Facing the ceiling', `${d(rot)} each way (thoracic)`);
set('Hip flexion', d(lie.ch.hip_r.flex), `${d(pk.ch.hip_r.flex)} at the top`);
set('Tempo', 'Rest 0.5 s', '1.3 s up, 0.6 s turn, 1.8 s down per side; 8.7 s loop');
ex.props = [...(ex.props || []), bar];
const sw = FB.ezSweep(ex, bar, { skip: /^(hand|thumb|forearm)_/ });
F.finish('EZ-Bar Russian Twist Sit-up', ex, rep, [armErr > 0.6 && `hands off the bar ${armErr.toFixed(1)}`, sw.width[1] - sw.width[0] > 1 && 'grip width varies', sw.clear.d < -0.3 && `bar into the body ${JSON.stringify(sw.clear)}`, sw.barFloor < 0 && 'bar through the floor']);
console.log('  ez', JSON.stringify(sw));
console.log('  armErr', armErr.toFixed(2), 'rot', rot);
